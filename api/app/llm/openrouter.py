"""OpenRouter free-tier fallback LLM client."""
from __future__ import annotations

import os

import httpx

from .base import ProviderConfigError, RateLimited


class OpenRouterClient:
    name = "openrouter"

    def __init__(self) -> None:
        self.key = os.getenv("OPENROUTER_API_KEY", "").strip()
        if not self.key or self.key == "paste-your-key":
            raise ProviderConfigError("OPENROUTER_API_KEY is not configured.")
        self.model = os.getenv(
            "OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free"
        ).strip()

    def complete(self, prompt: str, json_mode: bool = True) -> str:
        payload: dict = {
            "model": self.model,
            "temperature": 0,
            "messages": [{"role": "user", "content": prompt}],
        }
        r = httpx.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {self.key}",
                "HTTP-Referer": "http://localhost:5173",
                "X-Title": "AI Dashboard Builder",
            },
            json=payload,
            timeout=60.0,
        )
        if r.status_code == 429:
            raise RateLimited(r.text)
        if r.status_code == 402:
            raise RuntimeError(
                "OpenRouter returned HTTP 402 (negative credit balance). Check your OpenRouter account."
            )
        r.raise_for_status()
        data = r.json()
        return data["choices"][0]["message"]["content"]
