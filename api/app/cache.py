"""Content-addressed cache keyed on uploaded tables and questions."""
from __future__ import annotations

import hashlib
import json
from typing import Any

import pandas as pd

CACHE: dict[str, dict[str, Any]] = {}


def cache_key(
    frames: dict[str, pd.DataFrame],
    questions: list[dict[str, Any]],
    include_insights: bool = True,
) -> str:
    h = hashlib.sha256()
    for name in sorted(frames):
        h.update(name.encode("utf-8"))
        h.update(pd.util.hash_pandas_object(frames[name], index=False).values.tobytes())
    h.update(json.dumps(questions, sort_keys=True).encode("utf-8"))
    h.update(b"1" if include_insights else b"0")
    return h.hexdigest()
