# 📊 UNGRD Colombia 2025 & Multi-Dataset — SOTA 3D Analytics Nexus

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.165-black?logo=three.js)](https://threejs.org/)
[![React Three Fiber](https://img.shields.io/badge/R3F-8.16-white?logo=react)](https://docs.pmnd.rs/react-three-fiber/)
[![Python](https://img.shields.io/badge/Python_ETL-Pandas_%7C_PowerBI-3776AB?logo=python&logoColor=white)](https://python.org/)
[![Live Demo](https://img.shields.io/badge/▶_Live_3D_Nexus-0xraphael.com-FF6B35)](https://0xraphael.com/college/data-eng-ungrd)

🌐 *Español: Lee la documentación en español en [README.es.md](README.es.md).*

🚀 **Live 3D WebGL Analytics Nexus:** [https://0xraphael.com/college/data-eng-ungrd](https://0xraphael.com/college/data-eng-ungrd)

---

## 📊 3D Spatial Analytics Environments

| UNGRD Colombia 2025 Emergency & Seismic 3D Globe | Netflix 3D Content Landscape | Colombia FMCG Beverage Voxel Topography |
| :---: | :---: | :---: |
| ![UNGRD Dashboard](docs/images/ungrd_dashboard.webp) | ![Netflix 3D](docs/images/netflix_3d_dashboard.webp) | ![Bebidas Colombia](docs/images/bebidas_colombia_dashboard.webp) |

---

## 🔬 Architecture & Multi-Dataset Pipeline

An interactive **3D WebGL data engineering & spatial analytics suite** built with **React 18**, **Three.js / React Three Fiber**, **Recharts**, **MapTiler / MapLibre 3D Globe**, and a **5-stage Python ETL & Power BI pipeline**. It unifies **5 synchronized 3D & 2D analytical views** running at locked **60 FPS**:

1. **🚨 `5. Emergencias UNGRD` (Colombia 2025 National Disaster Monitoring):**
   - 3D Colombia emergency spatialization across all 32 departments, interactive 3D seismic/event globe (`Globe3DWidget.jsx` with automatic keyless Esri/Carto/OSM fallback), departmental relief & financial support breakdown (`EmergenciasDeptoApoyo.jsx`), KPI filters, and occurrence tables extracted from the official **2025 UNGRD Annual Emergency Report**.
2. **🎬 `1. Netflix 3D` (8,793 Titles):**
   - Floating metallic/glass 3D Netflix monolith, 2005–2021 catalog velocity 3D bar grid, 3D extruded format donut (70% Movies / 30% TV Shows), and emissive genre horizons.
3. **🏙️ `2. Comercio Minorista` (541,909 Online Retail Transactions):**
   - 3D revenue skyscrapers, Q4 November/December holiday surge trajectory, and international market pillars after cancellation/anomaly cleaning.
4. **🏔️ `3. Bebidas Colombia` (5 Geographic Macro-Regions):**
   - Rotating 3D beverage cylinders (*Coca-Cola, Pepsi, Manzana Postobón, Saviloe*) and regional voxel topography across *Andina, Caribe, Pacífica, Orinoquía, and Amazonía*.
5. **🌌 `4. Nexo y Correlaciones` (Cross-Industry Synthesis):**
   - 3D constellation mesh with glowing Bezier correlation beams solving cross-dataset Pearson correlation ($r = 0.72$).

---

## 🗂 Repository Structure

```text
├── docs/images/                     # WebP captures of UNGRD, Netflix 3D & Bebidas dashboards
├── public/                          # Static textures & emblems
├── python_etl_emergencias_ungrd/    # 5-stage Python ETL, cleaning, matplotlib, ML & Power BI scripts
│   ├── 01_extraccion_raw/
│   ├── 02_limpieza/
│   ├── 03_matplotlib/
│   ├── 04_predictivo/
│   ├── 05_insercion_powerbi/
│   └── generar_json_dashboard.py
├── powerbi_models/                  # Editable Power BI (.pbip / .pbix) semantic models & reports
├── scripts/                         # Pre-aggregation Python scripts for 540k+ row datasets
├── src/
│   ├── components/                  # R3F 3D scenes, Recharts HUDs, 3D Globe & Emergencias UNGRD suite
│   ├── data/                        # Pre-aggregated JSON summaries for 60 FPS browser rendering
│   └── App.jsx                      # 5-environment glassmorphic navigation shell
├── .env.example                     # Optional VITE_MAPTILER_API_KEY (keyless fallback built-in)
├── package.json
└── vite.config.js
```

---

## 🚀 Quick Start

```bash
git clone https://github.com/0xrphl/UNGRD-Colombia-2025-Multi-Dataset-SOTA-3D-Analytics-three-js-dashboard.git
cd UNGRD-Colombia-2025-Multi-Dataset-SOTA-3D-Analytics-three-js-dashboard
npm install
npm run dev
```

*(Optional)* Copy `.env.example` to `.env` and add `VITE_MAPTILER_API_KEY` for MapTiler vector tiles — if omitted, the 3D Globe automatically uses free Esri World Imagery, Carto Dark, and OpenStreetMap tiles with zero configuration.

---

## 👤 Author

**Raphael Rueda (`0xraphael`)** — [0xraphael.com](https://0xraphael.com) · [GitHub `@0xrphl`](https://github.com/0xrphl)
