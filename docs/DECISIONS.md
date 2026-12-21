# Decision Register — GAME OF ARIAVIS

Decisions `D-01` through `D-19` are defined in Appendix B of `docs/GAME_OF_ARIAVIS_MASTER_BLUEPRINT.md`.
New decisions and any approved deviations from the blueprint are recorded below in chronological order.

Format: **ID, Date, Context, Options considered, Decision, Consequences, Approved by**.

---

### D-20 — Keep personal Gmail in global Git author config

- **Date:** 2026-12-20
- **Context:** Blueprint Section 21.3 Step 2 recommends switching `git config --global user.email` to a GitHub noreply email before the first commit so a personal address does not appear in public commit history.
- **Options considered:** (1) Configure GitHub noreply email and enable GitHub email-privacy blocks; (2) Keep the existing global `user.email` (`swapnilarya123456789@gmail.com`).
- **Decision:** Keep `swapnilarya123456789@gmail.com` in global Git `user.email`, while updating `user.name` to `"Swapnil Arya"`, `init.defaultBranch` to `main`, and `core.autocrlf` to `true`.
- **Consequences:** Once the repository is made public, `swapnilarya123456789@gmail.com` will remain readable in the Git commit log (which can expose it to email harvesters). Can be changed for future commits anytime; earlier commit metadata remains unless history is rewritten before going public.
- **Approved by:** Swapnil Arya (2026-12-20)

### D-21 — Keep local repository inside OneDrive workspace folder

- **Date:** 2026-12-20
- **Context:** Blueprint Section 21.3 Step 5 advises cloning into a plain local directory such as `C:\dev\swapnil-portfolio` outside OneDrive because OneDrive syncing can slow `node_modules` and lock files. The owner already opened `C:\Users\Swapnil\OneDrive\Desktop\Programming\swapnil_portfolio` and explicitly directed using it.
- **Options considered:** (1) Clone to `C:\dev\swapnil-portfolio`; (2) Clone directly into `C:\Users\Swapnil\OneDrive\Desktop\Programming\swapnil_portfolio`.
- **Decision:** Clone `Aria-vis/swapnil-portfolio` into `C:\Users\Swapnil\OneDrive\Desktop\Programming\swapnil_portfolio` and build the project there.
- **Consequences:** OneDrive will sync workspace files and `node_modules` once Phase 1 dependencies are installed, which may slow `npm install`/builds or trigger occasional `EPERM`/`EBUSY` file locks. If that happens later, the folder can be moved outside OneDrive or OneDrive sync can be paused/excluded for `node_modules`.
- **Approved by:** Swapnil Arya (2026-12-20)

### D-22 — Start repository as Private, make Public later

- **Date:** 2026-12-20
- **Context:** Blueprint Section 3.3 and Section 21.3 Step 0 recommend a public repository so recruiters can inspect the code and GitHub Actions minutes remain unmetered.
- **Options considered:** (1) Public from day one; (2) Private during early development and switched to Public later.
- **Decision:** Initialize `Aria-vis/swapnil-portfolio` as **Private**, with plans to switch it to **Public** later.
- **Consequences:** GitHub Actions CI runs in Phases 1–7 count toward the free-tier monthly private-repository minutes quota until the repository is made public. Keep CI workflows lean while private.
- **Approved by:** Swapnil Arya (2026-12-20)

### D-23 — Phase 1 package selection and verified versions

- **Date:** 2026-12-20
- **Context:** Blueprint Section 18.2 requires checking current stable package compatibility before installing and pinning/recording exact versions in `docs/DECISIONS.md`. On this machine Node.js is `v22.17.0`, and future Phase 3/4 3D packages (`@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9`) require React `>=19 <19.4`.
- **Options considered:** (1) Latest bleeding-edge majors (`react-router@8.5.5` requiring Node `>=22.22.0`, `typescript@7.1.2` incompatible with `typescript-eslint@8.76.0`); (2) Latest mutually compatible stable versions for Node `22.17.0`, React `19.3.x`, and ESLint `10.x`.
- **Decision:** Adopt `react@19.3.1`, `react-dom@19.3.1`, `react-router@7.18.8` (single `'react-router'` entry import), `zustand@5.1.0`, `zod@4.6.7`, `vite@8.4.4`, `@vitejs/plugin-react@6.3.1`, `typescript@6.0.3` (strict), `@types/react@19.3.4`, `@types/react-dom@19.3.0`, `@types/node@22.20.8`, `eslint@10.17.0`, `@eslint/js@10.0.1`, `globals@17.15.0`, `typescript-eslint@8.76.0`, `eslint-plugin-react-hooks@7.1.1`, `eslint-plugin-react-refresh@0.5.8`, `prettier@3.10.3`, `vitest@5.1.2`, `jsdom@31.3.0`, `@testing-library/react@16.3.3`, `@testing-library/dom@10.4.2`, `@testing-library/jest-dom@8.0.0`, `yaml@2.9.1`, `gray-matter@4.0.3`, `tsx@4.23.16`, `size-limit@14.3.0`, `@size-limit/file@14.3.0` (exact versions committed in `package-lock.json`).
- **Consequences:** Full compatibility with React 19 + R3F v9 (`<19.4`) and ESLint 10 + `typescript-eslint` (`<6.1.0`). Note `jsdom@31.3.0` and `size-limit@14.3.0` emit `EBADENGINE` warnings on Node `22.17.0` (`>=22.19`/`22.22.2` requested) but execute cleanly; CI runs on latest Node 22.
- **Approved by:** Gemini (Section 28.7 library selection within recommended stack)

