# Architecture Overview — GAME OF ARIAVIS

## Two-Layer Model (`D-01`, `D-02`)

GAME OF ARIAVIS separates **data/semantics** from **3D presentation**:

1. **Content layer (`content/`):** Markdown + YAML files validated by Zod schemas and build-time content gates (`scripts/validate-content.ts`) before compiling into a static manifest, routes, search index, and sitemap (`scripts/build-content.ts`). Development fixtures (`content/__fixtures__/`) are isolated from production builds.
2. **Application layer (`src/`):**
   - **Classic View (`src/views/classic/`):** Responsive, accessible DOM-only presentation of all routes and content, also serving as the prerender/SEO surface and no-WebGL fallback.
   - **World View (`src/views/world/` + `src/world/`):** Lazy-loaded WebGL2 presentation driven by React Three Fiber over the exact same content and route state (`RouteToWorld`).
   - **Core state & tokens (`src/core/`, `src/styles/`):** CSS custom properties mirrored in `src/core/tokens.ts`, centralized limits/budgets in `src/core/config.ts`, and Zustand stores (`useViewStore`, `useQualityStore`, `useWorldStore`, `useOverlayStore`, `usePrefsStore`).

## URL & Residency Discipline

- React Router is the source of truth for location and open overlays; browser back/forward and deep links work in both views.
- The overworld stays resident in World View; at most one interior scene is loaded at a time and disposes its GPU resources on exit.
- Production hosting targets Vercel Hobby (`vercel.json` enforces immutable `/assets/*` caching, explicit known routes with a real `404.html`, and strict CSP/security headers).
