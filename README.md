<div align="center">

# 🔭 VectorWatch

### Production-Grade AI Observability Platform

*A full-featured LLM monitoring and observability dashboard — inspired by Langfuse, built with zero dependencies.*

[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](https://opensource.org/licenses/MIT)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)

</div>

---

## ✨ Overview

**VectorWatch** is a beautiful, production-inspired AI observability platform that gives you complete visibility into your LLM applications. Track traces, monitor costs, manage prompts, run evaluations, and set up automated monitors — all from a single, stunning dashboard.

Built as a pure HTML/CSS/JS single-page application with no external framework dependencies, featuring a custom canvas-based charting engine, hash-based routing, and a Langfuse-inspired design system with full light/dark theme support.

---

## 🖥️ Pages & Features

| Page | Description |
|------|-------------|
| **📊 Dashboard** | Real-time KPI cards, trace trends, model distribution donut, latency percentiles, cost accumulation, activity heatmap |
| **🔍 Traces** | Filterable trace list with waterfall span timeline, nested span details, token counts, cost breakdown |
| **💬 Sessions** | Group related traces into sessions, view session-level metrics and conversation flows |
| **✏️ Prompts** | Version-controlled prompt management, diff viewer, deployment tracking, variable extraction |
| **🏆 Evaluations** | Score LLM outputs across multiple criteria, score distribution charts, evaluator leaderboards |
| **🗄️ Datasets** | Manage test datasets, track dataset items, link evaluations to dataset runs |
| **📈 Analytics** | Deep-dive charts — latency trends, token distribution, error frequency, per-model cost comparison, user leaderboard |
| **🔔 Monitors** | Alerting rules with thresholds, live status indicators, incident history timeline, notification channels |
| **⚙️ Settings** | Project configuration, API key management, team members, notification preferences |

---

## 🎨 Design System

- **Theme**: Light (default) + Dark mode with one-click toggle — all charts re-render on switch
- **Typography**: [Inter](https://fonts.google.com/specimen/Inter) for UI, [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) for code/metrics
- **Style**: Glassmorphism panels, orange-primary brand gradient (`#f97316 → #ea580c`)
- **Animations**: Slide-up page transitions, shimmer skeletons, pulsing status indicators
- **Charts**: Custom Canvas engine — Line/Area, Bar, Donut, Heatmap, Sparkline

---

## 🗂️ Project Structure

```
VectorWatch/
├── index.html              # App shell — sidebar, topbar, modal mount
├── css/
│   ├── design-system.css   # CSS variables, tokens, animations (light + dark)
│   ├── layout.css          # Sidebar, topbar, page frame, inline search
│   ├── components.css      # Buttons, badges, tables, modals, forms, toasts
│   └── pages.css           # Dashboard grid, trace split-pane, monitor cards
└── js/
    ├── data.js             # Mock data engine — 200+ traces, prompts, monitors
    ├── charts.js           # Canvas chart engine (Line, Bar, Donut, Heatmap, Sparkline)
    ├── components.js       # Reusable UI: MetricCard, DataTable, Toast, Waterfall
    ├── app.js              # Router, theme toggle, inline search, notification bell
    └── pages/
        ├── dashboard.js
        ├── traces.js
        ├── sessions.js
        ├── prompts.js
        ├── evaluations.js
        ├── datasets.js
        ├── analytics.js
        ├── monitors.js
        └── settings.js
```

---

## 🚀 Getting Started

No build step required. Just open the file:

```bash
# Clone the repo
git clone https://github.com/HellzAngel/VectorWatch.git
cd VectorWatch

# Open directly in browser
open index.html         # macOS
start index.html        # Windows
xdg-open index.html     # Linux
```

Or serve it locally for a better experience:

```bash
# Using Python
python -m http.server 8080

# Using Node.js
npx serve .

# Then visit
http://localhost:8080
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘K` / `Ctrl+K` | Focus the search bar |
| `Escape` | Close dropdowns / modals |

---

## 📊 Chart Engine

VectorWatch ships a zero-dependency Canvas charting library (`js/charts.js`) with:

- **`VectorWatchCharts.Line(canvas, datasets, labels, options)`** — smooth Bezier area chart, multi-series
- **`VectorWatchCharts.Bar(canvas, categories, values, options)`** — gradient bars with rounded tops
- **`VectorWatchCharts.Donut(canvas, categories, options)`** — donut with center label
- **`VectorWatchCharts.Heatmap(canvas, matrix)`** — 7×24 activity heatmap
- **`VectorWatchCharts.Sparkline(canvas, dataPoints, color)`** — inline mini area chart

All charts are theme-aware and automatically repaint when switching between light and dark mode.

---

## 🔌 Mock Data Engine

The `js/data.js` module generates realistic mock data on load:

- **200+ LLM traces** across 6 models (GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro, Llama 3, etc.)
- Each trace has nested **spans** (LLM, tool, embedding, chain types)
- **Token counts**, **cost calculations**, latency distributions, error rates
- **10 versioned prompts** with deployment history
- **50 evaluations** with quality scores
- **12 monitors** with live status (healthy / warning / critical)

---

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or pull requests.

```bash
git checkout -b feature/my-feature
git commit -m "feat: add my feature"
git push origin feature/my-feature
```

---

## 📄 License

MIT © [HellzAngel](https://github.com/HellzAngel)

---

<div align="center">
  <sub>Built with ❤️ and zero npm installs</sub>
</div>
