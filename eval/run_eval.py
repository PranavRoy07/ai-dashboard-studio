"""Evaluation harness measuring SQL accuracy and chart-choice accuracy."""
from __future__ import annotations

import argparse
import json
import sys
import time
from pathlib import Path

import pandas as pd
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "api"))

from app.planner import make_plans  # noqa: E402
from app.profile import clean, schema_for_llm  # noqa: E402
from app.runner import run_sql  # noqa: E402

load_dotenv(ROOT / "api" / ".env")


def load_sample_frames() -> dict[str, pd.DataFrame]:
    frames: dict[str, pd.DataFrame] = {}
    for p in sorted((ROOT / "sample_data").glob("*.csv")):
        frames[p.stem.lower()] = clean(pd.read_csv(p))
    return frames


def norm(df: pd.DataFrame) -> list[tuple]:
    rows = []
    for row in df.itertuples(index=False):
        rows.append(tuple(round(float(v), 2) if isinstance(v, (int, float)) else str(v) for v in row))
    return sorted(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate AI Dashboard Builder SQL & chart accuracy.")
    parser.add_argument("--split", choices=["dev", "hidden", "all"], default="hidden")
    parser.add_argument("--sleep", type=float, default=1.5, help="Delay between requests (seconds)")
    args = parser.parse_args()

    frames = load_sample_frames()
    all_cases = json.loads((ROOT / "eval" / "cases.json").read_text(encoding="utf-8"))
    cases = all_cases if args.split == "all" else [c for c in all_cases if c.get("split") == args.split]

    sql_ok = 0
    chart_ok = 0
    results = []

    for c in cases:
        subset = {t: frames[t] for t in c["tables"] if t in frames}
        q = {"question_id": c["id"], "title": c["question"], "description": c["description"]}
        plans, provider, _ = make_plans(schema_for_llm(subset), [q])
        plan = plans[0]
        truth = run_sql(subset, c["truth_sql"])

        is_sql_ok = False
        err = None
        try:
            pred = run_sql(subset, plan.sql)
            is_sql_ok = norm(pred) == norm(truth)
        except Exception as exc:
            err = str(exc)

        is_chart_ok = plan.chart == c["expected_chart"]
        sql_ok += int(is_sql_ok)
        chart_ok += int(is_chart_ok)
        results.append(
            {
                "id": c["id"],
                "provider": provider,
                "sql_ok": is_sql_ok,
                "chart_ok": is_chart_ok,
                "expected_chart": c["expected_chart"],
                "got_chart": plan.chart,
                "error": err,
            }
        )
        print(f"[{c['id']}] sql={'OK' if is_sql_ok else 'FAIL'} chart={'OK' if is_chart_ok else 'FAIL'} ({plan.chart})")
        if args.sleep > 0:
            time.sleep(args.sleep)

    n = len(cases)
    print("\n--- Evaluation Summary ---")
    print(f"Split:         {args.split} ({n} questions)")
    print(f"SQL correct:   {sql_ok}/{n} = {sql_ok / n:.0%}")
    print(f"Chart correct: {chart_ok}/{n} = {chart_ok / n:.0%}")


if __name__ == "__main__":
    main()
