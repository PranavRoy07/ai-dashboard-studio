import ReactECharts from "echarts-for-react";
import { colorForRow, getThemeColors, type ChartProps } from "./PowerBiCharts";

export function DonutChart({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const keys = Object.keys(tile.rows[0] ?? {});
  const nameKey = tile.x ?? keys[0];
  const valueKey = tile.y[0] ?? keys[1];

  const option = {
    color: colors,
    tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
    legend: { bottom: 0, type: "scroll", icon: "circle" },
    series: [
      {
        type: "pie",
        radius: ["48%", "74%"],
        center: ["50%", "44%"],
        itemStyle: { borderColor: "#fff", borderWidth: 2, borderRadius: 4 },
        label: { formatter: "{d}%", fontSize: 11 },
        data: tile.rows.map((r, i) => ({
          name: String(r[nameKey] ?? ""),
          value: Number(r[valueKey] ?? 0),
          itemStyle: {
            color: colorForRow(String(r[nameKey] ?? ""), valueKey, i, colors),
          },
        })),
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: 265, width: "100%" }} notMerge />;
}
