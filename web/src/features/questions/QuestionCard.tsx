import type { Question } from "../../types";

export function QuestionCard({
  index,
  question,
  canRemove,
  onUpdate,
  onRemove,
}: {
  index: number;
  question: Question;
  canRemove: boolean;
  onUpdate: (patch: Partial<Question>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="q-card">
      <div className="q-head">
        <span className="tile-type">Question {index + 1}</span>
        {canRemove && (
          <button type="button" className="btn" style={{ minHeight: 30, padding: "4px 10px" }} onClick={onRemove}>
            Remove
          </button>
        )}
      </div>

      <label htmlFor={`qt-${question.id}`}>Question *</label>
      <input
        id={`qt-${question.id}`}
        type="text"
        value={question.title}
        placeholder="e.g., Which region earns the most revenue?"
        onChange={(e) => onUpdate({ title: e.target.value })}
      />

      <label htmlFor={`qd-${question.id}`}>Description (optional)</label>
      <textarea
        id={`qd-${question.id}`}
        rows={2}
        value={question.description}
        placeholder="Columns, filters, time range, preferred chart (bar, line, donut, kpi...)"
        onChange={(e) => onUpdate({ description: e.target.value })}
      />
    </div>
  );
}
