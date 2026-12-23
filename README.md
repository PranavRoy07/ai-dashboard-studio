<div align="center">

<!-- Animated Wave Hero Banner -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:12239E,35:118DFF,70:6B007B,100:E66C37&height=230&section=header&text=AI%20Dashboard%20Studio&fontSize=50&fontColor=ffffff&fontAlignY=38&desc=Upload%20Reports%20%E2%80%A2%20Ask%20Up%20to%206%20Questions%20%E2%80%A2%20Power%20BI-Style%20Visuals%20in%20One%20Click&descAlignY=60&descSize=15&animation=fadeIn" width="100%" alt="AI Dashboard Studio Animated Banner" />

<!-- Animated Multi-Font Typing Tagline -->
<img src="https://readme-typing-svg.demolab.com?font=Space+Grotesk&weight=700&size=21&duration=2800&pause=850&color=118DFF&center=true&vCenter=true&width=760&lines=Combine+Multi-Sheet+CSV+%26+Excel+Reports+Automatically;Generate+Up+to+6+Interactive+Power+BI+Visuals+in+One+Click;Switch+Live+Between+17+Chart+Types+%26+4+Color+Themes;100%25+Verifiable+DuckDB+SQL+%E2%80%A2+Zero+Math+Hallucinations" alt="Animated Feature Tagline" />

<p>
  <a href="https://ai-dashboard-studio-roan.vercel.app"><strong>Launch Live App (Vercel)</strong></a> &nbsp;·&nbsp;
  <a href="https://ai-dashboard-studio.onrender.com/health"><strong>Backend API Health (Render)</strong></a> &nbsp;·&nbsp;
  <a href="https://ai-dashboard-studio.onrender.com/docs"><strong>Interactive API Docs (Swagger)</strong></a>
</p>


<p>
  <strong>React 18</strong> · <strong>TypeScript</strong> · <strong>Vite</strong> · <strong>FastAPI</strong> · <strong>DuckDB</strong> · <strong>Apache ECharts</strong> · <strong>Gemini Flash</strong> · <strong>OpenRouter Fallback</strong>
</p>

<p>
  <code>17 Power BI Visuals</code> · <code>6 Visuals / Run</code> · <code>4 Live Themes</code> · <code>SELECT-Only SQL Guard</code> · <code>PNG &amp; PDF Export</code>
</p>

*Turn messy multi-sheet CSV & Excel files into an interactive, executive-grade analytics dashboard — powered by a schema-only LLM planning layer, a `SELECT`-only SQL guard, 17 Power BI visuals, 4 live color themes, and in-memory DuckDB execution.*

</div>

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:118DFF,50:6B007B,100:E66C37&height=3" width="100%" alt="Gradient Divider" />

## Executive Dashboard Preview

<div align="center">
  <img src="docs/step3-executive-dashboard-header.jpg" width="96%" alt="AI Dashboard Studio — Executive Dashboard Header" />
</div>

## Why This Project Stands Out

Most "chat with your CSV" demos feed raw rows into an LLM and let it hallucinate numbers. **AI Dashboard Studio** enforces one strict architectural rule:

> ### *"The model plans. Your code calculates and draws."*

| Pillar | How It Works |
| :--- | :--- |
| **Privacy-First Schema Profiling** | Only table names, column types, null percentages, and 5 sample rows go to the LLM — full workbooks remain private on your backend. |
| **Zero-Hallucination Math** | Every metric is computed by **DuckDB SQL** inside a fresh per-request in-memory database, with automatic error-feedback retries (up to 2x) and a **Show SQL** drawer on every tile. |
| **Multi-Report Joins + 6 Visuals** | Combine multiple CSV/Excel files automatically (e.g., 4 linked cinema tables or Superstore Orders + People sheets) and generate up to **6 interactive visuals** in one AI planning call. |
| **17 Power BI Visuals + Live Switchers** | Every tile includes a live **Visual Switcher** dropdown, column-header & row-aware multi-color palettes, **4 live color themes**, **PNG / PDF export**, and **`↺ Start New`** session reset. |

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:00B294,50:118DFF,100:12239E&height=3" width="100%" alt="Gradient Divider" />

## 3-Step Interactive Workflow

### Step 1 · Upload & Profile Reports
Drag and drop multiple `.csv` or `.xlsx` files (or click **Try sample data**). Automatic messy-Excel header detection, date parsing, 20-row tabbed preview, and cross-file join link suggestions.

<div align="center">
  <img src="docs/step1-upload-screen.png" width="94%" alt="Step 1 — Upload and Profile Screen" />
</div>

### Step 2 · Ask Up to 6 Plain-English Questions
Write up to 6 natural-language questions across all uploaded tables, or click one of the **Quick visual ideas** chips. All 6 questions are planned in one structured JSON call.

<div align="center">
  <img src="docs/step2-ask-questions.png" width="94%" alt="Step 2 — Ask Up to 6 Questions Screen" />
