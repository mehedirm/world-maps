# ARCHITECTURE — World Atlas

## Overview
World Atlas uses a modular React + Vite + TypeScript client-side architecture designed for fast local execution, bilingual English/Bengali UI switching, dual-theme rendering, and future offline-first storage with IndexedDB (Dexie.js).

## Folder Structure
```
/
├── public/
│   └── data/                # GeoJSON boundary datasets (Phase 2+)
├── src/
│   ├── components/          # TopNav, Sidebar, SettingsView, SectionOverview
│   ├── maps/                # GraticuleCanvas (Phase 1), LeafletWorldMap (Phase 2+)
│   ├── panels/              # InspectorPanel (Overview & Notes tabs)
│   ├── hooks/               # usePreferences (localStorage sync + theme class)
│   ├── translations/        # Modular EN / BN UI translation dictionaries
│   ├── data/                # Local verified datasets (reference lines, phase catalog)
│   ├── types/               # Shared TypeScript interfaces
│   ├── App.tsx              # Application workspace shell & state coordinator
│   ├── index.css            # Tailwind v4 imports, @custom-variant dark, fonts, tokens
│   └── main.tsx             # React root entry point
├── PROJECT_MEMORY.md
├── DEVELOPMENT_STATUS.md
├── TODO.md
├── CHANGELOG.md
├── ARCHITECTURE.md
└── README.md
```

## Phase 1 Component & Data Flow
1. **`usePreferences` (`src/hooks/usePreferences.ts`)**:
   - Persists `language` (`'en' | 'bn'`), `theme` (`'light' | 'dark'`), `defaultZoom`, `showLabels`, and `showMajorParallels` to `localStorage` under `world_atlas_preferences_v1`.
   - Toggles the `.dark` class on `document.documentElement` for Tailwind v4 dual-theme styling and sets `document.documentElement.lang` (`en` or `bn`).
2. **Translations (`src/translations/`)**:
   - Strongly typed `TranslationDictionary` implemented in both `en.ts` and `bn.ts` so missing keys are caught at compile time via `tsc --noEmit`.
3. **`App.tsx`**:
   - Coordinates active navigation section (`AtlasSectionId`), selected inspectable item (`ReferenceLine | null`), global quick-search filtering across real navigation items and verified reference lines, sidebar collapse state, right inspector panel visibility, and workspace fullscreen mode via the browser Fullscreen API.
4. **`GraticuleCanvas` (`src/maps/GraticuleCanvas.tsx`)**:
   - Renders a mathematically exact equirectangular SVG coordinate frame covering longitude `-180°` to `+180°` and latitude `-90°` to `+90°`.
   - Draws verified Earth reference lines (`Equator 0°`, `Prime Meridian 0°`, `Tropic of Cancer 23.436° N`, `Tropic of Capricorn 23.436° S`, `Arctic Circle 66.564° N`, `Antarctic Circle 66.564° S`, `International Date Line ±180°`).
   - Supports pointer drag-to-pan, mouse wheel zoom, toolbar zoom/reset, live geographic coordinate readout derived from the cursor's inverse equirectangular projection, and click-to-inspect selection.
   - Deliberately renders NO fictional or approximate country polygons; real Natural Earth GeoJSON boundaries will be integrated in Phase 2.
5. **`InspectorPanel` (`src/panels/InspectorPanel.tsx`)**:
   - Right-side inspector with clean `Overview` and `Notes` tabs.
   - Displays bilingual geographical facts and exact mathematical latitude/longitude for selected reference lines, or an atlas workspace summary when nothing is selected.
   - `Notes` tab presents a clean empty state documenting Phase 8 IndexedDB persistence readiness.
6. **`SettingsView` (`src/components/SettingsView.tsx`)**:
   - Provides interactive controls for language, theme, default map zoom, label visibility, major parallels overlay, preference reset, and verified data source attributions.

## Planned Persistence Architecture (Phase 8+)
- **User Preferences**: `localStorage` (active from Phase 1).
- **Personal Notes & Favorites**: IndexedDB via Dexie.js (`world_atlas_db`) with JSON export/import.
- **Static Geography Datasets**: Local JSON & GeoJSON bundles under `src/data/` and `public/data/`.
