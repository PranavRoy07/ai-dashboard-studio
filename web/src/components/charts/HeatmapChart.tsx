import ReactECharts from "echarts-for-react";
import { getThemeColors, type ChartProps } from "./PowerBiCharts";

export function HeatmapChart({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const keys = Object.keys(tile.rows[0] ?? {});
  const xKey = tile.x ?? keys[0];
  const yKey = keys[1] ?? keys[0];
  const valKey = tile.y[0] ?? keys[2] ?? keys[1];

  const xCats = Array.from(new Set(tile.rows.map((r) => String(r[xKey] ?? ""))));
  const yCats = Array.from(new Set(tile.rows.map((r) => String(r[yKey] ?? ""))));
  const points = tile.rows.map((r) => [
    xCats.indexOf(String(r[xKey] ?? "")),
    yCats.indexOf(String(r[yKey] ?? "")),
    Number(r[valKey] ?? 0),
  ]);
  const vals = points.map((p) => p[2]);
  const minVal = vals.length ? Math.min(...vals) : 0;
  const maxVal = vals.length ? Math.max(...vals) : 100;

  const option = {
    tooltip: { position: "top" },
    grid: { left: 96, right: 18, top: 16, bottom: 48 },
    xAxis: { type: "category", data: xCats },
    yAxis: { type: "category", data: yCats },
    visualMap: {
      min: minVal,
      max: maxVal,
      calculable: true,
      orient: "horizontal",
      left: "center",
      bottom: 0,
      inRange: { color: ["#EEF6FF", colors[0], colors[2] ?? "#12239E"] },
    },
    series: [{ type: "heatmap", data: points, label: { show: false } }],
  };

  return <ReactECharts option={option} style={{ height: 265, width: "100%" }} notMerge />;
}
