import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  checkHealth,
  clearSession,
  generateDashboard,
  loadSampleData,
  uploadFiles,
} from "./api";
import { StepIndicator, type Step } from "./components/StepIndicator";
import { Dashboard } from "./features/dashboard/Dashboard";
import { AskView } from "./features/questions/AskView";
import { useQuestions } from "./features/questions/store";
import { FileList } from "./features/upload/FileList";
import { LinkSuggestion } from "./features/upload/LinkSuggestion";
import { SchemaPreview } from "./features/upload/SchemaPreview";
import { UploadZone } from "./features/upload/UploadZone";
import type { DashboardResponse, LinkSuggestionItem, TableProfile } from "./types";

export default function App() {
  const [apiStatus, setApiStatus] = useState<"checking" | "ok" | "offline">("checking");
  const [step, setStep] = useState<Step>("upload");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [tables, setTables] = useState<TableProfile[]>([]);
  const [links, setLinks] = useState<LinkSuggestionItem[]>([]);
  const [acceptedLinks, setAcceptedLinks] = useState<Record<string, boolean>>({});
  const [warnings, setWarnings] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [includeInsights, setIncludeInsights] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);

  const { questions, loadSampleQuestions, reset: resetQuestions } = useQuestions();

  useEffect(() => {
    checkHealth()
      .then(() => setApiStatus("ok"))
      .catch(() => setApiStatus("offline"));
  }, []);

  const applyUploadResult = (res: {
    session_id: string;
    tables: TableProfile[];
    links: LinkSuggestionItem[];
    warnings?: string[];
  }) => {
    setSessionId(res.session_id);
    setTables(res.tables);
    setLinks(res.links);
    setWarnings(res.warnings ?? []);
    setUploadError(null);
    const initialAccepted: Record<string, boolean> = {};
    res.links.forEach((l) => {
      initialAccepted[`${l.a}.${l.column}=${l.b}.${l.column}`] = true;
    });
    setAcceptedLinks(initialAccepted);
  };

  const handleStartNew = async () => {
    if (sessionId) {
      await clearSession(sessionId);
    }
    setSessionId(null);
    setTables([]);
    setLinks([]);
    setAcceptedLinks({});
    setWarnings([]);
    setUploadError(null);
    setDashboard(null);
    resetQuestions();
    setStep("upload");
  };

  const uploadMutation = useMutation({
    mutationFn: (files: File[]) => uploadFiles(files, sessionId),
    onSuccess: applyUploadResult,
    onError: (err: Error) => setUploadError(err.message),
  });

  const sampleMutation = useMutation({
    mutationFn: () => loadSampleData(sessionId),
    onSuccess: (res) => {
      applyUploadResult(res);
      loadSampleQuestions();
    },
    onError: (err: Error) => setUploadError(err.message),
  });

  const dashMutation = useMutation({
    mutationFn: () => {
      if (!sessionId) throw new Error("Please upload files first.");
      const activeQuestions = questions.filter((q) => q.title.trim().length > 0);
      const activeLinks = links.filter(
        (l) => acceptedLinks[`${l.a}.${l.column}=${l.b}.${l.column}`] !== false
      );
      return generateDashboard({
        sessionId,
        questions: activeQuestions,
        links: activeLinks,
        includeInsights,
      });
    },
    onSuccess: (res) => {
      setDashboard(res);
      setStep("dashboard");
    },
  });

  const toggleLink = (key: string) => {
    setAcceptedLinks((prev) => ({ ...prev, [key]: prev[key] === false }));
  };

  return (
    <div className="page-bg">
      <div className="top-ribbon" aria-hidden="true" />
      <div className="app-shell">
        <header className="topbar">
          <div className="brand-wrap">
            <div className="brand-logo" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="12" width="4" height="9" rx="1.5" fill="#118DFF" />
                <rect x="10" y="7" width="4" height="14" rx="1.5" fill="#6B007B" />
                <rect x="17" y="3" width="4" height="18" rx="1.5" fill="#E66C37" />
              </svg>
            </div>
            <div className="brand">
              <h1 className="brand-title">
                AI Dashboard <em className="editorial-accent">Studio</em>
              </h1>
              <span className="brand-sub">
                Multi-report analytics · Power BI visuals · Verifiable DuckDB SQL
              </span>
            </div>
          </div>

          <div className="btn-row">
            {(tables.length > 0 || dashboard !== null) && (
              <button
                type="button"
                className="btn btn-sm btn-reset"
                onClick={handleStartNew}
                title="Clear all files and start a fresh analysis"
              >
                ↺ Start New
              </button>
            )}
            <span className={`status-pill ${apiStatus === "ok" ? "ok" : ""}`}>
              <i className={`status-dot ${apiStatus}`} aria-hidden="true" />
              {apiStatus === "checking"
                ? "Waking up server..."
                : apiStatus === "ok"
                  ? "API Online"
                  : "API Offline (start FastAPI on :8000)"}
            </span>
          </div>
        </header>

        <StepIndicator
          step={step}
          canAsk={tables.length > 0}
          canDashboard={dashboard !== null || dashMutation.isPending}
          onSelect={setStep}
        />

        {step === "upload" && (
          <section className="card view-enter">
            <div>
              <span className="eyebrow">Step 1 · Data Ingestion</span>
              <h2>
                Upload your <em className="editorial-accent">reports</em>
              </h2>
              <p className="muted">
                Add one or multiple CSV / Excel workbooks. Only column names, types, and 5 sample
                rows are sent to the AI — full files stay private on your server.
              </p>
            </div>

            <UploadZone
              onFiles={(files) => uploadMutation.mutate(files)}
              busy={uploadMutation.isPending || sampleMutation.isPending}
            />

            {uploadError && <div className="banner err">{uploadError}</div>}
            {warnings.map((w, i) => (
              <div key={i} className="banner warn">
                {w}
              </div>
            ))}

            <FileList tables={tables} />
            <LinkSuggestion links={links} accepted={acceptedLinks} onToggle={toggleLink} />
            <SchemaPreview tables={tables} />

            <div className="btn-row" style={{ justifyContent: "space-between" }}>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn"
                  disabled={sampleMutation.isPending}
                  onClick={() => sampleMutation.mutate()}
                >
                  {sampleMutation.isPending ? "Loading sample data..." : "✦ Try sample data"}
                </button>
                {tables.length > 0 && (
                  <button type="button" className="btn btn-reset" onClick={handleStartNew}>
                    Clear files
                  </button>
                )}
              </div>
              <button
                type="button"
                className="btn primary btn-glow"
                disabled={tables.length === 0}
                onClick={() => setStep("ask")}
              >
                Next: add up to 6 questions →
              </button>
            </div>
          </section>
        )}

        {step === "ask" && (
          <AskView
            tables={tables}
            includeInsights={includeInsights}
            onToggleInsights={setIncludeInsights}
            busy={dashMutation.isPending}
            error={dashMutation.error ? (dashMutation.error as Error).message : null}
            onBack={() => setStep("upload")}
            onGenerate={() => dashMutation.mutate()}
          />
        )}

        {step === "dashboard" && (
          <Dashboard
            data={dashboard}
            loading={dashMutation.isPending}
            onEditQuestions={() => setStep("ask")}
            onBackToUpload={() => setStep("upload")}
            onStartNew={handleStartNew}
          />
        )}
      </div>
    </div>
  );
}
