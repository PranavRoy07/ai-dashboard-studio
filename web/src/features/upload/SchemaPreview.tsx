import { useState } from "react";
import type { TableProfile } from "../../types";

export function SchemaPreview({ tables }: { tables: TableProfile[] }) {
  const [selected, setSelected] = useState(0);
  if (!tables.length) return null;

  const active = tables[selected] ?? tables[0];
  const previewRows = active.preview_rows ?? active.sample_rows;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="tab-strip">
        {tables.map((t, idx) => (
          <button
            key={t.table}
            type="button"
            className={`tab-btn ${idx === selected ? "active" : ""}`}
            onClick={() => setSelected(idx)}
          >
            {t.table} ({t.rows})
          </button>
        ))}
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Column</th>
              <th>Type</th>
              <th>Null %</th>
              <th>Sample values</th>
            </tr>
          </thead>
          <tbody>
            {active.columns.map((c) => (
              <tr key={c.name}>
                <td>
                  <strong>{c.name}</strong>
                </td>
                <td>{c.dtype}</td>
                <td>{c.null_pct}%</td>
                <td>{c.sample.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {previewRows.length > 0 && (
        <details>
          <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
            Preview first {previewRows.length} rows of {active.table}
          </summary>
          <div className="table-scroll" style={{ marginTop: 10 }}>
            <table>
              <thead>
                <tr>
                  {active.columns.map((c) => (
                    <th key={c.name}>{c.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, idx) => (
                  <tr key={idx}>
                    {active.columns.map((c) => (
                      <td key={c.name}>{String(row[c.name] ?? "")}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}
