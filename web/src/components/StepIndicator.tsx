export type Step = "upload" | "ask" | "dashboard";

const STEPS: { id: Step; num: string; label: string; sub: string }[] = [
  { id: "upload", num: "1", label: "Upload & Profile", sub: "CSV or Excel files" },
  { id: "ask", num: "2", label: "Ask Questions", sub: "Up to 6 visuals" },
  { id: "dashboard", num: "3", label: "Dashboard", sub: "Interactive Power BI view" },
];

export function StepIndicator({
  step,
  canAsk,
  canDashboard,
  onSelect,
}: {
  step: Step;
  canAsk: boolean;
  canDashboard: boolean;
  onSelect: (s: Step) => void;
}) {
  const activeIdx = STEPS.findIndex((s) => s.id === step);

  return (
    <nav className="stepper" aria-label="Workflow steps">
      {STEPS.map((s, idx) => {
        const isActive = s.id === step;
        const isDone = idx < activeIdx;
        const disabled =
          (s.id === "ask" && !canAsk) || (s.id === "dashboard" && !canDashboard);

        return (
          <button
            key={s.id}
            type="button"
            className={`stepper-item ${isActive ? "active" : ""} ${isDone ? "done" : ""}`}
            disabled={disabled}
            onClick={() => onSelect(s.id)}
          >
            <span className="stepper-badge">{isDone ? "✓" : s.num}</span>
            <span className="stepper-text">
              <strong>{s.label}</strong>
              <small>{s.sub}</small>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
