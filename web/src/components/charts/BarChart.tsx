import ReactECharts from "echarts-for-react";
import {
  colorForColumn,
  colorForRow,
  fmtCompact,
  getThemeColors,
  type ChartProps,
} from "./PowerBiCharts";

export function BarChart({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const keys = Object.keys(tile.rows[0] ?? {});
  const x = tile.x ?? keys[0];
  const yKeys = tile.y.length ? tile.y : keys.slice(1);
  const categories = tile.rows.map((r) => String(r[x] ?? ""));

  const isHorizontal =
    tile.chart === "horizontal_bar" || tile.chart === "stacked_horizontal_bar";
  const isStacked =
    tile.chart === "stacked_bar" || tile.chart === "stacked_horizontal_bar";
  const isCombo = tile.chart === "combo" && yKeys.length >= 2;
  const multiColorBars = yKeys.length === 1 && !isStacked && !isCombo;

  const option = {
    color: colors,
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    legend: yKeys.length > 1 ? { top: 0, icon: "circle" } : undefined,
    grid: {
      left: isHorizontal ? 124 : 54,
      right: isCombo ? 56 : 20,
      top: yKeys.length > 1 ? 36 : 20,
      bottom: 44,
    },
    xAxis: isHorizontal
      ? {
          type: "value",
          splitLine: { lineStyle: { type: "dashed", color: "#EDEBE9" } },
          axisLabel: { formatter: (v: number) => fmtCompact(v) },
        }
      : {
          type: "category",
          data: categories,
          axisLine: { lineStyle: { color: "#C8C6C4" } },
          axisLabel: { rotate: categories.length > 6 ? 25 : 0 },
        },
    yAxis: isHorizontal
      ? {
          type: "category",
          data: categories,
          inverse: true,
          axisLine: { lineStyle: { color: "#C8C6C4" } },
        }
      : isCombo
        ? [
            {
              type: "value",
              name: yKeys[0],
              splitLine: { lineStyle: { type: "dashed", color: "#EDEBE9" } },
              axisLabel: { formatter: (v: number) => fmtCompact(v) },
            },
            {
              type: "value",
              name: yKeys[1],
              splitLine: { show: false },
              axisLabel: { formatter: (v: number) => fmtCompact(v) },
            },
          ]
        : {
            type: "value",
            splitLine: { lineStyle: { type: "dashed", color: "#EDEBE9" } },
            axisLabel: { formatter: (v: number) => fmtCompact(v) },
          },
    series: yKeys.map((yk, idx) => {
      const asLine = isCombo && idx > 0;
      const seriesColor = colorForColumn(yk, idx, colors);
      const radius = isHorizontal ? [0, 6, 6, 0] : [6, 6, 0, 0];

      return {
        name: yk,
        type: asLine ? "line" : "bar",
        yAxisIndex: isCombo && idx > 0 ? 1 : 0,
        smooth: asLine,
        symbolSize: 7,
        lineStyle: asLine ? { width: 2.8, color: seriesColor } : undefined,
        stack: isStacked ? "total" : undefined,
        barMaxWidth: 36,
        itemStyle: asLine
          ? { color: seriesColor }
          : { color: seriesColor, borderRadius: isStacked ? 0 : radius },
        label: {
          show: tile.rows.length <= 8 && !isStacked && !asLine,
          position: isHorizontal ? "right" : "top",
          fontSize: 11,
          fontWeight: 600,
          color: "#605E5C",
          formatter: (p: { value: number }) => fmtCompact(p.value),
        },
        data: tile.rows.map((r, rowIdx) => {
          const val = Number(r[yk] ?? 0);
          if (!multiColorBars) return val;
          return {
            value: val,
            itemStyle: {
              color: colorForRow(String(r[x] ?? ""), yk, rowIdx, colors),
              borderRadius: radius,
            },
          };
        }),
      };
    }),
  };

  return <ReactECharts option={option} style={{ height: 265, width: "100%" }} notMerge />;
}
