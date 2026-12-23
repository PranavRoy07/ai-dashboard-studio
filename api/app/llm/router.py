"""Provider router with automatic Gemini -> OpenRouter fallback."""
from __future__ import annotations

import os

from .base import LLMClient, ProviderConfigError, RateLimited
from .gemini import GeminiClient
from .openrouter import OpenRouterClient


def get_configured_clients() -> list[LLMClient]:
    preferred = os.getenv("LLM_PROVIDER", "gemini").strip().lower()
    order = [GeminiClient, OpenRouterClient] if preferred != "openrouter" else [OpenRouterClient, GeminiClient]
    clients: list[LLMClient] = []
    for cls in order:
        try:
            clients.append(cls())
        except ProviderConfigError:
            continue
    return clients


def complete_with_fallback(prompt: str, json_mode: bool = True) -> tuple[str, str, str | None]:
    """Return (response_text, provider_name, optional_user_notice)."""
    clients = get_configured_clients()
    if not clients:
        raise ProviderConfigError(
            "No AI API keys configured. Add GEMINI_API_KEY or OPENROUTER_API_KEY to api/.env."
        )

    rate_limited_first = False
    for idx, client in enumerate(clients):
        try:
            text = client.complete(prompt, json_mode=json_mode)
            notice = (
                "The primary AI quota was busy, so the backup model was used."
                if rate_limited_first and idx > 0
                else None
            )
            return text, client.name, notice
        except RateLimited:
            rate_limited_first = True
            continue

    raise RuntimeError("Both AI services are busy. Please try again in a minute.")
