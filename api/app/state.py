"""Session-scoped dataframe storage and table naming helpers."""
from __future__ import annotations

import re
import uuid
from typing import Dict

import pandas as pd

MAX_UPLOAD_BYTES = 20 * 1024 * 1024  # 20 MB per file

# Maps session_id -> {table_name: DataFrame}
SESSIONS: Dict[str, Dict[str, pd.DataFrame]] = {}
# Maps session_id -> confirmed link pairs [{"a": ..., "b": ..., "column": ...}]
CONFIRMED_LINKS: Dict[str, list[dict]] = {}


def table_name(*parts: str) -> str:
    text = "_".join(p for p in parts if p).lower()
    cleaned = re.sub(r"[^a-z0-9_]+", "_", text).strip("_")
    if not cleaned or cleaned[0].isdigit():
        cleaned = f"t_{cleaned}" if cleaned else "table"
    return cleaned


def get_or_create_session(session_id: str | None) -> tuple[str, Dict[str, pd.DataFrame]]:
    sid = (session_id or "").strip() or uuid.uuid4().hex
    if sid not in SESSIONS:
        SESSIONS[sid] = {}
        CONFIRMED_LINKS[sid] = []
    return sid, SESSIONS[sid]


def reset_session(session_id: str) -> None:
    SESSIONS[session_id] = {}
    CONFIRMED_LINKS[session_id] = []
