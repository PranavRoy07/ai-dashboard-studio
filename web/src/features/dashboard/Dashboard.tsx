import { useRef, useState } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import {
  PALETTE_THEMES,
  type PaletteThemeId,
} from "../../components/charts/PowerBiCharts";
import { TileCard } from "../../components/TileCard";
import { exportPdf, exportPng } from "../../export";
import type { DashboardResponse, Tile } from "../../types";
import { SqlDrawer } from "./SqlDrawer";

const ResponsiveGridLayout = WidthProvider(Responsive);

export function Dashboard({
  data,
  loading,
  onEditQuestions,
  onBackToUpload,
  onStartNew,
}: {
  data: DashboardResponse | null;
  loading: boolean;
  onEditQuestions: () => void;
  onBackToUpload: () => void;
  onStartNew: () => void;
}) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [sqlTile, setSqlTile] = useState<Tile | null>(null);
  const [exporting, setExporting] = useState<"png" | "pdf" | null>(null);
  const [theme, setTheme] = useState<PaletteThemeId>("powerbi");

  if (loading) {
    return (
      <section className="card view-enter">
        <span className="eyebrow">Running DuckDB SQL & ECharts</span>
        <h2>Generating your Power BI dashboard...</h2>
        <div className="q-grid">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton" />
          ))}
        </div>
      </section>
    );
  }

  if (!data) return null;

  const kpiTiles = data.tiles.filter((t) => t.chart === "kpi" && !t.error);
  const chartTiles = data.tiles.filter((t) => !(t.chart === "kpi" && !t.error));

  const lgLayout = chartTiles.map((t, i) => ({
    i: t.question_id,
    x: (i % 2) * 6,
    y: Math.floor(i / 2) * 4,
    w: 6,
    h: 4,
    minW: 4,
    minH: 3,
  }));

  const smLayout = chartTiles.map((t, i) => ({
    i: t.question_id,
    x: 0,
    y: i * 4,
    w: 1,
    h: 4,
  }));

  const handleExport = async (kind: "png" | "pdf") => {
    if (!boardRef.current) return;
    setExporting(kind);
    try {
      if (kind === "png") await exportPng(boardRef.current);
      else await exportPdf(boardRef.current);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="view-enter">
      <div className="dash-toolbar">
        <div className="btn-row">
          <h2 className="dash-title">
            Executive <em className="editorial-accent">Dashboard</em>
          </h2>
          <span className="badge">
            {data.tiles.length} {data.tiles.length === 1 ? "VISUAL" : "VISUALS"}
          </span>
          <span className="badge">AI: {data.provider}</span>
          {data.cached && <span className="badge badge-accent">CACHED</span>}
        </div>
        <div className="btn-row">
          <label className="theme-picker">
            <span>Palette</span>
            <select
              aria-label="Dashboard color theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value as PaletteThemeId)}
            >
              {(Object.keys(PALETTE_THEMES) as PaletteThemeId[]).map((id) => (
                <option key={id} value={id}>
                  {PALETTE_THEMES[id].label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="btn" onClick={onEditQuestions}>
            ← Edit questions
          </button>
          <button type="button" className="btn" onClick={onBackToUpload}>
            Add files
          </button>
          <button type="button" className="btn btn-reset" onClick={onStartNew}>
            ↺ Start New
          </button>
          <button
            type="button"
            className="btn"
            disabled={exporting !== null}
            onClick={() => handleExport("png")}
          >
            {exporting === "png" ? "Exporting..." : "PNG"}
          </button>
          <button
            type="button"
            className="btn primary btn-glow"
            disabled={exporting !== null}
            onClick={() => handleExport("pdf")}
          >
            {exporting === "pdf" ? "Exporting..." : "Export PDF"}
          </button>
        </div>
      </div>

      {data.notice && (
        <div className="banner warn" style={{ marginBottom: 16 }}>
          {data.notice}
        </div>
      )}

      <div ref={boardRef} className="board-canvas">
        {kpiTiles.length > 0 && (
          <div className="kpi-row">
            {kpiTiles.map((t, idx) => (
              <TileCard
                key={t.question_id}
                tile={t}
                theme={theme}
                index={idx}
                onShowSql={setSqlTile}
                onEditQuestion={onEditQuestions}
              />
            ))}
          </div>
        )}

        {chartTiles.length > 0 && (
          <ResponsiveGridLayout
            className="layout"
            layouts={{ lg: lgLayout, md: lgLayout, sm: smLayout, xs: smLayout }}
            breakpoints={{ lg: 960, md: 768, sm: 480, xs: 0 }}
            cols={{ lg: 12, md: 12, sm: 1, xs: 1 }}
            rowHeight={106}
            margin={[16, 16]}
            draggableHandle=".tile-top"
          >
            {chartTiles.map((t, idx) => (
              <div key={t.question_id}>
                <TileCard
                  tile={t}
                  theme={theme}
                  index={idx + kpiTiles.length}
                  onShowSql={setSqlTile}
                  onEditQuestion={onEditQuestions}
                />
              </div>
            ))}
          </ResponsiveGridLayout>
        )}
      </div>

      <SqlDrawer tile={sqlTile} onClose={() => setSqlTile(null)} />
    </div>
  );
}
