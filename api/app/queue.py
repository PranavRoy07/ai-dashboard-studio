"""Serializes LLM calls with a brief cooldown to respect free-tier RPM limits."""
from __future__ import annotations

import asyncio
from typing import Any, Callable

gate = asyncio.Semaphore(1)


async def limited(call: Callable[..., Any], *args: Any, cooldown: float = 0.5) -> Any:
    async with gate:
        result = await asyncio.to_thread(call, *args)
        if cooldown > 0:
            await asyncio.sleep(cooldown)
        return result
