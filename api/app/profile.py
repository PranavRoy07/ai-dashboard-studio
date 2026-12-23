"""Data cleaning, schema profiling, and cross-table join suggestions."""
from __future__ import annotations

import io
import re
from typing import Any

import pandas as pd


def _looks_unnamed(cols: list[Any]) -> bool:
    if not cols:
        return False
    unnamed = sum(1 for c in cols if str(c).strip().lower().startswith("unnamed:") or str(c).strip() == "")
    return unnamed / len(cols) >= 0.5


def read_excel_sheets(raw: bytes) -> dict[str, pd.DataFrame]:
    """Read every sheet from an Excel file, fixing title rows above headers."""
    sheets = pd.read_excel(io.BytesIO(raw), sheet_name=None)
    fixed: dict[str, pd.DataFrame] = {}
    for sheet_name, df in sheets.items():
        if _looks_unnamed(list(df.columns)) and len(df) > 1:
            df = pd.read_excel(io.BytesIO(raw), sheet_name=sheet_name, header=1)
        fixed[sheet_name] = df
    return fixed


def clean(df: pd.DataFrame) -> pd.DataFrame:
    """Apply consistent cleaning rules before profiling or querying."""
    df = df.dropna(how="all").dropna(axis=1, how="all").copy()
    seen: dict[str, int] = {}
    clean_cols: list[str] = []
    for c in df.columns:
        col = re.sub(r"[^a-z0-9_]+", "_", str(c).strip().lower()).strip("_") or "col"
        if col in seen:
            seen[col] += 1
            col = f"{col}_{seen[col]}"
        else:
            seen[col] = 0
        clean_cols.append(col)
    df.columns = clean_cols

    for c in df.columns:
        if ("date" in c or "time" in c) and not pd.api.types.is_numeric_dtype(df[c]):
            parsed = pd.to_datetime(df[c], errors="coerce")
            if parsed.notna().mean() >= 0.5:
                df[c] = parsed
    return df


def _serialize_rows(df: pd.DataFrame, limit: int) -> list[dict[str, Any]]:
    head = df.head(limit).copy()
    for c in head.columns:
        if pd.api.types.is_datetime64_any_dtype(head[c]):
            head[c] = head[c].dt.strftime("%Y-%m-%d").where(head[c].notna(), None)
    records = head.where(pd.notna(head), None).to_dict(orient="records")
    out: list[dict[str, Any]] = []
    for row in records:
        clean_row: dict[str, Any] = {}
        for k, v in row.items():
            if hasattr(v, "item"):
                v = v.item()
            clean_row[str(k)] = v
        out.append(clean_row)
    return out


def profile_frame(name: str, df: pd.DataFrame, include_preview: bool = True) -> dict[str, Any]:
    """Build compact schema summary (the only data sent to the LLM) plus UI preview."""
    profile: dict[str, Any] = {
        "table": name,
        "rows": int(len(df)),
        "columns": [
            {
                "name": str(c),
                "dtype": str(df[c].dtype),
                "null_pct": round(float(df[c].isna().mean()) * 100, 1) if len(df) else 0.0,
                "sample": df[c].dropna().head(3).astype(str).tolist(),
            }
            for c in df.columns
        ],
        "sample_rows": _serialize_rows(df, 5),
    }
    if include_preview:
        profile["preview_rows"] = _serialize_rows(df, 20)
    return profile


def schema_for_llm(frames: dict[str, pd.DataFrame]) -> list[dict[str, Any]]:
    """Schema-only representation without the 20-row UI preview."""
    return [profile_frame(n, d, include_preview=False) for n, d in frames.items()]


def suggest_links(frames: dict[str, pd.DataFrame]) -> list[dict[str, Any]]:
    """Suggest candidate join columns shared across uploaded tables."""
    links: list[dict[str, Any]] = []
    names = list(frames.keys())
    for i, a in enumerate(names):
        for b in names[i + 1 :]:
            shared_cols = sorted(set(frames[a].columns) & set(frames[b].columns))
            for col in shared_cols:
                vals_a = set(frames[a][col].dropna().astype(str))
                vals_b = set(frames[b][col].dropna().astype(str))
                overlap = len(vals_a & vals_b)
                if overlap > 0:
                    links.append({
                        "a": a,
                        "b": b,
                        "column": col,
                        "overlap": overlap,
                    })
    return links
