import { colorForColumn, getThemeColors, type ChartProps } from "./PowerBiCharts";

export function KpiCard({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const firstRow = tile.rows[0] ?? {};
  const metricKey = tile.y[0] ?? Object.keys(firstRow)[0];
  const value = metricKey ? firstRow[metricKey] : null;
  const accent = colorForColumn(metricKey ?? tile.title, 0, colors);

  return (
    <div className="kpi-box" style={{ borderLeft: `4px solid ${accent}`, paddingLeft: 14 }}>
      <div className="kpi-value" style={{ color: accent }}>
        {typeof value === "number"
          ? value.toLocaleString(undefined, { maximumFractionDigits: 2 })
          : String(value ?? "—")}
      </div>
      {metricKey && <p className="muted kpi-sub">{metricKey.replace(/_/g, " ")}</p>}
    </div>
  );
}
