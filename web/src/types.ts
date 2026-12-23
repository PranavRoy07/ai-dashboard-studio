export type ChartType =
  | "kpi"
  | "bar"
  | "grouped_bar"
  | "stacked_bar"
  | "horizontal_bar"
  | "stacked_horizontal_bar"
  | "line"
  | "area"
  | "combo"
  | "donut"
  | "pie"
  | "treemap"
  | "funnel"
  | "gauge"
  | "scatter"
  | "heatmap"
  | "table";

export type ColumnProfile = {
  name: string;
  dtype: string;
  null_pct: number;
  sample: string[];
};

export type TableProfile = {
  table: string;
  rows: number;
  columns: ColumnProfile[];
  sample_rows: Record<string, string | number | null>[];
  preview_rows?: Record<string, string | number | null>[];
};

export type LinkSuggestionItem = {
  a: string;
  b: string;
  column: string;
  overlap: number;
};

export type UploadResponse = {
  session_id: string;
  tables: TableProfile[];
  links: LinkSuggestionItem[];
  warnings?: string[];
};

export type Question = {
  id: string;
  title: string;
  description: string;
};

export type Tile = {
  question_id: string;
  title: string;
  chart: ChartType;
  x?: string | null;
  y: string[];
  rows: Record<string, string | number | null>[];
  sql: string;
  assumptions: string;
  insight?: string | null;
  error?: string | null;
};

export type DashboardResponse = {
  session_id: string;
  provider: string;
  cached: boolean;
  notice?: string | null;
  tiles: Tile[];
};
