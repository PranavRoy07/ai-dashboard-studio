"""FastAPI entrypoint for AI Dashboard Builder."""
from __future__ import annotations

import io
import os
from pathlib import Path

import pandas as pd
from dotenv import load_dotenv
from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .cache import CACHE, cache_key
from .plan import DashboardRequest, DashboardResponse, Plan, TileResult
from .planner import generate_insight, make_plans, repair_plan
from .profile import clean, profile_frame, read_excel_sheets, schema_for_llm, suggest_links
from .queue import limited
from .runner import df_to_json_rows, run_with_retries
from .state import (
    MAX_UPLOAD_BYTES,
    get_or_create_session,
    reset_session,
    table_name,
)

load_dotenv()

SAMPLE_DIR = Path(__file__).resolve().parents[2] / "sample_data"

app = FastAPI(title="Dashboard Builder API", version="1.0.0")

cors_raw = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
allow_origins = [o.strip() for o in cors_raw.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/upload")
async def upload(
    files: list[UploadFile] = File(...),
    x_session_id: str | None = Header(default=None),
) -> dict:
    if not files:
        raise HTTPException(status_code=400, detail="Please upload at least one CSV or Excel file.")

    sid, frames = get_or_create_session(x_session_id)
    errors: list[str] = []
    added = 0

    for f in files:
        filename = f.filename or "upload.csv"
        raw = await f.read()
        if len(raw) == 0:
            errors.append(f"We could not read {filename} because it is empty.")
            continue
        if len(raw) > MAX_UPLOAD_BYTES:
            errors.append(f"{filename} exceeds the 20 MB upload limit.")
            continue

        stem = filename.rsplit(".", 1)[0]
        lower = filename.lower()
        try:
            if lower.endswith(".csv"):
                sheets = {"": pd.read_csv(io.BytesIO(raw))}
            elif lower.endswith((".xlsx", ".xls")):
                sheets = read_excel_sheets(raw)
            else:
                errors.append(
                    f"We could not read {filename}. Save it as .xlsx or .csv and upload it again."
                )
                continue
        except Exception:
            errors.append(
                f"We could not read {filename}. Save it as .xlsx or .csv and upload it again."
            )
            continue

        for sheet, df in sheets.items():
            cleaned = clean(df)
            if cleaned.empty:
                errors.append(f"{filename} ({sheet or 'sheet 1'}) had no usable rows.")
                continue
            frames[table_name(stem, sheet)] = cleaned
            added += 1

    if added == 0 and not frames:
        raise HTTPException(
            status_code=400,
            detail=" ".join(errors) or "No valid tables were found in the uploaded files.",
        )

    return {
        "session_id": sid,
        "tables": [profile_frame(n, d) for n, d in frames.items()],
        "links": suggest_links(frames),
        "warnings": errors,
    }


@app.get("/sample")
def load_sample(x_session_id: str | None = Header(default=None)) -> dict:
    sid, _ = get_or_create_session(x_session_id)
    reset_session(sid)
    _, frames = get_or_create_session(sid)

    if not SAMPLE_DIR.exists():
        raise HTTPException(status_code=500, detail="Sample datasets folder not found on server.")

    for path in sorted(SAMPLE_DIR.glob("*.csv")):
        frames[table_name(path.stem)] = clean(pd.read_csv(path))

    return {
        "session_id": sid,
        "tables": [profile_frame(n, d) for n, d in frames.items()],
        "links": suggest_links(frames),
        "warnings": [],
    }


@app.delete("/sessions/{session_id}")
def clear_session(session_id: str) -> dict[str, str]:
    reset_session(session_id)
    return {"status": "cleared", "session_id": session_id}


@app.post("/dashboard", response_model=DashboardResponse)
async def build_dashboard(req: DashboardRequest) -> DashboardResponse:
    _, frames = get_or_create_session(req.session_id)
    if not frames:
        raise HTTPException(
            status_code=400,
            detail="No files uploaded for this session yet. Upload CSV/Excel files or click Try sample data.",
        )

    questions_payload = [
        {"question_id": q.id, "title": q.title, "description": q.description}
        for q in req.questions
    ]
    links_payload = [l.model_dump() for l in req.links]

    key = cache_key(frames, questions_payload, include_insights=req.include_insights)
    if key in CACHE:
        cached_resp = CACHE[key].copy()
        cached_resp["session_id"] = req.session_id
        cached_resp["cached"] = True
        return DashboardResponse(**cached_resp)

    schema = schema_for_llm(frames)

    try:
        plans, provider, notice = await limited(
            make_plans, schema, questions_payload, links_payload
        )
    except Exception as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    plan_by_id = {p.question_id: p for p in plans}
    tiles: list[TileResult] = []

    def _repair_fn(failing_plan: Plan, err: str) -> Plan:
        return repair_plan(schema, failing_plan, err)

    for q in req.questions:
        plan = plan_by_id.get(q.id)
        if plan is None:
            tiles.append(
                TileResult(
                    question_id=q.id,
                    title=q.title,
                    chart="table",
                    error="The AI did not return a plan for this question. Try rewording it.",
                )
            )
            continue

        try:
            repair_cb = None if provider == "demo" else _repair_fn
            final_plan, df = await limited(
                run_with_retries, frames, plan, repair_cb, 3, cooldown=0.0
            )
            rows = df_to_json_rows(df)
            insight = None
            if req.include_insights and rows:
                insight = await limited(
                    generate_insight, final_plan.title, rows, provider, cooldown=0.2
                )
            tiles.append(
                TileResult(
                    question_id=q.id,
                    title=final_plan.title,
                    chart=final_plan.chart,
                    x=final_plan.x,
                    y=final_plan.y,
                    rows=rows,
                    sql=final_plan.sql,
                    assumptions=final_plan.assumptions,
                    insight=insight,
                )
            )
        except Exception as exc:
            err_msg = str(exc)
            if "not found" in err_msg.lower() or "binder error" in err_msg.lower():
                err_msg = (
                    "Your question mentions a column that is not in your files. "
                    "Check the column names on the preview tab."
                )
            tiles.append(
                TileResult(
                    question_id=q.id,
                    title=q.title,
                    chart=plan.chart,
                    sql=plan.sql,
                    assumptions=plan.assumptions,
                    error=err_msg,
                )
            )

    response = DashboardResponse(
        session_id=req.session_id,
        provider=provider,
        cached=False,
        notice=notice,
        tiles=tiles,
    )
    CACHE[key] = response.model_dump()
    return response
