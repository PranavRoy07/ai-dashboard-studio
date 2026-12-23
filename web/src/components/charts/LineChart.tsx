import ReactECharts from "echarts-for-react";
import {
  colorForColumn,
  fmtCompact,
  getThemeColors,
  type ChartProps,
} from "./PowerBiCharts";

export function LineChart({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const keys = Object.keys(tile.rows[0] ?? {});
  const x = tile.x ?? keys[0];
  const yKeys = tile.y.length ? tile.y : keys.slice(1, 2);

  const option = {
    tooltip: { trigger: "axis" },
    legend: yKeys.length > 1 ? { top: 0, icon: "circle" } : undefined,
    grid: { left: 54, right: 18, top: yKeys.length > 1 ? 34 : 18, bottom: 42 },
    xAxis: {
      type: "category",
      data: tile.rows.map((r) => String(r[x] ?? "")),
      axisLine: { lineStyle: { color: "#C8C6C4" } },
    },
    yAxis: {
      type: "value",
      splitLine: { lineStyle: { type: "dashed", color: "#EDEBE9" } },
      axisLabel: { formatter: (v: number) => fmtCompact(v) },
    },
    series: yKeys.map((yk, idx) => {
      const c = colorForColumn(yk, idx, colors);
      return {
        name: yk,
        type: "line",
        smooth: true,
        symbolSize: 6,
        itemStyle: { color: c },
        lineStyle: { width: 2.8, color: c },
        areaStyle: yKeys.length === 1 ? { color: c, opacity: 0.14 } : undefined,
        data: tile.rows.map((r) => Number(r[yk] ?? 0)),
      };
    }),
  };

  return <ReactECharts option={option} style={{ height: 265, width: "100%" }} notMerge />;
}
