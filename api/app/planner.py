"""Prompt construction, JSON plan parsing, insight verification, and demo fallback."""
from __future__ import annotations

import json
import os
import re
from typing import Any

from .llm.base import ProviderConfigError
from .llm.router import complete_with_fallback
from .plan import Plan

FENCE = "`" * 3


def build_prompt(
    schema: list[dict[str, Any]],
    questions: list[dict[str, Any]],
    links: list[dict[str, Any]] | None = None,
) -> str:
    links_block = ""
    if links:
        links_block = f"\nCONFIRMED TABLE LINKS\n{json.dumps(links, indent=2)}\n"

    return (
        "You are a data analyst who writes DuckDB SQL.\n\n"
        "RULES\n"
        "- Return ONLY a JSON array. One object per question, in the same order as the questions.\n"
        "- Use only the tables and columns listed in the SCHEMA. Never invent a column.\n"
        "- Write one SELECT or WITH statement per question. No semicolons, no writes.\n"
        "- Pick chart from: kpi, bar, grouped_bar, stacked_bar, horizontal_bar, stacked_horizontal_bar, line, area, combo, donut, pie, treemap, funnel, gauge, scatter, heatmap, table.\n"
        "- Always honor the chart type the user asks for in their question or description.\n"
        "- For grouped_bar, stacked_bar, or combo (bar + line), SELECT 2 or more numeric columns and list all of them in y (for combo, y[0] is the bar series and y[1] is the line series).\n"
        "- Name the x column and the y column(s) exactly as they appear in your SELECT output.\n"
        "- Put your assumptions in one short sentence.\n"
        "- If the question is ambiguous, pick the most likely meaning and say so in assumptions.\n\n"
        f"SCHEMA\n{json.dumps(schema, indent=2)}\n"
        f"{links_block}\n"
        f"QUESTIONS\n{json.dumps(questions, indent=2)}\n\n"
        "OUTPUT FORMAT\n"
        '[{"question_id": "q1", "title": "...", "chart": "bar", "sql": "...", '
        '"x": "...", "y": ["..."], "assumptions": "..."}]'
    )


def build_repair_prompt(schema: list[dict[str, Any]], plan: Plan, error_text: str) -> str:
    return (
        "This SQL failed in DuckDB. Fix it using ONLY tables and columns from SCHEMA.\n"
        f"SCHEMA:\n{json.dumps(schema, indent=2)}\n\n"
        f"FAILING PLAN:\n{plan.model_dump_json(indent=2)}\n\n"
        f"ERROR:\n{error_text}\n\n"
        "Return ONLY the corrected plan as a single JSON object with the exact same fields."
    )


def build_insight_prompt(title: str, rows: list[dict[str, Any]]) -> str:
    sample = rows[:30]
    return (
        f"Chart title: {title}\n"
        "Write ONE sentence, at most 25 words, that states the main finding in these rows.\n"
        "Use only numbers that appear in the rows. Do not guess causes.\n"
        'Return ONLY a JSON object: {"insight": "..."}\n\n'
        f"ROWS (JSON):\n{json.dumps(sample)}"
    )


def _strip_fences(text: str) -> str:
    cleaned = text.strip()
    if cleaned.startswith(FENCE):
        cleaned = cleaned.split("\n", 1)[1] if "\n" in cleaned else cleaned[3:]
        if FENCE in cleaned:
            cleaned = cleaned.rsplit(FENCE, 1)[0]
    return cleaned.strip()


def parse_plans(text: str) -> list[Plan]:
    data = json.loads(_strip_fences(text))
    if isinstance(data, dict) and "plans" in data:
        data = data["plans"]
    if isinstance(data, dict):
        data = [data]
    return [Plan(**item) for item in data]


def parse_single_plan(text: str) -> Plan:
    data = json.loads(_strip_fences(text))
    if isinstance(data, list) and data:
        data = data[0]
    return Plan(**data)


