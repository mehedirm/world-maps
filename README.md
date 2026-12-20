# World Atlas — Interactive World Geography & Knowledge Explorer

A bilingual (**English / বাংলা**) interactive world atlas dashboard built with React, Vite, TypeScript, and Tailwind CSS.

## Current Status
**Phase 1** — Project foundation, permanent progress-resume documentation, dual-theme Light/Dark GIS workstation layout, collapsible sidebar & inspector panel, English/Bengali UI switching, persistent Settings (`localStorage`), and a mathematically accurate equirectangular graticule viewport with selectable Earth reference parallels and meridians.

Real Natural Earth GeoJSON country boundaries and Leaflet map tiles are scheduled for **Phase 2**.

## Requirements
- Node.js 18+ (recommended Node.js 20+)
- npm 9+

## Local Installation & Running
```bash
npm install
npm run dev
```
By default in this workspace, the development server runs on:
`http://localhost:3000`

### Verification & Build Commands
```bash
npm run lint     # TypeScript type-check (tsc --noEmit)
npm run build    # Production Vite build into dist/
npm run preview  # Preview the production build locally
```

## Project Documentation & Resuming Work
- `PROJECT_MEMORY.md` — Vision, tech stack, data rules, and phase roadmap.
- `DEVELOPMENT_STATUS.md` — Current phase, completed/in-progress items, and exact next action.
- `TODO.md` — Prioritized backlog across Phases 1–11.
- `CHANGELOG.md` — Chronological log of changes.
- `ARCHITECTURE.md` — Component structure, data flow, and persistence architecture.

## Planned Data Sources
- **Natural Earth** — Vector coastlines, sovereign boundaries, and physical geography.
- **REST Countries / GeoNames** — Sovereign state reference metadata and coordinates.
- **OpenStreetMap** — Optional online reference tiles.
- **UNESCO** — World Heritage reference information.
- **Official Scientific Bodies** — IHO, UN, and NOAA reference measurements.
