"""Pydantic contracts for questions, LLM plans, and dashboard tiles."""
from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field

ChartType = Literal[
    "kpi", "bar", "grouped_bar", "stacked_bar", "horizontal_bar",
    "stacked_horizontal_bar", "line", "area", "combo",
    "donut", "pie", "treemap", "funnel", "gauge",
    "scatter", "heatmap", "table",
]


class QuestionInput(BaseModel):
    id: str
    title: str = Field(..., min_length=1, max_length=300)
    description: str = Field(default="", max_length=1000)


class LinkInput(BaseModel):
    a: str
    b: str
    column: str


class DashboardRequest(BaseModel):
    session_id: str
    questions: list[QuestionInput] = Field(..., min_length=1, max_length=6)
    links: list[LinkInput] = Field(default_factory=list)
    include_insights: bool = True


class Plan(BaseModel):
    question_id: str
    title: str
    chart: ChartType
    sql: str
    x: str | None = None
    y: list[str] = Field(default_factory=list)
    assumptions: str = ""


class TileResult(BaseModel):
    question_id: str
    title: str
    chart: ChartType
    x: str | None = None
    y: list[str] = Field(default_factory=list)
    rows: list[dict[str, Any]] = Field(default_factory=list)
    sql: str = ""
    assumptions: str = ""
    insight: str | None = None
    error: str | None = None


class DashboardResponse(BaseModel):
    session_id: str
    provider: str
    cached: bool = False
    notice: str | None = None
    tiles: list[TileResult]
