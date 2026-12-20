# CHANGELOG — World Atlas

## [1.1.0] — 2026-12-20
### Added
- **Colorful Political Map Styling**: Replaced flat country fills with a curated 12-shade printed-atlas political palette (separate light and dark theme palettes) and oceanic background tinting.
- **Verified World Capitals & Major Cities Dataset** (`src/data/cities.json`): 130+ verified bilingual city coordinates (including Dhaka, Chattogram, Rajshahi, Khulna, Sylhet, Barishal, Rangpur, Mymensingh, Cox's Bazar, and global capitals/metropolises).
- **Zoom-Progressive Permanent Map Labels**: Ocean names and major countries appear on world overview; medium countries, rivers, mountains, deserts, seas, lakes, and gulfs appear as you zoom in; all country names, capital city dots, straits, canals, and major cities appear cleanly at higher zoom levels.

## [1.0.0] — 2026-12-20 (Phases 1–10 Complete)
### Added
- **Interactive Leaflet Map** (`src/maps/WorldMap.tsx`, `src/maps/worldGeometry.ts`): Real Natural Earth 110m vector boundaries decoded offline via `topojson-client`, hover/click country highlighting, continent highlighting, toggleable graticule, reference parallels/meridians, physical feature markers/polylines, optional online OSM tiles with automatic offline fallback, scale bar, and live cursor coordinates.
- **Verified Local Datasets** (`src/data/`):
  - `countries.json`: 204 records from `world-countries` (193 UN members + 2 observers = 195 sovereign states, 3 disputed, 5 territories, 1 Antarctica), 173 verified Bengali names.
  - `continents.json`: 7 continents with overview, climate, rivers, mountains, lakes, and cities.
  - `oceans.json`: 5 oceans with IHO/NOAA area, max depth, trenches, seas, islands, and currents.
  - `features.json`: 41 requested mountains, rivers, deserts, lakes, seas, gulfs, straits, and canals.
  - `geography-topics.json`: 20 bilingual educational geography topics.
- **Explorers & Charts**: `CountriesView`, `ContinentsView`, `OceansView` (with Recharts area & depth charts), `FeaturesView`, `TopicsView`.
- **IndexedDB Library** (`src/database/atlasDb.ts`, `src/hooks/useAtlasLibrary.ts`, `src/features/LibraryView.tsx`): Dexie.js persistent notes (CRUD, tags, search, favorite star, JSON export/import) and bookmarks across all entity types.
- **PWA & Offline Support**: `vite-plugin-pwa` manifest, Workbox precaching, valid SVG + PNG icons (`apple-touch-icon.png`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`), online/offline detection banner, and in-app install prompt inside Settings.

### Fixed & Cleaned
- Fixed `FavoriteRecord` property mapping in `InspectorPanel.tsx`.
- Removed superseded Phase 1 files (`SectionOverview.tsx`, `GraticuleCanvas.tsx`, `phaseCatalog.ts`).

### Verified
- `vite build` (`compile_applet`) passed.
- `tsc --noEmit` (`lint_applet`) passed with zero errors.

## [0.1.0] — 2026-12-20 (Phase 1)
- Initialized project memory documentation, layout shell, bilingual UI framework, light/dark theme persistence, and mathematical graticule canvas.