</div>

### Step 3 · Interactive Dashboard, Live Themes & Export
Rearrange tiles on a responsive drag-and-drop grid, switch any chart's visual type or the entire dashboard's color theme live, inspect exact DuckDB SQL, export to **PNG / PDF**, or click **`↺ Start New`** to begin a fresh analysis.

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:E66C37,50:E044A7,100:6B007B&height=3" width="100%" alt="Gradient Divider" />

## 4 Live Color Themes Across 4 Real-World Domains

Every dashboard below was generated live by **AI Dashboard Studio** using real multi-file datasets — demonstrating how **column-header & row-aware coloring** adapts across all 4 built-in themes:

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>1. Power BI Executive</h3>
      <p><b>Omnichannel Retail & Brand Catalog</b> — Scatter, Stacked Column, Clustered Column, Donut, Line &amp; Column Combo, and Treemap.</p>
      <img src="docs/theme-powerbi-executive-retail.jpg" width="100%" alt="Power BI Executive Theme — Omnichannel Retail Dashboard" />
    </td>
    <td width="50%" valign="top">
      <h3>2. Ocean Analytics</h3>
      <p><b>Superstore Multi-Sheet Join (Orders + People)</b> — Combo Trends, Scatter, Sub-Category Stack, Region Managers, Donut, and State Treemap.</p>
      <img src="docs/theme-ocean-analytics-superstore.jpg" width="100%" alt="Ocean Analytics Theme — Superstore Territory Dashboard" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>3. Vibrant Studio</h3>
      <p><b>Multi-Channel Product Revenue</b> — Stacked Channel Mix, Units vs Revenue Clustered Columns, Donut, Area Growth, Scatter, and Product × Region Treemap.</p>
      <img src="docs/theme-vibrant-studio-revenue.jpg" width="100%" alt="Vibrant Studio Theme — Multi-Channel Revenue Dashboard" />
    </td>
    <td width="50%" valign="top">
      <h3>4. Executive Sunset</h3>
      <p><b>Indian Cinema Box Office (4-Table Join)</b> — Budget vs Collection Scatter, Industry Timeline, Hits vs Flops, Top 10 Stars, Verdict Donut, and Directors Treemap.</p>
      <img src="docs/theme-executive-sunset-cinema.jpg" width="100%" alt="Executive Sunset Theme — Indian Cinema Box Office Dashboard" />
    </td>
  </tr>
</table>

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:12239E,50:118DFF,100:00B294&height=3" width="100%" alt="Gradient Divider" />

## System Architecture

```mermaid
flowchart LR
    A["1. Upload CSV/Excel\n(React + Dropzone)"] --> B["2. Clean & Profile\n(FastAPI + pandas)"]
    B --> C["3. Ask 1-6 Questions\n(React + Zustand)"]
    C --> D["4. Plan JSON + SQL\n(Gemini Flash -> OpenRouter)"]
    D --> E["5. Validate & Execute\n(Pydantic + SQL Guard + DuckDB)"]
    E -->|SQL Error? Retry max 2x| D
    E --> F["6. Render, Theme & Export\n(ECharts + Grid + PNG/PDF)"]

    style A fill:#E6F3FF,stroke:#118DFF,color:#252423
    style B fill:#F3F2F1,stroke:#12239E,color:#252423
    style C fill:#E6F3FF,stroke:#118DFF,color:#252423
    style D fill:#FFF4CE,stroke:#E66C37,color:#252423
    style E fill:#E6F7F5,stroke:#0B7A75,color:#252423
    style F fill:#E6F3FF,stroke:#118DFF,color:#252423
```

## 17 Power BI-Style Visuals + Live Switcher

| Category | Supported Visuals |
| :--- | :--- |
| **Column & Bar** | Column (`bar`), Clustered Column (`grouped_bar`), Stacked Column (`stacked_bar`), Clustered Bar (`horizontal_bar`), Stacked Bar (`stacked_horizontal_bar`) |
| **Trends & Combo** | Line (`line`), Area (`area`), Line & Clustered Column Dual-Axis Combo (`combo`) |
| **Part-to-Whole & Flow** | Donut (`donut`), Pie (`pie`), Treemap (`treemap`), Funnel (`funnel`) |
| **Metrics & Distribution** | KPI Card (`kpi`), Gauge Dial (`gauge`), Scatter Plot (`scatter`), Matrix / Heatmap (`heatmap`), Data Table (`table`) |

## Quick Start (Run Locally in 2 Minutes)

### 1. Start the FastAPI Backend
```powershell
cd api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

Open `api/.env` and paste your free key from [Google AI Studio](https://aistudio.google.com/apikey):
```env
LLM_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-key
GEMINI_MODEL=gemini-3.5-flash-lite
OPENROUTER_API_KEY=optional-openrouter-fallback-key
OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct:free
DEMO_MODE=false
```

### 2. Start the React Frontend
```powershell
cd web
npm install
npm run dev
```

Open **http://localhost:5173** and click **Try sample data** to generate a full 6-visual dashboard immediately.

## Evaluation & Reliability

The repository ships with a 40-question evaluation benchmark (`eval/cases.json`: 30 dev + 10 held-out hidden cases across single-table, multi-table join, filtered, and derived-metric queries).

```powershell
# Run backend unit & API tests
cd api
$env:PYTHONPATH="."; pytest

