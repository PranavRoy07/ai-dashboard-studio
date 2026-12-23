"""Shared LLM protocol and exception types."""
from __future__ import annotations

from typing import Protocol


class RateLimited(Exception):
    """Raised when an LLM provider returns HTTP 429 / RESOURCE_EXHAUSTED."""


class ProviderConfigError(Exception):
    """Raised when an LLM provider is missing credentials or misconfigured."""


class LLMClient(Protocol):
    name: str

    def complete(self, prompt: str, json_mode: bool = True) -> str: ...
