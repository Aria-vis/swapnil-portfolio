# Project State — GAME OF ARIAVIS

| Field             | Value                                                                                                     |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| **Project**       | GAME OF ARIAVIS (`swapnil-portfolio`)                                                                     |
| **Owner**         | Swapnil Arya (`Aria-vis`)                                                                                 |
| **Repository**    | `https://github.com/Aria-vis/swapnil-portfolio` (Visibility: `private`, planned to become `public` later) |
| **Live URL**      | `https://swapnil-portfolio-psi.vercel.app` (Vercel Hobby, free tier)                                      |
| **Local Path**    | `C:\Users\Swapnil\OneDrive\Desktop\Programming\swapnil_portfolio` (see `D-21` in `docs/DECISIONS.md`)     |
| **Current Phase** | Phase 1 — Complete; ready to begin Phase 2 — Creative Foundation                                          |
| **Gate 0 Status** | Gate 0 passed: 2026-12-20, approval quote: "yes proceed"                                                  |
| **Last Updated**  | 2026-12-21                                                                                                |

## Environment Verified

- **OS / Editor:** Windows, VS Code (with ESLint, Prettier, and Markdown Preview Mermaid Support extensions installed)
- **Git:** `git version 2.55.0.windows.3`
- **Node.js / npm:** `v22.17.0` / `10.9.2`
- **Git Config:** `user.name=Swapnil Arya`, `user.email=swapnilarya123456789@gmail.com` (`D-20`), `init.defaultBranch=main`, `core.autocrlf=true`

## Completed Work

- **Phase 0 (Steps 0–8):**
  - Collected preflight answers (`Aria-vis`, tool versions, `private` initial visibility).
  - Verified Git, Node.js, npm, and VS Code extensions.
  - Updated global Git author name, default branch (`main`), and `core.autocrlf`.
  - Created remote repository `Aria-vis/swapnil-portfolio` on GitHub and cloned into local workspace.
  - Verified `origin` remote, `main` tracking `origin/main`, and remote connectivity (`git ls-remote origin`).
  - Added repository hygiene and documentation files (`.gitignore` updated for `.vercel`, `.gitattributes`, `.editorconfig`, `README.md`, and `docs/*`) and pushed to `main`.
  - Verified zero website code (`package.json`, `src/`, `node_modules/`) exists in Phase 0.
- **Phase 1 — Unit 1a (Foundation scaffold):**
  - Initialized Vite + React 19 + TypeScript (strict, path aliases `@/*`), ESLint, Prettier, Vitest, and `size-limit` budgets (`docs/DECISIONS.md` `D-23`, `docs/ARCHITECTURE.md`).
  - Added design tokens (`src/styles/tokens.css`, `src/core/tokens.ts`), centralized config (`src/core/config.ts`), safe storage helper (`src/core/storage.ts`), all 5 Zustand stores (`src/core/stores/`), `RouteToWorld` (`src/core/routeToWorld.ts`), error boundary, and Classic Layout route stubs covering every Section 7.3 route.
- **Phase 1 — Unit 1b (Content pipeline & gates):**
  - Added Zod schemas (`src/content/schemas.ts`), deterministic slot & clustering resolver (`src/content/slots.ts`), Markdown H2 splitter (`src/content/markdown.ts`), and Section 19.8 build-time validator (`scripts/lib/validateContent.ts`).
  - Added CLI scripts `scripts/validate-content.ts`, `scripts/build-content.ts`, and `scripts/check-links.ts`, initial `content/site.yaml`, `content/world/` (`regions.yaml`, `slots.yaml`), development fixtures (`content/__fixtures__/`), and positive/negative content-gate unit tests.
- **Phase 1 — Unit 1c (CI & Vercel config):**
  - Added GitHub Actions CI workflow (`.github/workflows/ci.yml`), themed real-404 page (`public/404.html`), and `vercel.json` (explicit known route rewrites, immutable `/assets/*` caching, strict CSP and security headers, zero catch-all rewrites).

## Open Questions & Upcoming Notes

- **Gate 0:** Passed (`2026-12-20`, approval quote: `"yes proceed"`).
- **Private repo CI limit (Phase 1+):** GitHub Actions free tier has monthly minute caps while the repository stays private; standard runners become free/unlimited when switched to public.
- **Portfolio content (`docs/CONTENT_LEDGER.md`):** Real identity, resume, projects, writing, designs, about, and contact details will be collected just-in-time during Phases 5–6.

## Next Action

Begin **Phase 2: Creative Foundation** (self-hosted fonts, custom 24px engraved icon set, hand-built vector Sigil of Ariavis in 4 SVG forms, paper texture, shared UI components, dev style-guide route, and skinned Classic View shell).