# Run accuracy evaluation on the held-out hidden set
cd ..
python eval/run_eval.py --split hidden
```

| Metric | Status | Notes |
| :--- | :--- | :--- |
| **Backend Unit & API Suite** | `12 / 12 passing` | SQL guard, cleaner/profiler, `/health`, `/sample`, `/upload` |
| **Frontend Production Build** | `tsc --noEmit && vite build` passing | Zero TypeScript errors |
| **Held-Out Hidden Eval (`n = 10`)** | Run `eval/run_eval.py --split hidden` | Exact DuckDB row-set & chart-type accuracy |

<details>
<summary><b>Security Guardrails & Free-Tier Resilience</b></summary>

- **SQL Guard (`api/app/guard.py`):** Strips SQL comments, enforces a single `SELECT` or `WITH` statement, and blocks DDL/DML (`DROP`, `DELETE`, `INSERT`, `UPDATE`, `ALTER`) as well as DuckDB filesystem functions (`read_csv`, `read_parquet`, `read_json`, `glob`, `ATTACH`, `COPY`).
- **Session Isolation (`api/app/state.py`):** Uploaded tables are isolated by `X-Session-Id` with a 20 MB per-file cap and clean `DELETE /sessions/{id}` reset support.
- **Rate-Limit Protection (`queue.py`, `cache.py`, `router.py`):** Serializes LLM calls via `asyncio.Semaphore(1)`, caches repeated file+question combinations via SHA-256 hashing, and automatically falls back from Gemini to OpenRouter on `429` / `503` responses.
- **Number-Verified Insights (`planner.py`):** One-line AI insights are verified against actual DuckDB result numbers and dropped if ungrounded figures appear.

</details>

<details>
<summary><b>Repository Structure</b></summary>

```text
ai-dashboard/
├── api/                         FastAPI backend
│   ├── app/
│   │   ├── main.py              Routes: /health, /upload, /sample, /dashboard, /sessions/{id}
│   │   ├── profile.py           Cleaning, header detection, schema summary, link suggestions
│   │   ├── plan.py              Pydantic contracts for 17 chart types (up to 6 questions)
│   │   ├── planner.py           Prompt builder, JSON parser, insight verifier, demo fallback
│   │   ├── guard.py             SELECT/WITH-only SQL security guard
│   │   ├── runner.py            Fresh in-memory DuckDB executor + error-feedback retries
│   │   ├── cache.py & queue.py  SHA-256 response cache & async rate-limit queue
│   │   └── llm/                 LLMClient protocol, GeminiClient, OpenRouterClient, router
│   └── tests/                   pytest suite (guard, profile, API)
├── web/                         React + Vite + TypeScript frontend
│   └── src/
│       ├── features/upload/     UploadZone, FileList, SchemaPreview, LinkSuggestion
│       ├── features/questions/  Zustand store (6 questions), QuestionCard, AskView
│       ├── features/dashboard/  Responsive draggable Grid, Live Themes, SqlDrawer, PNG/PDF export
│       └── components/charts/   17 Power BI ECharts visuals + TileCard live visual switcher
├── docs/                        Workflow & 4-theme multi-domain dashboard screenshots
├── sample_data/                 Linked sales.csv (600), customers.csv (150), products.csv (30)
├── eval/                        40-case benchmark (cases.json) + run_eval.py
└── .github/workflows/ci.yml     GitHub Actions CI (pytest + TypeScript/Vite build)
```

</details>

<details>
<summary><b>Deploying to Render + Vercel & Known Limitations</b></summary>

- **Backend (Render):** Point to `api/`, build with `pip install -r requirements.txt`, start with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, and set `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, and `CORS_ORIGINS=https://your-app.vercel.app`.
- **Frontend (Vercel):** Set Root Directory to `web` and add environment variable `VITE_API_URL=https://your-api.onrender.com`.
- **Known limitations:** In-memory session storage resets on backend restart; free-tier LLMs enforce RPM/RPD caps; avoid uploading confidential data on free LLM tiers (use a paid non-training tier or local model for private reports).

</details>

<div align="center">

<!-- Animated Wave Footer -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:E66C37,35:6B007B,70:118DFF,100:12239E&height=115&section=footer&text=Built%20with%20React%20%E2%80%A2%20FastAPI%20%E2%80%A2%20DuckDB%20%E2%80%A2%20ECharts%20%E2%80%A2%20Gemini&fontSize=15&fontColor=ffffff&fontAlignY=72" width="100%" alt="Animated Footer Banner" />

</div>