### D-24 — Phase 2 self-hosted font subsetting & Motion package versions

- **Date:** 2026-12-21
- **Context:** Blueprint Section 5.2 and Section 22.2 require self-hosted SIL OFL fonts (`Cinzel`, `Source Serif 4`, `JetBrains Mono`, `IM Fell English`) with total pre-intro font payload under 100 KB gzipped and display/body regular weights preloaded. Blueprint Section 18.2 selects `motion` (MIT) for DOM animations.
- **Options considered:** (1) Import full multi-script CSS from Fontsource (`cyrillic`, `greek`, `vietnamese`, `.woff`); (2) Import explicit `.woff2` latin subsets only via `src/styles/fonts.css` and preload `Cinzel` 400/600 and `Source Serif 4` variable normal via `vite.config.ts`.
- **Decision:** Install `@fontsource/cinzel@5.3.1`, `@fontsource-variable/source-serif-4@5.3.2`, `@fontsource/jetbrains-mono@5.3.1`, `@fontsource/im-fell-english@5.3.1`, and `motion@15.0.3`, referencing only latin `.woff2` assets in `src/styles/fonts.css`.
- **Consequences:** Preloaded display + body fonts total ~80 KB (under 100 KB budget), zero third-party requests occur at runtime, and secondary weights/faces load only when used.
- **Approved by:** Gemini (Section 28.7 library selection within recommended stack)

## D-25: Phase 2 Unit 2c Audit Tooling & Drawer ARIA Role Fix (2026-12-21)

- **Accessibility audit tool:** Added `axe-core@4.14.1` (`devDependencies`) to audit routes, the dev-only Style Guide, and interactive overlays (`Dialog`, `Drawer`, `LightboxShell`, `SettingsDialog`, `HelpDialog`) inside Vitest + JSDOM alongside mathematical WCAG 2.2 AA contrast verification in `src/core/contrast.ts` and `docs/CONTRAST_REPORT.md`.
- **Dev-only Style Guide exclusion:** `/style-guide` is mounted conditionally via `import.meta.env.DEV` lazy import in `src/app/routes.tsx`, so Vite tree-shakes the route and component completely out of production `dist/` builds.
- **Drawer ARIA fix:** Replaced `<aside role="dialog">` with `<div role="dialog">` in `src/ui/Drawer.tsx` after `axe-core` flagged `aria-allowed-role` (`<aside>` cannot take `role="dialog"`).

## D-26: Centered Engraved Plaque Lockup for "GAME OF ARIAVIS" (2026-12-21)

- **Owner Creative Checkpoint:** Swapnil approved the Phase 2 colour palette, `Cinzel` / `Source Serif 4` typography, and centered obsidian-and-brass title bar layout (`GAME OF ARIAVIS` inline across the center axis of the Sigil and 3D opening sequence).
- **IP Compliance:** Retains 100% original Ariavis heraldic geometry (compass notches, arched mountain gate "A", wing-blades, eight-pointed star, geometric concentric brass/bronze rings) with self-hosted `Cinzel` typography and zero show animal motifs or copyrighted artwork.

## D-27: Phase 3 Three.js Stack, Procedural Lighting & Title Baking (2026-12-21)

- **Packages:** `three@0.187.0`, `@types/three@0.187.0`, `@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9` (React 19 compatible versions; zero `postprocessing` bloat).
- **Bundle Architecture:** `IntroCanvasHost` is lazy-loaded via `React.lazy`, and `vite.config.ts` splits `node_modules/three` (`three-core`) and `node_modules/@react-three` (`r3f-vendor`) into separate async chunks so app shell JS stays under `120 kB` gzipped and deep links never load WebGL bundles.
- **Procedural Environment & Forged Title:** Uses `THREE.PMREMGenerator` from an in-memory warm/cool strip scene (no `.hdr` fetch) and renders the forged inline `"GAME OF ARIAVIS"` title via a high-DPI `Cinzel` canvas mask + custom GLSL lighting sweep on the center-crossed carved plaque (zero ~400 KB runtime typeface JSON).
- **WCAG 2.3.1 Safety:** Peak golden light surge uses monotonic `smoothstep` easing over `>= 0.90 s` into pale gold `#F6E7B4` (`<= 0.92` opacity) before crossfading into `RealmPlaceholder`.

