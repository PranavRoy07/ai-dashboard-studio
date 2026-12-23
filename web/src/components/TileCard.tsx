import { useState, type ComponentType } from "react";
import type { ChartType, Tile } from "../types";
import { BarChart } from "./charts/BarChart";
import { DataTable } from "./charts/DataTable";
import { DonutChart } from "./charts/DonutChart";
import { HeatmapChart } from "./charts/HeatmapChart";
import { KpiCard } from "./charts/KpiCard";
import { LineChart } from "./charts/LineChart";
import {
  AreaChart,
  FunnelChart,
  GaugeChart,
  PieChart,
  TreemapChart,
  type ChartProps,
  type PaletteThemeId,
} from "./charts/PowerBiCharts";
import { ScatterChart } from "./charts/ScatterChart";

const REGISTRY: Record<ChartType, ComponentType<ChartProps>> = {
  kpi: KpiCard,
  bar: BarChart,
  grouped_bar: BarChart,
  stacked_bar: BarChart,
  horizontal_bar: BarChart,
  stacked_horizontal_bar: BarChart,
  combo: BarChart,
  line: LineChart,
  area: AreaChart,
  donut: DonutChart,
  pie: PieChart,
  treemap: TreemapChart,
  funnel: FunnelChart,
  gauge: GaugeChart,
  scatter: ScatterChart,
  heatmap: HeatmapChart,
  table: DataTable,
};

const VISUAL_OPTIONS: { value: ChartType; label: string }[] = [
  { value: "bar", label: "Column" },
  { value: "grouped_bar", label: "Clustered Column" },
  { value: "stacked_bar", label: "Stacked Column" },
  { value: "horizontal_bar", label: "Clustered Bar" },
  { value: "stacked_horizontal_bar", label: "Stacked Bar" },
  { value: "combo", label: "Line & Column" },
  { value: "line", label: "Line" },
  { value: "area", label: "Area" },
  { value: "donut", label: "Donut" },
  { value: "pie", label: "Pie" },
  { value: "treemap", label: "Treemap" },
  { value: "funnel", label: "Funnel" },
  { value: "gauge", label: "Gauge" },
  { value: "scatter", label: "Scatter" },
  { value: "heatmap", label: "Matrix / Heatmap" },
  { value: "kpi", label: "KPI Card" },
  { value: "table", label: "Table" },
];

export function TileCard({
  tile,
  theme = "powerbi",
  index = 0,
  onShowSql,
  onEditQuestion,
}: {
  tile: Tile;
  theme?: PaletteThemeId;
  index?: number;
  onShowSql: (tile: Tile) => void;
  onEditQuestion: () => void;
}) {
  const [activeChart, setActiveChart] = useState<ChartType>(tile.chart);
  const viewTile: Tile = { ...tile, chart: activeChart };
  const Chart = REGISTRY[activeChart] ?? DataTable;

  return (
    <section
      className="tile-card tile-enter"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="tile-top" title="Drag to rearrange tile">
        <div className="tile-title-wrap">
          <span className="drag-grip" aria-hidden="true">
            ⋮⋮
          </span>
          <h3>{tile.title}</h3>
        </div>
        {!tile.error && (
          <select
            aria-label="Switch visual type"
            className="visual-select"
            value={activeChart}
            onMouseDown={(e) => e.stopPropagation()}
            onChange={(e) => setActiveChart(e.target.value as ChartType)}
          >
            {VISUAL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {tile.error ? (
        <div className="banner err">
          <p style={{ margin: "0 0 10px" }}>{tile.error}</p>
          <button type="button" className="btn" onClick={onEditQuestion}>
            Edit question
          </button>
        </div>
      ) : tile.rows.length === 0 ? (
        <p className="muted">No matching rows found for this question.</p>
      ) : (
        <Chart tile={viewTile} theme={theme} />
      )}

      {tile.insight && (
        <p className="tile-insight">
          <b>Insight:</b> {tile.insight}
        </p>
      )}

      <div className="tile-footer">
        <span className="muted" style={{ fontSize: 12 }}>
          {tile.assumptions}
        </span>
        {tile.sql && (
          <button type="button" className="btn btn-sm" onClick={() => onShowSql(tile)}>
            Show SQL
          </button>
        )}
      </div>
    </section>
  );
}
