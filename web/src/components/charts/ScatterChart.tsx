import ReactECharts from "echarts-for-react";
import {
  colorForColumn,
  fmtCompact,
  getThemeColors,
  type ChartProps,
} from "./PowerBiCharts";

export function ScatterChart({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const keys = Object.keys(tile.rows[0] ?? {});
  const x = tile.x ?? keys[0];
  const y = tile.y[0] ?? keys[1];
  const dotColor = colorForColumn(y ?? "scatter", 0, colors);

  const option = {
    tooltip: {
      trigger: "item",
      formatter: (params: { value: [number, number] }) =>
        `${x}: ${params.value[0]}<br/>${y}: ${params.value[1]}`,
    },
    grid: { left: 56, right: 18, top: 20, bottom: 40 },
    xAxis: {
      type: "value",
      name: x,
      splitLine: { lineStyle: { type: "dashed", color: "#EDEBE9" } },
      axisLabel: { formatter: (v: number) => fmtCompact(v) },
    },
    yAxis: {
      type: "value",
      name: y,
      splitLine: { lineStyle: { type: "dashed", color: "#EDEBE9" } },
      axisLabel: { formatter: (v: number) => fmtCompact(v) },
    },
    series: [
      {
        type: "scatter",
        symbolSize: 9,
        itemStyle: { color: dotColor, opacity: 0.85 },
        data: tile.rows.map((r) => [Number(r[x] ?? 0), Number(r[y] ?? 0)]),
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: 265, width: "100%" }} notMerge />;
}
