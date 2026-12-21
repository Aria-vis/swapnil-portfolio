# Project State

- **Active Phase:** Phase 4 — Main World (**complete, ready for Phase 4 verification & checkpoint**)
- **Active Branch:** `phase-4-world` (branched off updated `main` `6126d1a`)
- **Live Production URL (Phases 1–3 merged on `main`):** `https://swapnil-portfolio-psi.vercel.app`

## Completed Milestones

1. **Phase 0–3 (Merged on `main`):** Repository setup, Vite 8 + React 19 + TypeScript 6 foundation, CSS tokens & self-hosted WOFF2 fonts, centered carved-plaque `GAME OF ARIAVIS` Sigil, UI kit, WCAG 2.2 AA contrast & `axe-core` tests, and lazy R3F 3D sunburst + astrolabe ring opening reveal with 2D/reduced-motion fallbacks.
2. **Phase 4 (Main World — Units 4a to 4e on `phase-4-world`):**
   - **Unit 4a (Overworld):** Deterministic terrain (`sampleTerrainHeight`, Crown Tor plateau `y=140`, 5 region biomes, Inkwater Lake, road network ribbon, tier-capped instanced trees & boulders), 6 location atmosphere presets, GLSL Fresnel/ripple/static water, and `?debug` HUD (`window.__ARIAVIS_PERF__`).
   - **Unit 4b (`CameraRig` & Flight Planner):** Single rig driving `Stationed`, `Orbit`, `Flight` (Catmull-Rom arcs), and `Rail` modes; Brisk/Off crossfades; overlay input arbitration; `Esc`/`Space`/click flight interrupt.
   - **Unit 4c (Citadel & Exteriors):** Stepped Citadel of Ariavis on Crown Tor, hero terrace balustrade with hotspots, Tower of Chronicles, Archive of Inkwater, Banner Court, and The Rookery.
   - **Unit 4d (Landmarks & Overlays):** All 10 parametric archetypes (`<= 3,000` Low / `<= 6,000` High tris) with invisible hit proxies, single-loop `CartographersLensOverlay`, `MapHud` + collapsible Project Index + Drawer preview, and collapsible `Compass` widget.
   - **Unit 4e (Interior Framework):** Lazy single-interior residency (`ArchiveShell`, `BannerHallShell`, `TowerShell`, `RookeryShell`), door/gate curtain masks, zero-Three hover prefetcher, `webglcontextlost` recovery, and verified 20-cycle GPU resource disposal test.

## Next Action

- **Owner Phase 4 Review:** Test World View navigation across `/`, `/projects` (Orbit + Map HUD + landmark flights), `/writing`, `/designs`, `/about`, and `/contact` locally (`npm run dev`), then approve starting **Phase 5 (Portfolio Sections & Real Content Intake)**.
