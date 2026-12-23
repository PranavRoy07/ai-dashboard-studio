import { useState } from "react";
import type { Tile } from "../../types";

export function SqlDrawer({
  tile,
  onClose,
}: {
  tile: Tile | null;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  if (!tile) return null;

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(tile.sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="dash-header" style={{ marginBottom: 0 }}>
          <h3>{tile.title}</h3>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
        </div>

        <div>
          <div className="dash-header" style={{ marginBottom: 8 }}>
            <span className="tile-type">DuckDB SQL</span>
            <button type="button" className="btn" onClick={copySql}>
              {copied ? "Copied ✓" : "Copy SQL"}
            </button>
          </div>
          <pre className="sql-pre">{tile.sql}</pre>
        </div>

        {tile.assumptions && (
          <div>
            <span className="tile-type">Assumptions</span>
            <p className="muted" style={{ marginTop: 4 }}>
              {tile.assumptions}
            </p>
          </div>
        )}

        <div>
          <span className="tile-type">Result rows ({tile.rows.length})</span>
          {tile.rows.length > 0 ? (
            <div className="table-scroll" style={{ marginTop: 8, maxHeight: 300, overflowY: "auto" }}>
              <table>
                <thead>
                  <tr>
                    {Object.keys(tile.rows[0]).map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tile.rows.slice(0, 30).map((row, idx) => (
                    <tr key={idx}>
                      {Object.keys(tile.rows[0]).map((col) => (
                        <td key={col}>{String(row[col] ?? "")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">No rows.</p>
          )}
        </div>
      </aside>
    </div>
  );
}
