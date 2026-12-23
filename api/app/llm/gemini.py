"""Google Gemini client via google-genai SDK."""
from __future__ import annotations

import os

from .base import ProviderConfigError, RateLimited


class GeminiClient:
    name = "gemini"

    def __init__(self) -> None:
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        if not api_key or api_key == "paste-your-key":
            raise ProviderConfigError("GEMINI_API_KEY is not configured.")
        from google import genai

        self.client = genai.Client(api_key=api_key)
        self.model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()

    def complete(self, prompt: str, json_mode: bool = True) -> str:
        from google.genai import types

        cfg_kwargs = {"temperature": 0}
        if json_mode:
            cfg_kwargs["response_mime_type"] = "application/json"

        try:
            resp = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(**cfg_kwargs),
            )
            if not resp.text:
                raise RuntimeError("Gemini returned an empty response.")
            return resp.text
        except Exception as exc:
            msg = str(exc)
            if "429" in msg or "RESOURCE_EXHAUSTED" in msg or "quota" in msg.lower():
                raise RateLimited(msg) from exc
            raise
