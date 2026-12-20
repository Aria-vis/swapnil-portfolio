# Content Ledger — GAME OF ARIAVIS

Status lifecycle (Blueprint Section 27.2): `missing` → `provided` → `verified` → `awaiting-approval` → `approved` → `published`.
Only `ownerApproved: true` items with `status: published` ship to production builds.

| ID | Area | Item | Status | Source | Verification note | Approved on | Notes |
|---|---|---|---|---|---|---|---|
| L-01 | Project | Owner name (`Swapnil Arya`) | `verified` | Master Blueprint & owner `git config` (2026-12-20) | Confirmed consistent | 2026-12-20 | |
| L-02 | Project | Repository (`Aria-vis/swapnil-portfolio`) | `verified` | Owner reply & `git remote -v` (2026-12-20) | Remote loads and tracks `origin/main`; initial visibility `private` | 2026-12-20 | Owner plans to switch to `public` later |
| L-03 | Project | Hosting plan (`Vercel Hobby`, free tier) | `verified` | Master Blueprint Sections 1 & 20 (2026-12-20) | Re-verify terms at deployment (Phase 1/8) | 2026-12-20 | Non-commercial, card-free |
| L-04 | Project | Six portfolio sections & dual labels | `verified` | Master Blueprint Section 3.4 (2026-12-20) | Realm/Home, Map of Ariaros/Projects, Scripts & Scrolls/Writing, Banners/Designs, Chronicles/About, Send a Raven/Contact | 2026-12-20 | |
| L-05 | Environment | OS & Editor (`Windows`, `VS Code`) | `verified` | Owner terminal & session (2026-12-20) | Extensions ESLint, Prettier, Mermaid Support installed | 2026-12-20 | |
| L-06 | Constraints | Zero-cost & no-audio rules | `verified` | Master Blueprint Non-Negotiables 4 & 5 | Strictly free software/tiers; no audio anywhere | 2026-12-20 | |
| L-07 | Identity | Headline, value proposition, short intro, 3–6 highlights, availability note, browser tab title | `missing` | — | Needed in Unit 5a | — | Collect via Section 27 |
| L-08 | Resume | Resume PDF file, last-updated date, public contact-detail confirmation | `missing` | — | Needed in Unit 5a / 5e | — | Store PDF in `public/` |
| L-09 | Projects | Project entries (title, summary, stack, links, problem, motivation, contributions, results + context, architecture, methodology, implementation, media, resources, world data) | `missing` | — | Needed in Unit 5b / Phase 6 | — | Use fixtures only in dev until real content arrives |
| L-10 | World | Confirmation/edits of the 5 default Map regions | `missing` | — | Needed in Unit 5b | — | Aurelian Highlands, Saltglass Coast, Ironwood, Gilt Plains, Tinker's Reach |
| L-11 | Writing | Scripts & Scrolls entries (title, category, date, summary, cover, full text or external URL, canonical URL) | `missing` | — | Needed in Unit 5c / Phase 6 | — | Omit section if empty at launch |
| L-12 | Designs | Banners entries (image, title, description, alt text, category, context, Canva link + type, published URL, date) | `missing` | — | Needed in Unit 5d / Phase 6 | — | Warn before publishing any `edit` Canva link |
| L-13 | About | Story, education, skills by category, experience & achievements, certifications, dated milestones | `missing` | — | Needed in Unit 5e / Phase 6 | — | No proficiency meters |
| L-14 | Contact | Public email, GitHub URL, LinkedIn URL, other profiles, contact-form delivery choice & app-password consent | `missing` | — | Needed in Unit 5f / Phase 6 | — | Never place email in static HTML snapshot or JSON-LD |
| L-15 | Release | Code & content licensing decision, custom domain wish | `missing` | — | Needed in Phase 8 | — | |
