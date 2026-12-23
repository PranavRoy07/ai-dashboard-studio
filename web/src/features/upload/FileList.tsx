import type { TableProfile } from "../../types";

export function FileList({ tables }: { tables: TableProfile[] }) {
  if (!tables.length) return null;
  return (
    <div className="file-list">
      {tables.map((t) => (
        <div key={t.table} className="file-row">
          <div>
            <strong>{t.table}</strong>
            <div className="muted" style={{ fontSize: 13 }}>
              {t.rows.toLocaleString()} rows · {t.columns.length} columns
            </div>
          </div>
          <span className="badge">PROFILED</span>
        </div>
      ))}
    </div>
  );
}