## D-28: Phase 4 World Architecture, Single-Interior Residency & Bundle Split (2026-12-21)

- **Deterministic Overworld:** Seeded terrain height-field (`WORLD_CONFIG.seed`), biome vertex colours with simple baked AO, draped road spline ribbon, and Poisson/stratified instanced conifers + boulders built in `src/world/generators/terrain.ts`.
- **CameraRig & Travel:** Unified 4-mode rig (`Stationed`, `Orbit`, `Flight`, `Rail`) with overlay input arbitration, first-visit Cinematic spline flights vs Brisk repeat crossfades, and saved Map orbit pose restoration on landmark exit.
- **10 Parametric Landmark Archetypes:** Seeded modular geometry builders (`src/world/generators/landmarkBuilders.ts`) staying under `3,000` (Low LOD) / `6,000` (High) triangles with simplified invisible cylinder hit proxies and a single-loop DOM `CartographersLensOverlay`.
- **Single-Interior Residency & Chunk Isolation:** Wayfinder hover prefetch runs from zero-`three` `src/world/engine/interiorPrefetch.ts` so `index-*.js` app shell stays under `120 kB` gzipped (`WorldCanvasHost` and the 4 interior shells load strictly on demand and dispose all GPU resources via `disposeObject3DTree`).

## D-29: Phase 4 Live Inspection Fixes — Curtain Cleanup, GLSL NaN Guard & Lighting (2026-12-21)

- **Interior Door Mask Effect Fix:** Removed `activeInterior` from the transition `useEffect` dependency list in `src/views/world/WorldCanvasHost.tsx` (tracking via `activeInteriorRef`) so swapping interiors no longer cancels the reveal timeout or traps `doorMaskOpacity` black across subsequent route switches.
- **ANGLE/D3D11 GLSL `pow()` Guard:** Replaced `pow(normX - uForgeProgress, 2.0)` with explicit multiplication (`flareDist * flareDist`) in `src/three/intro/sunburstShader.ts` and clamped `pow(...)` bases to `>= 0.0001` across sunburst, sky, and water shaders to avoid negative/zero-base `NaN` blackouts on Windows WebGL2.
- **Hero Positioning, Scrollbar & Lighting:** Top-anchored `.heroCard` with responsive `clamp()` sizing so `SWAPNIL ARYA` stays below `Wayfinder`; enabled `color-scheme: dark` in `src/styles/global.css`; switched Citadel bounce and interior hall point lights to `decay={0}` for balanced illumination; added visible `Replay Intro` controls to the Home card and `Compass` plus `state.navigation.state === 'idle'` check in `src/app/App.tsx`.

## D-30: Phase 5 Portfolio Sections, Packages, Search, Images & Contact API (2026-12-21)

- **Added Packages & Versions:** `react-markdown@10.1.0`, `remark-gfm@4.0.1`, `minisearch@7.2.0`, `nodemailer@10.6.10` (`dependencies`); `@types/nodemailer@8.0.2`, `sharp@0.35.6` (`devDependencies`), `0` vulnerabilities.
- **Classic / World Parity & Lazy Chunk Boundaries:** Moved heavy Markdown rendering (`react-markdown` + `remark-gfm`), client search (`MiniSearch`), and section pages behind `React.lazy` route/dialog imports (`src/app/lazyRoutes.tsx`), keeping main app shell JS at `114.89 kB` gzip (`<= 120 kB` budget) while ensuring **0** fixture strings leak into `dist/` builds.
- **Asset Optimization & Canva Link Safety:** Added `sharp` build-time WebP/AVIF + SVG dimension extraction (`scripts/lib/optimizeImages.ts`, `scripts/build-images.ts`), static dawn/map poster SVG generation (`scripts/capture-posters.ts`), and `getSafeCanvaUrl` (`src/core/canvaSafety.ts`) blocking `/edit` Canva links unless confirmed.
- **Contact Function (`D-12`) & Runtime Email Obfuscation:** Added `api/contact.ts` Vercel Serverless Node SMTP endpoint using `process.env` variables only (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_TO_EMAIL`), honeypot + same-origin + dwell-time checks, and runtime-decoded email parts (`src/core/emailObfuscation.ts`).