def _extract_numbers(text: str) -> set[float]:
    nums: set[float] = set()
    for match in re.findall(r"-?\d[\d,]*(?:\.\d+)?", text):
        try:
            nums.add(round(float(match.replace(",", "")), 2))
        except ValueError:
            continue
    return nums


def verify_insight_numbers(insight: str, rows: list[dict[str, Any]]) -> str | None:
    """Drop an insight if it mentions numbers not grounded in the query result rows."""
    if not insight or not insight.strip():
        return None
    row_nums: set[float] = set()
    for row in rows:
        for val in row.values():
            if isinstance(val, (int, float)):
                row_nums.add(round(float(val), 2))
                row_nums.add(round(float(val), 0))
            elif isinstance(val, str):
                row_nums |= _extract_numbers(val)
    mentioned = _extract_numbers(insight)
    # Allow small integers (like "top 5" or counts matching len(rows))
    allowed_meta = {float(len(rows)), 1.0, 2.0, 3.0, 4.0, 5.0, 10.0}
    for num in mentioned:
        if num in row_nums or round(num, 0) in row_nums or num in allowed_meta:
            continue
        # Check within 1% rounding tolerance of any row number
        if any(r != 0 and abs(num - r) / abs(r) <= 0.015 for r in row_nums):
            continue
        return None
    return insight.strip()


def _demo_heuristic_plans(
    schema: list[dict[str, Any]], questions: list[dict[str, Any]]
) -> list[Plan]:
    """Deterministic fallback planner when DEMO_MODE=true or no API keys are set."""
    tables = {t["table"]: [c["name"] for c in t["columns"]] for t in schema}
    first_table = next(iter(tables))
    first_cols = tables[first_table]

    plans: list[Plan] = []
    for q in questions:
        qid = q["question_id"]
        title = q["title"]
        text = f"{title} {q.get('description', '')}".lower()

        if "sales" in tables and "region" in tables["sales"] and "region" in text:
            plans.append(
                Plan(
                    question_id=qid,
                    title=title,
                    chart="bar",
                    sql="SELECT region, ROUND(SUM(revenue), 2) AS revenue FROM sales GROUP BY region ORDER BY revenue DESC",
                    x="region",
                    y=["revenue"],
                    assumptions="Summed total revenue by region from the sales table (demo mode).",
                )
            )
        elif "sales" in tables and ("month" in text or "trend" in text or "over time" in text):
            plans.append(
                Plan(
                    question_id=qid,
                    title=title,
                    chart="line",
                    sql="SELECT strftime(order_date, '%Y-%m') AS month, ROUND(SUM(revenue), 2) AS revenue FROM sales GROUP BY month ORDER BY month",
                    x="month",
                    y=["revenue"],
                    assumptions="Grouped monthly revenue using order_date from the sales table (demo mode).",
                )
            )
        elif "sales" in tables and "products" in tables and "category" in text:
            plans.append(
                Plan(
                    question_id=qid,
                    title=title,
                    chart="donut",
                    sql="SELECT p.category, ROUND(SUM(s.revenue), 2) AS revenue FROM sales s JOIN products p ON s.product_id = p.product_id GROUP BY p.category ORDER BY revenue DESC",
                    x="category",
                    y=["revenue"],
                    assumptions="Joined sales with products on product_id to compute revenue share by category (demo mode).",
                )
            )
        elif "sales" in tables and "products" in tables and ("top" in text or "product" in text):
            plans.append(
                Plan(
                    question_id=qid,
                    title=title,
                    chart="bar",
                    sql="SELECT p.product_name, ROUND(SUM(s.revenue), 2) AS revenue FROM sales s JOIN products p ON s.product_id = p.product_id GROUP BY p.product_name ORDER BY revenue DESC LIMIT 8",
                    x="product_name",
                    y=["revenue"],
                    assumptions="Joined sales with products on product_id and ranked top 8 products by revenue (demo mode).",
                )
            )
        elif "sales" in tables and "customers" in tables and ("segment" in text or "country" in text or "customer" in text):
            dim = "country" if "country" in text else "segment"
            plans.append(
                Plan(
                    question_id=qid,
                    title=title,
                    chart="bar",
                    sql=f"SELECT c.{dim}, ROUND(SUM(s.revenue), 2) AS revenue FROM sales s JOIN customers c ON s.customer_id = c.customer_id GROUP BY c.{dim} ORDER BY revenue DESC",
                    x=dim,
                    y=["revenue"],
                    assumptions=f"Joined sales with customers on customer_id to aggregate revenue by {dim} (demo mode).",
                )
            )
        elif "total" in text or "kpi" in text or "overall" in text:
            num_col = "revenue" if "revenue" in first_cols else first_cols[-1]
            plans.append(
                Plan(
                    question_id=qid,
                    title=title,
                    chart="kpi",
                    sql=f"SELECT ROUND(SUM({num_col}), 2) AS total_{num_col} FROM {first_table}",
                    x=None,
                    y=[f"total_{num_col}"],
                    assumptions=f"Calculated total {num_col} across all rows in {first_table} (demo mode).",
                )
            )
        else:
            x_col = first_cols[0]
            y_col = first_cols[-1]
            plans.append(
                Plan(
                    question_id=qid,
                    title=title,
                    chart="table",
                    sql=f"SELECT * FROM {first_table} LIMIT 25",
                    x=x_col,
                    y=[y_col],
                    assumptions=f"Returned a 25-row preview of {first_table} (demo mode; add an API key in api/.env for full AI SQL).",
                )
            )
    return plans


