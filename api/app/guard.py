"""SELECT-only SQL guard blocking writes, DDL, and file-system functions."""
from __future__ import annotations

import re

FORBIDDEN = re.compile(
    r"\b("
    r"insert|update|delete|drop|alter|create|replace|truncate|merge|"
    r"attach|detach|copy|pragma|install|load|export|import|call|"
    r"read_csv|read_csv_auto|read_parquet|read_json|read_json_auto|"
    r"read_text|read_blob|glob|httpfs|parquet_scan|csv_scan"
    r")\b",
    re.IGNORECASE,
)

# Strip SQL comments before checking so hidden keywords cannot sneak through
LINE_COMMENT = re.compile(r"--[^\n]*")
BLOCK_COMMENT = re.compile(r"/\*[\s\S]*?\*/")


def check_sql(sql: str) -> str:
    if not sql or not sql.strip():
        raise ValueError("SQL query is empty.")
    stripped = BLOCK_COMMENT.sub(" ", LINE_COMMENT.sub(" ", sql)).strip()
    s = stripped.rstrip(";").strip()
    if ";" in s:
        raise ValueError("Only one SQL statement is allowed.")
    if not re.match(r"^(select|with)\b", s, re.IGNORECASE):
        raise ValueError("Only SELECT or WITH queries are allowed.")
    if FORBIDDEN.search(s):
        raise ValueError("The AI proposed a query we do not allow. Try rewording your question.")
    return s
