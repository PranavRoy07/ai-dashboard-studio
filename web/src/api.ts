import type { DashboardResponse, LinkSuggestionItem, Question, UploadResponse } from "./types";

export const API = (import.meta.env.VITE_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

export async function checkHealth(): Promise<{ status: string }> {
  const res = await fetch(`${API}/health`);
  if (!res.ok) throw new Error("API not reachable");
  return res.json();
}

export async function uploadFiles(
  files: File[],
  sessionId?: string | null
): Promise<UploadResponse> {
  const body = new FormData();
  files.forEach((f) => body.append("files", f));
  const headers: Record<string, string> = {};
  if (sessionId) headers["X-Session-Id"] = sessionId;

  const res = await fetch(`${API}/upload`, { method: "POST", body, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Upload failed" }));
    throw new Error(err.detail || "Upload failed");
  }
  return res.json();
}

export async function loadSampleData(sessionId?: string | null): Promise<UploadResponse> {
  const headers: Record<string, string> = {};
  if (sessionId) headers["X-Session-Id"] = sessionId;

  const res = await fetch(`${API}/sample`, { headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Could not load sample data" }));
    throw new Error(err.detail || "Could not load sample data");
  }
  return res.json();
}

export async function clearSession(sessionId: string): Promise<void> {
  try {
    await fetch(`${API}/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
    });
  } catch {
    // Ignore network errors during local reset
  }
}

export async function generateDashboard(params: {
  sessionId: string;
  questions: Question[];
  links: LinkSuggestionItem[];
  includeInsights: boolean;
}): Promise<DashboardResponse> {
  const res = await fetch(`${API}/dashboard`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      session_id: params.sessionId,
      questions: params.questions,
      links: params.links.map(({ a, b, column }) => ({ a, b, column })),
      include_insights: params.includeInsights,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Dashboard generation failed" }));
    throw new Error(err.detail || "Dashboard generation failed");
  }
  return res.json();
}
