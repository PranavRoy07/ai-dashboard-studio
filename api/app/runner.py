"""Fresh in-memory DuckDB query runner with automatic error-feedback retries."""
from __future__ import annotations

from typing import Callable

import pandas as pd

from .guard import check_sql
from .plan import Plan


def run_sql(frames: dict[str, pd.DataFrame], sql: str, max_rows: int = 500) -> pd.DataFrame:
    import duckdb

    if not frames:
        raise ValueError("No tables are loaded for this session.")

    safe = check_sql(sql)
    con = duckdb.connect(":memory:")
    try:
        for name, df in frames.items():
            con.register(name, df)
        return con.execute(f"SELECT * FROM ({safe}) AS _sub LIMIT {int(max_rows)}").df()
    finally:
        con.close()


def run_with_retries(
    frames: dict[str, pd.DataFrame],
    plan: Plan,
    repair: Callable[[Plan, str], Plan] | None,
    tries: int = 3,
) -> tuple[Plan, pd.DataFrame]:
    """Execute a plan and let the LLM fix its SQL up to (tries - 1) times."""
    last_error: str | None = None
    current = plan
    for attempt in range(tries):
        try:
            df = run_sql(frames, current.sql)
            return current, df
        except Exception as exc:
            last_error = str(exc)
            # Do not retry blocked/forbidden SQL via blind loops beyond repair
            if repair is None or attempt >= tries - 1:
                break
            current = repair(current, last_error)
    raise RuntimeError(f"Could not answer this question: {last_error}")


def df_to_json_rows(df: pd.DataFrame) -> list[dict]:
    out_df = df.copy()
    for col in out_df.columns:
        if pd.api.types.is_datetime64_any_dtype(out_df[col]):
            out_df[col] = out_df[col].dt.strftime("%Y-%m-%d").where(out_df[col].notna(), None)
    records = out_df.where(pd.notna(out_df), None).to_dict(orient="records")
    cleaned: list[dict] = []
    for row in records:
        item = {}
        for k, v in row.items():
            if hasattr(v, "item"):
                v = v.item()
            if isinstance(v, float):
                v = round(v, 4)
            item[str(k)] = v
        cleaned.append(item)
    return cleaned