def make_plans(
    schema: list[dict[str, Any]],
    questions: list[dict[str, Any]],
    links: list[dict[str, Any]] | None = None,
) -> tuple[list[Plan], str, str | None]:
    """Generate validated Plan objects via LLM (or demo heuristics if DEMO_MODE=true / no keys)."""
    demo_mode = os.getenv("DEMO_MODE", "false").strip().lower() == "true"
    if demo_mode:
        return (
            _demo_heuristic_plans(schema, questions),
            "demo",
            "Running in DEMO_MODE. Add GEMINI_API_KEY in api/.env for live AI SQL planning.",
        )

    prompt = build_prompt(schema, questions, links=links)
    try:
        raw, provider, notice = complete_with_fallback(prompt, json_mode=True)
        return parse_plans(raw), provider, notice
    except ProviderConfigError:
        # Graceful fallback so a local reviewer without keys can still see the full flow
        return (
            _demo_heuristic_plans(schema, questions),
            "demo",
            "No API key found in api/.env — using built-in demo planner. Add GEMINI_API_KEY for full AI SQL.",
        )


def repair_plan(schema: list[dict[str, Any]], plan: Plan, error_text: str) -> Plan:
    prompt = build_repair_prompt(schema, plan, error_text)
    raw, _, _ = complete_with_fallback(prompt, json_mode=True)
    return parse_single_plan(raw)


def generate_insight(title: str, rows: list[dict[str, Any]], provider: str) -> str | None:
    if not rows:
        return None
    if provider == "demo":
        # Grounded deterministic one-line insight from actual query result rows
        keys = list(rows[0].keys())
        if len(rows) == 1 and len(keys) == 1:
            val = rows[0][keys[0]]
            return f"{title} totals {val:,.2f}." if isinstance(val, (int, float)) else f"{title}: {val}."
        if len(keys) >= 2:
            top = rows[0]
            label, val = top[keys[0]], top[keys[1]]
            if isinstance(val, (int, float)):
                return f"{label} leads with {val:,.2f} across {len(rows)} groups."
        return f"Returned {len(rows)} rows."

    try:
        prompt = build_insight_prompt(title, rows)
        raw, _, _ = complete_with_fallback(prompt, json_mode=True)
        data = json.loads(_strip_fences(raw))
        insight = data.get("insight", "") if isinstance(data, dict) else str(data)
        return verify_insight_numbers(insight, rows)
    except Exception:
        return None
