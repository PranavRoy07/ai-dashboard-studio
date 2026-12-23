import ReactECharts from "echarts-for-react";
import type { Tile } from "../../types";

export type PaletteThemeId = "powerbi" | "vibrant" | "ocean" | "sunset";

export const PALETTE_THEMES: Record<
  PaletteThemeId,
  { label: string; colors: string[] }
> = {
  powerbi: {
    label: "Power BI Executive",
    colors: [
      "#118DFF", "#E66C37", "#6B007B", "#00B294", "#E044A7",
      "#D9B300", "#12239E", "#0099BC", "#D64550", "#744EC2",
    ],
  },
  vibrant: {
    label: "Vibrant Studio",
    colors: [
      "#2563EB", "#EC4899", "#F59E0B", "#10B981", "#8B5CF6",
      "#06B6D4", "#EF4444", "#84CC16", "#F97316", "#6366F1",
    ],
  },
  ocean: {
    label: "Ocean Analytics",
    colors: [
      "#0284C7", "#0D9488", "#4F46E5", "#06B6D4", "#7C3AED",
      "#059669", "#2563EB", "#14B8A6", "#6366F1", "#0EA5E9",
    ],
  },
  sunset: {
    label: "Executive Sunset",
    colors: [
      "#E11D48", "#F97316", "#8B5CF6", "#D97706", "#0D9488",
      "#DB2777", "#2563EB", "#65A30D", "#DC2626", "#7C3AED",
    ],
  },
};

export const PBI_PALETTE = PALETTE_THEMES.powerbi.colors;

export function getThemeColors(theme: PaletteThemeId = "powerbi"): string[] {
  return PALETTE_THEMES[theme]?.colors ?? PBI_PALETTE;
}

/**
 * Deterministic hash so different column headers or category rows
 * automatically get distinct, consistent colors across combined reports.
 */
function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function colorForColumn(
  colName: string,
  index: number,
  colors: string[]
): string {
  const offset = hashString(colName.toLowerCase()) % colors.length;
  return colors[(offset + index) % colors.length];
}

export function colorForRow(
  rowLabel: string,
  colHeader: string,
  rowIndex: number,
  colors: string[]
): string {
  const seed = hashString(colHeader.toLowerCase()) % colors.length;
  return colors[(seed + rowIndex) % colors.length];
}

export function fmtCompact(v: number): string {
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(v / 1_000).toFixed(1)}K`;
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

export type ChartProps = {
  tile: Tile;
  theme?: PaletteThemeId;
};

export function AreaChart({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const keys = Object.keys(tile.rows[0] ?? {});
  const x = tile.x ?? keys[0];
  const yKeys = tile.y.length ? tile.y : keys.slice(1, 2);

  const option = {
    tooltip: { trigger: "axis" },
    legend: yKeys.length > 1 ? { top: 0, icon: "circle" } : undefined,
    grid: { left: 54, right: 18, top: yKeys.length > 1 ? 32 : 16, bottom: 38 },
    xAxis: {
      type: "category",
      boundaryGap: false,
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
        areaStyle: { color: c, opacity: 0.22 },
        lineStyle: { width: 2.8, color: c },
        data: tile.rows.map((r) => Number(r[yk] ?? 0)),
      };
    }),
  };
  return <ReactECharts option={option} style={{ height: 265, width: "100%" }} notMerge />;
}

export function PieChart({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const keys = Object.keys(tile.rows[0] ?? {});
  const nameKey = tile.x ?? keys[0];
  const valKey = tile.y[0] ?? keys[1];

  const option = {
    color: colors,
    tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
    legend: { bottom: 0, type: "scroll", icon: "circle" },
    series: [
      {
        type: "pie",
        radius: "68%",
        center: ["50%", "44%"],
        itemStyle: { borderColor: "#fff", borderWidth: 2 },
        label: { formatter: "{d}%", fontSize: 11 },
        data: tile.rows.map((r, i) => ({
          name: String(r[nameKey] ?? ""),
          value: Number(r[valKey] ?? 0),
          itemStyle: { color: colorForRow(String(r[nameKey] ?? ""), valKey, i, colors) },
        })),
      },
    ],
  };
  return <ReactECharts option={option} style={{ height: 265, width: "100%" }} notMerge />;
}

export function TreemapChart({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const keys = Object.keys(tile.rows[0] ?? {});
  const nameKey = tile.x ?? keys[0];
  const valKey = tile.y[0] ?? keys[1];

  const option = {
    color: colors,
    tooltip: {
      formatter: (p: { name: string; value: number }) =>
        `${p.name}: ${fmtCompact(p.value)}`,
    },
    series: [
      {
        type: "treemap",
        roam: false,
        breadcrumb: { show: false },
        label: { show: true, formatter: "{b}\n{c}", color: "#fff", fontSize: 12, fontWeight: 600 },
        itemStyle: { borderColor: "#fff", borderWidth: 2, borderRadius: 4 },
        data: tile.rows.map((r, i) => ({
          name: String(r[nameKey] ?? ""),
          value: Number(r[valKey] ?? 0),
          itemStyle: { color: colorForRow(String(r[nameKey] ?? ""), valKey, i, colors) },
        })),
      },
    ],
  };
  return <ReactECharts option={option} style={{ height: 265, width: "100%" }} notMerge />;
}

export function FunnelChart({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const keys = Object.keys(tile.rows[0] ?? {});
  const nameKey = tile.x ?? keys[0];
  const valKey = tile.y[0] ?? keys[1];

  const option = {
    color: colors,
    tooltip: { trigger: "item", formatter: "{b}: {c}" },
    series: [
      {
        type: "funnel",
        left: "10%",
        top: 12,
        bottom: 12,
        width: "80%",
        sort: "descending",
        gap: 4,
        label: { show: true, position: "inside", color: "#fff", fontSize: 12, fontWeight: 600 },
        data: tile.rows.map((r, i) => ({
          name: String(r[nameKey] ?? ""),
          value: Number(r[valKey] ?? 0),
          itemStyle: { color: colorForRow(String(r[nameKey] ?? ""), valKey, i, colors) },
        })),
      },
    ],
  };
  return <ReactECharts option={option} style={{ height: 265, width: "100%" }} notMerge />;
}

export function GaugeChart({ tile, theme = "powerbi" }: ChartProps) {
  const colors = getThemeColors(theme);
  const row = tile.rows[0] ?? {};
  const valKey = tile.y[0] ?? Object.keys(row)[0];
  const value = Number(row[valKey] ?? 0);
  const maxVal = value > 0 ? Math.pow(10, Math.ceil(Math.log10(value * 1.25))) : 100;
  const accent = colorForColumn(valKey ?? "kpi", 0, colors);

  const option = {
    series: [
      {
        type: "gauge",
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: maxVal,
        progress: { show: true, width: 22, itemStyle: { color: accent } },
        axisLine: { lineStyle: { width: 22, color: [[1, "#EDEBE9"]] } },
        pointer: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        detail: {
          valueAnimation: true,
          offsetCenter: [0, "-10%"],
          fontSize: 28,
          fontWeight: 700,
          color: "#1B1A19",
          formatter: (v: number) => fmtCompact(v),
        },
        data: [{ value }],
      },
    ],
  };
  return <ReactECharts option={option} style={{ height: 245, width: "100%" }} notMerge />;
}
