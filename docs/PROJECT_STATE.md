# Project State

- **Active Phase:** Phase 5 — Portfolio Sections Built; Ready for Real Content Intake (`Section 27`)
- **Active Branch:** `phase-5-sections` (branched off updated `main` `4203c83` containing merged Phase 4)
- **Live Production URL (Phases 0–4 merged on `main`):** `https://swapnil-portfolio-psi.vercel.app`

## Completed Milestones

1. **Phase 0–4 (Merged on `main`):** Foundation, fonts, centered `GAME OF ARIAVIS` Sigil, WCAG 2.2 AA UI kit, lazy R3F 3D intro reveal, deterministic `2400x2400` WebGL continent, Citadel, CameraRig flights/rail, all 10 parametric project archetypes, Cartographer's Lens, MapHud, Compass, and 4 lazy single-resident interior chambers.
2. **Phase 5 Architecture & Features (Units `5a`–`5f` on `phase-5-sections`):**
   - **Unit `5a` (Realm / Home Parity):** Shared `HeroContent` + Classic `HomePage` (`Featured Works`, `Technical Strengths`, `About Snippet`, omitted-when-empty Writing/Designs previews, `Contact` strip) synced with World Hero Terrace.
   - **Unit `5b` (Projects / Map / Dossier):** `ProjectsIndexPage`, Quick-Inspect Drawer `ProjectQuickCard`, and full 14-field lazy `ProjectDossierView` + World View `ProjectDossierDialog` with sticky TOC & Markdown code/architecture rendering.
   - **Unit `5c` (Writing / Archive / Search):** `CouncilSearchDialog` (`Ctrl+K` / `Cmd+K` MiniSearch across all sections), `WritingPage` search/filter/sort, `ReadingView` (Parchment/Basalt toggle, `S/M/L` typography, `>= 3` heading TOC, scroll progress hairline, print styles), and clickable 3D shelf tomes in `ArchiveShell`.
   - **Unit `5d` (Designs / Banner Hall / Lightbox):** `sharp` image pipeline (`scripts/build-images.ts`), `getSafeCanvaUrl` `/edit` guard, aspect-preserving `DesignsPage`, zoom/pan `DesignLightboxModal`, and `<= 24` resident texture-capped cloth banners in `BannerHallShell`.
   - **Unit `5e` (About / Chronicles / Tower):** `AboutPage` 6 chapters with case-insensitive skill-to-project evidence links (zero proficiency bars), >= 3 dated-item `Journey` builder, Resume View + PDF download, and 6 clickable spiral floors in `TowerShell`.
   - **Unit `5f` (Contact / Rookery / Serverless Relay):** Runtime email obfuscation (`decodeEmailAddress`), accessible validated `ContactPage` form with honeypot + dwell guard, `api/contact.ts` Vercel SMTP relay, static `scripts/capture-posters.ts`, and `docs/CONTENT_GUIDE.md`.

## Next Action

- **Section 27 Owner Content Intake:** Collect verified owner details unit-by-unit (`L-07` Identity -> `L-08` Resume -> `L-09` Projects -> `L-11` Writing -> `L-12` Designs -> `L-13` About -> `L-14` Contact), write approved YAML/Markdown under `content/`, verify with `ARIAVIS_REQUIRE_LAUNCH=true npm run content:check`, and deploy live.
