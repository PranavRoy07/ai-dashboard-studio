import type { Tile } from "../../types";

export function DataTable({ tile }: { tile: Tile }) {
  if (!tile.rows.length) {
    return <p className="muted">No rows returned for this query.</p>;
  }
  const cols = Object.keys(tile.rows[0]);
  return (
    <div className="table-scroll" style={{ maxHeight: 260, overflowY: "auto" }}>
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tile.rows.slice(0, 50).map((row, idx) => (
            <tr key={idx}>
              {cols.map((c) => (
                <td key={c}>
                  {typeof row[c] === "number"
                    ? (row[c] as number).toLocaleString(undefined, { maximumFractionDigits: 2 })
                    : String(row[c] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
