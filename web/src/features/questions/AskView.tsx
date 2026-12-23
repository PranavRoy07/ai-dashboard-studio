import type { TableProfile } from "../../types";
import { QuestionCard } from "./QuestionCard";
import { MAX_QUESTIONS, useQuestions } from "./store";

const QUICK_IDEAS = [
  {
    label: "Bar + Line Combo",
    title: "Monthly revenue and profit trend",
    description: "Show monthly revenue as bars and profit as a line combo chart.",
  },
  {
    label: "Clustered Columns",
    title: "Compare two metrics by category",
    description: "Compare total revenue and profit side by side as a clustered column chart.",
  },
  {
    label: "Category Treemap",
    title: "Share breakdown by category",
    description: "Show total value distribution across categories as a treemap.",
  },
  {
    label: "Horizontal Ranking",
    title: "Top 8 items by performance",
    description: "Rank top 8 items highest first as a horizontal bar chart.",
  },
];

export function AskView({
  tables,
  includeInsights,
  onToggleInsights,
  busy,
  error,
  onBack,
  onGenerate,
}: {
  tables: TableProfile[];
  includeInsights: boolean;
  onToggleInsights: (val: boolean) => void;
  busy: boolean;
  error: string | null;
  onBack: () => void;
  onGenerate: () => void;
}) {
  const { questions, add, remove, update, fillQuickPrompt, loadSampleQuestions } =
    useQuestions();
  const validCount = questions.filter((q) => q.title.trim().length > 0).length;

  return (
    <section className="card view-enter">
      <div className="section-hero">
        <div>
          <span className="eyebrow">Step 2 · AI SQL Planning</span>
          <h2>What do you want to visualize?</h2>
          <p className="muted">
            Write up to {MAX_QUESTIONS} questions in plain English — including cross-report joins.
            Available tables:{" "}
            {tables.map((t) => (
              <code key={t.table} className="table-pill">
                {t.table}
              </code>
            ))}
          </p>
        </div>
      </div>

      <div className="quick-chips">
        <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
          Quick visual ideas:
        </span>
        {QUICK_IDEAS.map((idea) => (
          <button
            key={idea.label}
            type="button"
            className="idea-chip"
            onClick={() => fillQuickPrompt(idea.title, idea.description)}
          >
            + {idea.label}
          </button>
        ))}
      </div>

      {error && <div className="banner err">{error}</div>}

      <div className="q-grid">
        {questions.map((q, idx) => (
          <QuestionCard
            key={q.id}
            index={idx}
            question={q}
            canRemove={questions.length > 1}
            onUpdate={(patch) => update(q.id, patch)}
            onRemove={() => remove(q.id)}
          />
        ))}
      </div>

      <label className="insight-toggle">
        <input
          type="checkbox"
          checked={includeInsights}
          onChange={(e) => onToggleInsights(e.target.checked)}
        />
        <span>Generate a number-verified AI insight under each chart</span>
      </label>

      <div className="btn-row" style={{ justifyContent: "space-between" }}>
        <div className="btn-row">
          <button type="button" className="btn" onClick={onBack}>
            ← Back to Upload
          </button>
          <button
            type="button"
            className="btn"
            disabled={questions.length >= MAX_QUESTIONS}
            onClick={add}
          >
            + Add question ({questions.length} of {MAX_QUESTIONS})
          </button>
          <button type="button" className="btn" onClick={loadSampleQuestions}>
            Fill 6 sample questions
          </button>
        </div>

        <button
          type="button"
          className="btn primary btn-glow"
          disabled={busy || validCount === 0}
          onClick={onGenerate}
        >
          {busy ? "Building dashboard..." : `Generate dashboard (${validCount}) →`}
        </button>
      </div>
    </section>
  );
}
