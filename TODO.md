# TODO — World Atlas (Priority Order)

## Phase 1 — Foundation & Dashboard Shell (Completed)
- [x] Docs, metadata, fonts (`Plus Jakarta Sans`, `Noto Sans Bengali`, `JetBrains Mono`), Tailwind v4 light/dark mode, layout shell, persistent settings.

## Phase 2 — Interactive World Map (Completed)
- [x] Install `leaflet`, `react-leaflet`, `topojson-client`, `world-atlas`, `@types/leaflet`, `@types/topojson-client`.
- [x] Render real Natural Earth 110m vector boundaries offline with hover/click highlighting, continent highlighting, scale bar, live coordinates, reset, and optional online OSM tile fallback.

## Phase 3 — Countries Explorer (Completed)
- [x] Verified `src/data/countries.json` from `world-countries` (193 UN members + 2 observers = 195 sovereign states + mapped territories/disputed regions).
- [x] Searchable, filterable table and detailed bilingual inspector profile with clickable neighbors.

## Phase 4 — Continents & Oceans Explorer (Completed)
- [x] Verified `continents.json` (7) and `oceans.json` (5) with Recharts area & depth comparison charts.

## Phase 5 — Physical Geographical Features (Completed)
- [x] Verified `features.json` covering Mountains, Rivers, Deserts, Lakes, Seas, Gulfs, Straits, and Canals with interactive map markers & polylines.

## Phase 6 — Educational Geography Topics (Completed)
- [x] Verified `geography-topics.json` covering all 20 requested geography topics with map-overlay jump links.

## Phase 7 — Bilingual System (Completed)
- [x] Complete EN/BN UI translations and 173 verified Bengali country names with honest English fallback indicators.

## Phase 8 — Personal Notes & Favorites (Completed)
- [x] IndexedDB (Dexie.js) CRUD notes with tags, search, favorite star, JSON export/import, and cross-entity bookmarks.

## Phase 9 — Offline Support & PWA (Completed)
- [x] `vite-plugin-pwa` manifest, Workbox precaching, SVG & PNG icons (180/192/512/maskable), online/offline banner, and in-app install button.

## Phase 10 — Testing & QA (Completed)
- [x] Production build and `tsc --noEmit` verified with zero errors; obsolete Phase 1 stub files removed.

## Phase 11 — Optional Future Enhancements
- [ ] Optional higher-resolution Natural Earth 50m/10m regional GeoJSON overlays.
- [ ] Optional verified population & climate dataset enrichment.
- [ ] Optional Electron Windows EXE packaging configuration.
