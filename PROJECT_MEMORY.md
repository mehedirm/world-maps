# PROJECT_MEMORY — World Atlas

## Vision
**World Atlas** is a professional, interactive world geography and knowledge explorer web application supporting both **English** and **Bengali (বাংলা)**. It is designed to run locally with zero paid API requirements, providing accurate geographical exploration of sovereign countries, continents, oceans, physical features, reference parallels/meridians, educational world geography topics, personal notes, and favorites.

## Environment & Runtime
- Primary target: Local desktop browser (Windows 10/11, VS Code, Node.js) and AI Studio web preview.
- Runtime port: `3000` (AI Studio default via `vite --port=3000 --host=0.0.0.0`). For local standalone usage, Vite runs via `npm run dev` on `http://localhost:3000`.
- Build & Typecheck: `npm run build` (`vite build`) and `npm run lint` (`tsc --noEmit`).
- No paid APIs or API keys required for core geography features.

## Technology Stack
- **Frontend**: React 19, Vite 8, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons (`lucide-react`).
- **Typography**: `Plus Jakarta Sans` (display & UI), `Noto Sans Bengali` (Bengali Unicode rendering), `JetBrains Mono` (coordinates, scales, tabular numbers).
- **Mapping (Phase 2+)**: Leaflet.js, React Leaflet, GeoJSON, Natural Earth boundary datasets.
- **Local Database (Phase 8+)**: IndexedDB via Dexie.js + structured local JSON datasets.
- **Charts (Phase 3+)**: Recharts (for country/continent demographic & area comparisons).
- **Persistence**: `localStorage` for user preferences (theme, language, zoom, layer visibility) and IndexedDB for personal notes and bookmarks.

## Non-Negotiable Design & Engineering Rules
1. **Data Accuracy**: Never invent country boundaries, coordinates, statistics, or unreliable Bengali translations. Label English fallbacks clearly when verified Bengali translations are unavailable.
2. **Real Geometry**: Never draw approximate or fictional country borders. Phase 1 uses only mathematically exact equirectangular graticule lines (Equator `0°`, Prime Meridian `0°`, Tropics `±23.436°`, Polar Circles `±66.564°`). Real country polygons arrive in Phase 2 via Natural Earth GeoJSON.
3. **No Dummy Placeholders**: Every visible control, filter, language switcher, theme toggle, fullscreen toggle, zoom/pan handler, layer toggle, and Settings option must be genuinely functional.
4. **Incremental Phases**: Complete and verify one phase at a time; never delete previously completed features.
5. **Visual System (Cartographic GIS Workstation)**:
   - Dual-theme Light / Dark mode using Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *));`.
   - Zero-pill metadata discipline (unboxed text with `·` separators).
   - No decorative pulsing dots, no thick left accent borders, no code-comment headers (`//`).
   - Single-elevation surfaces with crisp hairline borders.
   - 60-30-10 color balance with restrained ocean-cerulean accent (`#0B63A6` light / `#38BDF8` dark).
   - Complete Bengali Unicode rendering via `Noto Sans Bengali`.
6. **Offline-First Direction**: Core datasets, preferences, notes, and favorites reside locally. Online map tiles (when added in Phase 2) must gracefully fall back to offline GeoJSON rendering with a clear status notice.

## Planned Data Architecture (`src/data/`)
- `countries.json` — ~195 widely recognized sovereign states with recognition notes.
- `continents.json` — 7 continents.
- `oceans.json` — 5 oceans.
- `cities.json` — Major capitals and world cities.
- `mountains.json`, `rivers.json`, `lakes.json`, `deserts.json`, `seas.json`, `straits.json`, `canals.json`.
- `geography-topics.json` — Educational geography reference topics.
- Separate GeoJSON boundary datasets under `public/data/` for lazy loading.

## Verified Data Source Policy
- Natural Earth (vector boundaries, physical features)
- REST Countries / GeoNames (country reference metadata, coordinates)
- OpenStreetMap (tile/reference attribution where online)
- UNESCO (World Heritage reference where applicable)
- Official scientific/geographical institutions (e.g., IHO, UN, NOAA)

## Development Phases
1. **Phase 1**: Project initialization, docs, folder structure, dashboard layout, navigation, theme & bilingual foundation, accurate graticule viewport, Settings persistence. *(Active)*
2. **Phase 2**: Interactive Leaflet world map, Natural Earth GeoJSON integration, zoom/pan, country selection, boundary highlighting.
3. **Phase 3**: Sovereign country database, search, country detail panels, capitals & major cities.
4. **Phase 4**: Continents Explorer & Oceans Explorer.
5. **Phase 5**: Physical features (mountains, rivers, lakes, deserts, seas, gulfs, straits, canals).
6. **Phase 6**: Educational world geography topics & map overlays.
7. **Phase 7**: Comprehensive English–Bengali localization across all datasets.
8. **Phase 8**: Personal notes (IndexedDB/Dexie.js), tags, JSON import/export, bookmarks & favorites.
9. **Phase 9**: Offline caching, service worker, PWA manifest, local database optimization.
10. **Phase 10**: Full testing, bug fixes, performance tuning, documentation audit.
11. **Phase 11**: Final polish and optional Electron Windows EXE packaging guide.

## Resume Protocol
When resuming with `CONTINUE`:
1. Read `PROJECT_MEMORY.md`, `DEVELOPMENT_STATUS.md`, and `TODO.md`.
2. Inspect actual project source files to verify code state against docs.
3. Continue directly from the exact next unfinished task without restarting or duplicating completed work.
