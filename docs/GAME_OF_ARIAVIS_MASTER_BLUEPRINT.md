# GAME OF ARIAVIS — MASTER BLUEPRINT

| | |
|---|---|
| **Document** | `GAME_OF_ARIAVIS_MASTER_BLUEPRINT.md` |
| **Version** | 1.0 |
| **Date** | 2026-12-20 |
| **Portfolio owner** | Swapnil Arya |
| **Repository** | `swapnil-portfolio` |
| **Primary reader** | Google Gemini (Extra High reasoning), acting as a senior engineering partner |
| **Status** | Source of truth for the whole project. Any change to creative direction, scope, or hard constraints needs the owner's explicit approval (see Section 28). |

---

## READ THIS FIRST — The Twelve Non-Negotiables

These rules override everything else in this document if a conflict ever appears. They are repeated in Section 28.

1. **GitHub first, then STOP.** Phase 0 (repository setup) comes before any website work. When Phase 0 is verified, you MUST stop, report that the repository is ready, and wait for the owner's explicit approval before starting Phase 1. See Section 21.
2. **Never fabricate.** No invented personal facts, projects, metrics, links, articles, designs, testimonials, skills, or experience. Missing information is requested from the owner, not guessed. See Sections 18 and 27.
3. **Recruiter-first access.** A persistent, plain-language navigation (the Wayfinder) is visible on every screen, and a fast, accessible Classic View exists for every piece of content. A recruiter MUST reach projects, resume, about, GitHub, and contact in two clicks or fewer without touching the 3D world.
4. **Zero cost.** Only free software and free-tier services that need no credit card. No paid APIs, hosting, CMS, databases, asset packs, or libraries. Free tiers have limits; never promise "unlimited". See Section 20.
5. **No audio.** No music, ambience, or sound effects in the initial implementation. Do not add audio code, audio UI, or disabled audio toggles.
6. **Smoothness beats spectacle.** If an effect threatens the performance budgets in Section 22, simplify the effect, not the budget.
7. **Original identity only.** Take atmosphere and craft from Game of Thrones. Do not use HBO artwork, logos, fonts, names, or show assets, and do not copy the show's title card or intro composition. Section 4 lists the guardrails.
8. **Desktop first, never desktop only.** World View targets desktop browsers. Classic View is responsive from its first commit so the site is never broken on tablets and phones before Phase 9.
9. **Content lives in files, not in components.** Adding a project, article, banner, or about entry means adding one content file. No component or world code changes. See Section 19.
10. **Work in small verified increments.** One work unit at a time, each ending with verification steps, a commit, and a short checkpoint. Never generate the whole site in one pass.
11. **Ask focused questions.** At most three content questions per message, only when the current work unit needs the answer. Record every answer in the content ledger.
12. **Record decisions.** Any deviation from this blueprint goes into `docs/DECISIONS.md` as a short decision record. Creative-direction deviations also need the owner's approval.

**Reference image.** The owner may attach an image of the golden Game of Thrones title reveal. Use it only as a mood reference for lighting, colour temperature, metallic quality, and cinematic pacing. Never trace it, reproduce its lettering, or recreate its composition. If no image is attached, rely on Section 6.

**Conventions used in this document**

| Convention | Meaning |
|---|---|
| **MUST / MUST NOT** | Mandatory requirement. |
| **SHOULD** | Strong default. Deviate only with a recorded decision. |
| **MAY** | Optional. |
| **P0 / P1 / P2** | P0 = required for launch. P1 = launch target, may slip if budgets are at risk. P2 = post-launch or stretch. |
| `{{OWNER:field}}` | Information only the owner can supply. Never invent it. Collect it using Section 27. |
| **D-nn** | A decision made by this blueprint. Listed in Appendix B. |
| **R-nn** | A risk. Listed in Appendix A. |

---

## Table of Contents

1. Executive Summary
2. Product Vision
3. Project Identity
4. Creative Direction
5. Visual Design Language
6. Opening Animation Storyboard
7. Overall User Experience
8. World Geography and Navigation
9. Homepage Specification (The Realm of Ariavis)
10. Map of Ariaros Specification
11. Individual Project Presentation Specification
12. Scripts & Scrolls Specification
13. Banners Specification
14. The Chronicles of Ariavis Specification
15. Send a Raven Specification
16. Recruiter-First Information Architecture
17. Interaction and Animation Specification
18. Technical Architecture Recommendations
19. Data and Content Architecture
20. Zero-Cost Technology Requirements
21. GitHub Initialisation Protocol
22. Performance Requirements
23. Accessibility and SEO
24. Testing Strategy
25. Deployment Strategy
26. Development Roadmap
27. Content Collection Protocol
28. GEMINI MASTER EXECUTION INSTRUCTIONS
29. Quality Assurance Checklist
30. Definition of Done

Appendix A — Risk Register · Appendix B — Decision Register · Appendix C — Lore and Naming Bible · Appendix D — Content Intake Question Bank · Appendix E — Glossary

---

## 1. Executive Summary

**What is being built.** GAME OF ARIAVIS is Swapnil Arya's personal portfolio: a cinematic, Game-of-Thrones-inspired 3D world that hosts his technical projects, writing, graphic designs, background, and contact details. It opens with a golden title reveal, then lets visitors fly over a fictional continent, step into a library, a banner hall, a chronicle tower, and a raven rookery, and read real engineering content at each stop.

**Who it is for.** Recruiters, hiring managers, engineering teams, and potential collaborators. It must establish technical credibility first and atmosphere second.

**The central idea.** A technically impressive professional portfolio that happens to exist inside a medieval fantasy world, not a fan site that contains a resume. Every design and engineering decision is tested against that sentence.

**The five hard problems, and how this blueprint resolves them**

| # | Hard problem | Resolution in this blueprint |
|---|---|---|
| 1 | Immersive 3D must not slow down a recruiter who has 90 seconds. | A persistent plain-language Wayfinder; a Classic View (no WebGL) offering every item; deep links that skip the intro; a hero that states identity before any 3D interaction. (D-01, D-02, D-03) |
| 2 | Smooth 3D at zero cost, built by an AI that writes code rather than authoring 3D models in Blender. | Procedural-first world (terrain, landmarks, and emblem generated from code and vector art), CC0 assets only as a supplement, strict triangle/draw-call/texture budgets, adaptive quality tiers. (D-05, D-06, D-07) |
| 3 | Adding projects, articles, and designs must never require restructuring. | A slot-based landmark placement system, schema-validated content files, and build-time validation. (D-08, D-09) |
| 4 | An AI building a personal portfolio may invent plausible-looking facts. | Content gates: nothing publishes unless it is owner-provided, owner-approved, and schema-valid; a content ledger tracks status. (D-10) |
| 5 | The creative scope is very large for a solo owner and one AI. | Eight phases, vertical slices, MoSCoW priorities, and "first-person" interpreted as stationed look-around rather than free-roam. (D-04) |

**Key resolved ambiguities** (full list in Appendix B)

- "First-person exploration" is delivered as stationed first-person look-around at each location plus cinematic flights between locations. Free WASD walking is a P2 stretch goal. (D-04)
- Technology stack: React, TypeScript, Vite, Three.js via React Three Fiber, Zustand, CSS Modules with design tokens. Justification in Section 18.
- The contact form is implemented as a Vercel serverless function that emails the owner through his existing free mailbox, with a visible direct-email fallback. (D-12)
- Hosting is the free Vercel Hobby plan, which is restricted to personal, non-commercial use and has monthly caps. Verified 2026-12-20: 100 GB Fast Data Transfer, 1,000,000 function invocations, and 10 GB Fast Origin Transfer included per month, and a team that exceeds limits can be paused. Re-verify at deployment because these terms can change.

---

## 2. Product Vision

### 2.1 Vision statement

Visitors arrive in darkness, watch an original golden sigil rise out of the gloom and a title forged across it, then emerge into a living medieval continent. Within seconds they know who Swapnil Arya is and what he builds. Within minutes they have flown to a landmark, opened a project, and read how it was engineered. Within one click they can download a resume or reach him.

### 2.2 Goals

| ID | Goal | Measure |
|---|---|---|
| G1 | Establish professional and technical credibility. | A visitor can state the owner's role and two projects after 90 seconds. |
| G2 | Deliver a memorable, cohesive cinematic identity. | The opening, the world, and every panel share one palette, type system, and motion language. |
| G3 | Showcase engineering depth. | Every published project dossier explains problem, contribution, architecture, and outcome. |
| G4 | Stay smooth. | Meets the budgets in Section 22 on mid-range laptop hardware. |
| G5 | Stay maintainable and free. | A new project, article, banner, or about entry is one content file. All services are free-tier with no card. |
| G6 | Be accessible and discoverable. | Classic View passes automated accessibility checks; each content item has a crawlable URL and metadata. |

### 2.2.1 Non-goals (initial release)

- A Game of Thrones fan site, lore wiki, or quiz. The fiction is a skin, not the subject.
- Game mechanics: scoring, combat, inventory, quests, avatars, multiplayer.
- Audio of any kind.
- Free-roam walking through the world (P2 stretch).
- A backend, user accounts, comments, or a database. The site is static plus one serverless function for the contact form.
- A visual CMS or admin dashboard. Content is edited as files in the repository.
- Phone-optimised 3D (Phase 9). Phones receive Classic View in the interim.

### 2.3 Audiences and their time budgets

| Persona | Time they give the site | What they need | Path the design must support |
|---|---|---|---|
| Recruiter or talent screener | 60–120 seconds | Name, role, strengths, strongest projects, resume, GitHub, contact. | Home hero → Featured works → Resume or Contact. No 3D skill required. |
| Hiring manager or senior engineer | 5–10 minutes | Evidence of depth: architecture, trade-offs, measurable results, code. | Map or Classic list → project dossier → GitHub or live demo. |
| Peer or collaborator | 5+ minutes | Writing, interests, design work, ways to connect. | Scripts & Scrolls, Banners, Chronicles, Send a Raven. |
| The owner (as editor) | Ongoing | Add or update content quickly and safely. | Edit one content file, run validation, push. |

### 2.4 Design principles

1. **Clarity first, spectacle second.** Identity and navigation are always legible. Atmosphere decorates meaning; it never replaces it.
2. **Fiction is the skin, content is the skeleton.** Fantasy names always carry a plain-language label (the dual-label rule, Section 3.4).
3. **Every element earns its place.** No decorative effect without a stated reason.
4. **Restraint is part of the aesthetic.** Weathered metal, quiet motion, deliberate pacing. No neon glows, no gratuitous particles.
5. **Performance is a feature.** Frame time is designed, not hoped for.
6. **Content is data.** Presentation never contains hard-coded personal facts.
7. **Honesty by construction.** The build rejects unapproved or incomplete content.
8. **Progressive enhancement.** Classic View is the baseline; World View enhances it.
9. **One visual language.** The same tokens drive the intro, the 3D scenes, and the DOM panels.
10. **Reversible choices.** Prefer decisions that keep mobile and future features possible.

---

## 3. Project Identity

### 3.1 Identity table

| Attribute | Value |
|---|---|
| Project name | GAME OF ARIAVIS |
| Owner | Swapnil Arya |
| Repository | `swapnil-portfolio` |
| Host | Vercel Hobby plan, free `*.vercel.app` subdomain (the exact subdomain depends on availability when the project is created) |
| Custom domain | Optional and a separate cost. Not part of the initial release. |
| Working document title for browser tabs | `Swapnil Arya — Game of Ariavis` (confirm wording with the owner) |
| Professional headline, value proposition, introduction | `{{OWNER:headline}}`, `{{OWNER:value_proposition}}`, `{{OWNER:intro}}`. Collect in Phase 5 (Section 27). Never invent. |

### 3.2 Intellectual-property statement

The project takes inspiration from the atmosphere and craft of Game of Thrones. It MUST NOT use HBO artwork, show logos, show typefaces, extracted assets, character names, house names, place names, or sigils. Specifically:

- Do not use terms such as "Westeros", "Stark", "Lannister", "Targaryen", "Iron Throne", "Winter is Coming", "Dracarys", or "Valar".
- Do not use dragons, direwolves, lions, stags, or a throne as emblem motifs.
- Do not reproduce the show's title-card layout, its armillary-sphere intro, or its map-reveal sequence.
- Do not put "Game of Thrones", "HBO", or show-related keywords in metadata, alt text, or SEO copy.
- The footer of Classic View and the credits panel MUST carry this line: *"GAME OF ARIAVIS is an original fantasy setting. It is not affiliated with or endorsed by HBO or the authors of A Song of Ice and Fire."*

### 3.3 Ownership and licensing

The repository SHOULD be public so recruiters can read the code, but written articles and designs remain the owner's copyright. Do not add an open-source licence file at Phase 0. Ask the owner in Phase 8 whether to license the code (for example MIT) and the content separately (for example all rights reserved).

### 3.4 The dual-label rule

Every fantasy name MUST appear alongside a plain-language function label wherever a visitor chooses or reads where they are.

| Fantasy name | Plain label (primary in navigation) | Portfolio function |
|---|---|---|
| The Realm of Ariavis | Home | Landing and introduction |
| The Map of Ariaros | Projects | Technical projects |
| Scripts & Scrolls | Writing | Articles and published content |
| Banners | Designs | Posters and creative work |
| The Chronicles of Ariavis | About | Story, education, skills, experience, resume |
| Send a Raven | Contact | Email, profiles, form |

Navigation shows the plain label as the primary text, the fantasy name as secondary text when space allows, and both in tooltips and accessible names. Page headings show the fantasy name as the heading and the plain label as the subtitle, for example: **The Map of Ariaros** — *Technical Projects*.

---

## 4. Creative Direction

### 4.1 Five creative pillars

| Pillar | Meaning | In practice |
|---|---|---|
| **Cinematic** | Everything feels framed by a camera. | Slow dollies, long lenses, deliberate holds, motion easing that accelerates and settles like a real camera operator's move. |
| **Heraldic** | Identity expressed through crests and banners. | The Sigil of Ariavis, pennants on landmarks, shield-shaped selection frames, engraved dividers. |
| **Authentic materials** | Surfaces look aged and physical. | Hammered gold, bronze, basalt, oiled oak, vellum, wax. Roughness variation and wear, never plastic gloss. |
| **Atmospheric depth** | Space has layers. | Fog banding, aerial perspective, dust motes in light shafts, low sun. |
| **Restraint** | Less, but better. | Few effects, each purposeful. Large calm areas. Content is allowed to breathe. |

### 4.2 Mood and tone of the world

Ancient, weathered, dignified, quietly mystical. The world feels lived in and old, not magical or flashy. There is no spell-casting VFX, no monsters, no glowing runes. The only "magic" is light.

### 4.3 Lighting language

| Principle | Specification |
|---|---|
| Key light | Warm (approximately 3200–4000 K feel), low angle, golden-hour quality. |
| Fill and shadow | Cool, desaturated blue-grey, low intensity (ratio roughly 1:4 to 1:6 against key). |
| Rim light | Gold or amber rim to separate landmarks from backgrounds. |
| Practicals in interiors | Candle, torch, and window light as visible sources with baked or low-cost approximations. |
| Atmosphere | Exponential fog tinted to the time of day; gentle light shafts in interiors. |
| Contrast discipline | Never pure black or pure white in the world. Deep value range is held by the palette in Section 5. |

Time of day per location is defined in Section 8.4. Variety comes from time of day and weather, not from changing the palette.

### 4.4 Camera language

| Rule | Value |
|---|---|
| Hero and aerial shots | Field of view 35–50 degrees (longer lens, compressed depth). |
| Interior shots | Field of view 55–65 degrees. |
| Movement | Dolly, crane (vertical), and orbit. No handheld shake, no whip pans, no spinning. |
| Easing | Ease-in-out with a gentle settle; never linear for camera motion. |
| Speed cap | Camera linear speed is capped so that a flight crossing the full world takes at least 3.0 seconds (Section 17). |
| Composition | Rule of thirds. The primary landmark sits on a third line, never dead centre, except for emblem shots. |
| Depth cues | At least three depth layers in every exterior: foreground element, mid-ground subject, fogged background. |

### 4.5 What to avoid (carried from the brief)

Generic portfolio templates; conventional Bootstrap-style layouts; excessive glowing borders; random gradients; generic AI-dashboard aesthetics; unnecessary glassmorphism; animations without purpose; cheap-looking fantasy graphics; overwhelming interfaces. Rule of thumb: if an element would look at home on a generic SaaS landing page, redesign it.

### 4.6 Authenticity without reproduction

| Take inspiration from | Never reproduce |
|---|---|
| The overall mood: dark, golden, cinematic, metallic. | The show's actual title card, logo, or type. |
| The idea of a map as a living landscape. | The show's map-reveal sequence or its geography. |
| Heraldic traditions in general (banners, crests, wax seals). | Any house sigil or motto from the show. |
| Medieval architecture in general (keeps, towers, walled towns). | Recognisable show locations. |
| Ravens as medieval messengers in general. | Show-specific raven scenes or imagery. |

The world, names, emblem, and geography are original. The lore bible is in Appendix C.

---

## 5. Visual Design Language

All tokens in this section are authoritative defaults. They MUST be implemented once as design tokens (CSS custom properties plus a TypeScript mirror for WebGL) and reused everywhere. Never hard-code a colour, size, duration, or easing in a component.

### 5.1 Colour tokens

| Token | Hex | Role | Contrast and usage notes |
|---|---|---|---|
| `--c-obsidian` | `#0B0A09` | Page background, intro background | Deepest value. Never pure `#000`. |
| `--c-basalt` | `#1A1613` | Panel base on dark | Body text uses `--c-bone` on this. |
| `--c-slate-ash` | `#2A2622` | Raised surfaces, hover fills | |
| `--c-iron` | `#4A443D` | Borders and rules on dark | Decorative only. |
| `--c-ash` | `#8F877B` | Muted text on dark | About 5:1 on basalt. Meets AA for body text. |
| `--c-bone` | `#EDE6D6` | Primary text on dark | Above 12:1 on basalt. |
| `--c-gold` | `#C9A24B` | Primary accent: CTAs, hairlines, active states | About 8:1 on obsidian. Safe for text on dark. |
| `--c-amber` | `#E8B04A` | Highlights, hover, focus ring | |
| `--c-bronze` | `#8C5A2B` | Secondary metal, large shapes | About 3:1 on dark. Never for small text. |
| `--c-parchment` | `#E6D9B8` | Reading surface | |
| `--c-vellum` | `#F2E9D0` | Lightest surface | |
| `--c-ink` | `#2A2118` | Text on parchment | About 10:1 on parchment. |
| `--c-crimson` | `#8E1B1F` | Wax seals, destructive or emphasis fills | Text only on parchment (above 7:1). Never small text on dark. |
| `--c-verdigris` | `#2F6F66` | Informational accent | Fills and large text only. |
| `--c-moss` / `--c-ember` | `#5E7A3A` / `#C8442B` | Success and error states | Always paired with an icon and text, never colour alone. |

Rules: maximum two accent colours visible in any one view (gold plus one of crimson or verdigris). Gradients are allowed only to simulate light on metal or sky; no decorative gradient backgrounds. Contrast MUST meet WCAG 2.2 AA for all text.

### 5.2 Typography

All fonts are open-licence (SIL OFL), self-hosted (for example through Fontsource packages), latin-subset, `font-display: swap`, with the display and body regular weights preloaded. Total font payload before the intro MUST stay under 100 KB gzipped.

| Role | Family | Fallback | Use |
|---|---|---|---|
| Display | Cinzel | `Georgia, "Times New Roman", serif` | Titles, section headings, navigation labels, the intro title. Small caps or uppercase with tracking. |
| Body and long-form | Source Serif 4 (variable) | `Georgia, serif` | Paragraphs, article text, dossier text. |
| Code and data | JetBrains Mono | `ui-monospace, Consolas, monospace` | Code, file paths, stack chips, metrics. |
| Accent (optional, sparing) | IM Fell English (italic) | `Georgia, serif` | Epigraphs and pull quotes in the Chronicles only. |

| Style | Size (desktop) | Line height | Tracking | Notes |
|---|---|---|---|---|
| Display XL | `clamp(3rem, 6vw, 5.5rem)` | 1.05 | 0.08em | Intro title and hero name only. |
| H1 | `clamp(2rem, 3.5vw, 3rem)` | 1.15 | 0.06em | One per route. Cinzel, uppercase. |
| H2 | `1.75rem` | 1.25 | 0.05em | Cinzel. |
| H3 | `1.25rem` | 1.3 | 0.04em | Cinzel. |
| Body | `1.0625rem` (17px) | 1.6 | 0 | Source Serif 4. Minimum body size is 16px anywhere. |
| Long-form | `1.1875rem` (19px) | 1.7 | 0 | Articles. Measure 62–72 characters. |
| Small | `0.875rem` | 1.5 | 0.01em | Metadata. Minimum 14px. |
| Mono | `0.9375rem` | 1.5 | 0 | JetBrains Mono. |

Never use blackletter or decorative faces for running text. Never set body text in all caps. Readability of articles and dossiers overrides theme in every conflict.

### 5.3 Materials

| Material | Use | Implementation guidance |
|---|---|---|
| Hammered gold | Sigil, title letters, UI hairlines | Physically based, metalness 1.0, base `--c-gold`, roughness 0.28–0.42 with low-frequency noise variation, subtle normal detail. |
| Burnished bronze | Secondary metal, ribbons, fittings | Metalness 0.9, base `--c-bronze`, roughness 0.45–0.6. |
| Basalt and masonry | Castles, towers, walls | Low-poly with vertex colour and baked ambient occlusion. Triplanar or a single shared small tileable texture. No per-building texture sets. |
| Oiled oak | Doors, shelves, tables | Shared tileable 512 px texture or procedural grain. |
| Vellum and parchment | Panels, scrolls, reading surface | CSS-generated paper noise (small tileable data-URI or SVG filter). Fibre texture subtle, never distracting. |
| Wax and cloth | Seals, banners, pennants | Flat colour with fresnel edge or simple vertex-displacement sway. |

Textures SHOULD be procedural or tiny tileable files. Large photographic PBR sets are not allowed. Any third-party texture MUST be CC0 or equivalent and listed in `docs/ASSET_LICENSES.md` with source URL, licence, and date retrieved.

### 5.4 Iconography and heraldry

- A custom SVG icon set drawn on a 24-pixel grid with a 1.5-pixel stroke, square caps, and slight chamfered corners to echo engraved metal. Required icons: the six location glyphs (below), GitHub, LinkedIn, email, resume, external link, close, settings, help, search, map, compass, keyboard, and view-mode toggle.
- Brand marks (GitHub, LinkedIn) use their official simple glyphs without modification.
- Six location glyphs, all enclosed in a shared shield-shaped frame:

| Location | Glyph concept |
|---|---|
| Home | A crowned tor (hill) with a keep silhouette. |
| Projects | A folded map with a compass tick and a single flag. |
| Writing | A quill crossed with a scroll. |
| Designs | A swallow-tailed pennant on a pole. |
| About | A tower with a spiral stair hint. |
| Contact | A raven in profile holding a rolled letter. |

### 5.5 The Sigil of Ariavis (original emblem)

The emblem is the project's single most important asset. It MUST be authored as hand-built vector art (SVG paths written by Gemini, no image generator, no traced source), then extruded for the 3D intro.

**Concept.** A circular medallion whose centre is a mountain-gate "A": two rising strokes meeting at an apex above an arched opening, crowned by an eight-pointed star, flanked by swept wing-blades, ringed by a notched dial. A horizontal ribbon crosses the medallion's lower third and carries the title.

**Construction specification (artboard 1000 × 1000, centre at 500, 500)**

| Layer | Geometry |
|---|---|
| Outer ring | Circle, outer radius 470, ring thickness 28. Inner edge carries 48 evenly spaced notches (every fourth is longer) like a dial. |
| Inner ring | Thin ring, radius 420, thickness 6, with eight small diamond studs at the compass points. |
| Mountain-gate "A" | Two strokes rising to an apex near (500, 250) with feet near (330, 720) and (670, 720). Stroke thickness about 70, each stroke faceted into a light and a dark plane. The "crossbar" is replaced by a pointed arched opening whose apex sits near (500, 560), reading as a gate. |
| Star | Eight-pointed star, outer radius about 46, centred near (500, 170), above the apex. |
| Wing-blades | Two mirrored sets of five swept blades, descending in length, springing from the feet of the "A" outward to the inner ring. Symmetric across the vertical axis. |
| Ribbon | Horizontal band, 1300 wide by 150 tall, centred near y = 760, extending beyond the ring on both sides, swallow-tailed ends, a short fold under each end. Carries the title. |

**Acceptance criteria**

- The silhouette is recognisable at 32 pixels (used as the favicon, simplified to the "A" gate plus star).
- Works in single-colour (all gold, all ink, all white) versions.
- Left–right symmetric, with no animal or creature drawn.
- Visually unrelated to any known house sigil or logo.
- Delivered as: full colour SVG, monochrome SVG, favicon-sized simplified SVG, and a 3D-ready single-path-per-layer SVG.

**3D treatment.** Extrude each layer with `ExtrudeGeometry` (depth about 40 units, bevel size about 4, bevel thickness about 6, 3 bevel segments). Combined triangle count SHOULD stay under 40,000. Use the gold and bronze materials from 5.3, with procedurally generated engraving detail (a height map generated from the SVG on a canvas at load time) rather than a shipped texture.

### 5.6 UI component language

| Component | Specification |
|---|---|
| Panels | Two surfaces: *Basalt panel* (dark, for navigation and project dossiers) and *Parchment panel* (light, for long-form reading). A 1-pixel `--c-gold` hairline border at 40 percent opacity, with chamfered corners (cut at 45 degrees, roughly 8 pixels). No outer glow. |
| Buttons | Primary: filled `--c-gold`, ink text, uppercase Cinzel. Secondary: 1-pixel gold outline, gold text. Tertiary: text with gold underline. Minimum hit area 44 × 44 pixels. |
| Focus ring | 2-pixel `--c-amber` outline plus 2-pixel offset, visible on dark and light surfaces. Never removed. |
| Chips | Rectangular, notched corners, JetBrains Mono 13–14 px, used for stack and category tags. |
| Dividers | A hairline with a small centred diamond. |
| Drawers and modals | Drawers slide from the right. Scrim is `--c-obsidian` at 72 percent opacity. No background blur. |
| Tooltips | Basalt, gold hairline, 12–13 px Cinzel small caps. Never the only way to learn a label. |
| Cursor | Standard system cursors only. No custom cursors. |

### 5.7 Motion tokens

| Token | Value | Use |
|---|---|---|
| `--dur-micro` | 120 ms | Hover, press. |
| `--dur-ui` | 240 ms | Menus, chips, tooltips. |
| `--dur-panel` | 320 ms | Drawers, dossiers, lightbox. |
| `--dur-scene` | 1200–3500 ms | Camera flights and door transitions. |
| `--ease-standard` | `cubic-bezier(0.22, 1, 0.36, 1)` | UI entrances. |
| `--ease-cinematic` | `cubic-bezier(0.65, 0, 0.35, 1)` | Camera and scene moves. |
| `--ease-settle` | `cubic-bezier(0.16, 1, 0.3, 1)` | Landing after a move. |

Under `prefers-reduced-motion: reduce`, every duration above 240 ms collapses to a 200 ms opacity crossfade, camera flights become instant cuts with a crossfade, and ambient particles and parallax are disabled.

### 5.8 Layout

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96 pixels.
- Reading column maximum: 68 characters. Dossier maximum width: 1120 px. Drawer width: 42 percent of viewport, clamped to 520–720 px.
- Breakpoints: World View is enabled at 1024 px and wider. Classic View is fully responsive from 320 px upward.
- Use CSS container queries and fluid `clamp()` sizing so panels work unchanged when mobile support arrives.

---

## 6. Opening Animation Storyboard

### 6.1 Purpose and constraints

The opening is a distinct cinematic experience, not a hero animation. It introduces the Sigil, forges the title across it, and carries the visitor into the Realm. It MUST be memorable in about seven seconds, skippable at any time after the first 0.8 seconds, silent, and robust on weaker hardware.

### 6.2 Technical approach

- A dedicated WebGL scene (React Three Fiber) in its own lazy chunk, containing: the extruded Sigil (Section 5.5), the extruded title, three lights, a small ember particle system, a soft radial glow, and a vignette.
- The title is set in Cinzel Bold, extruded shallowly. "GAME OF" is a smaller, widely tracked line above a larger "ARIAVIS" line, both lying on the ribbon. Bake the text to a compact geometry file at build time (SHOULD be under 60 KB) or use a drei `Text3D` typeface JSON. Gemini chooses and records the choice.
- Lighting uses a procedural environment built from emissive strips (for example drei `Lightformer`). Do not download an HDR file.
- Camera: perspective, field of view 40 degrees, starting about 12 units from the Sigil.
- Optional subtle bloom on the title and star only, High tier only. Everything else is handled with materials and light, not post-processing.
- Fallback layers: A) 3D intro (WebGL available, Tier 1 or higher); B) 2D intro (SVG Sigil with CSS mask and opacity animation, about 1.5 seconds) for Tier 0, reduced motion, or WebGL failure; C) static first screen with `<noscript>` content if JavaScript is unavailable.

### 6.3 Storyboard timeline

Total time from first intro frame to Realm visible: about 7.2 seconds. UI chrome is fully ready at about 8.0 seconds.

| Beat | Time (s) | Name | Camera | Light and atmosphere | Sigil and title | UI and notes |
|---|---|---|---|---|---|---|
| B0 | 0.0–0.6 | Darkness | Static, far. | Obsidian field. Vignette only. | Not visible. | Inline CSS gives an obsidian background from the very first paint (no white flash). |
| B1 | 0.0–1.0 | Embers | Static. | About 200 dim ember points drift upward slowly. Almost imperceptible. | Not visible. | Skip control fades in at 0.8 s. |
| B2 | 0.8–2.2 | First light | Begins a slow dolly in (12 → 9 units). | A warm radial glow rises from behind the centre. Key light intensity eases from 0 to about 0.35. | The ring's outline appears as a faint gold rim. | |
| B3 | 1.8–3.4 | The Sigil awakens | Continues dolly. A very slight yaw drift (about ±5 degrees). | A key light sweeps across the medallion from upper left to upper right, producing a travelling specular glint on the metal. | Notches along the ring catch the light in clockwise sequence. The star ignites last. The Sigil rises about 0.6 units into place. | |
| B4 | 3.2–4.8 | The title is forged | Holds near 8 units. | A warm flare passes once across the ribbon. | The ribbon unfurls from the centre outward (about 0.7 s). The letters of ARIAVIS ignite one by one (about 80 ms apart) from hot gold-white emissive down to burnished gold. "GAME OF" fades in about 0.3 s later. | |
| B5 | 4.8–5.6 | The held breath | Imperceptible drift. | Dust motes in the light. | Everything settles. | A small line, "Portfolio of Swapnil Arya", fades in at 5.0 s (14 px, tracked capitals, about 80 percent opacity). Uses the owner's name only. |
| B6 | 5.6–7.2 | Through the gate | Dollies forward through the arched opening of the "A". | Warm light floods the frame. Peak brightness is a pale gold (about `#F6E7B4`), never pure white. The brightening ramps over at least 350 ms, with no flicker. | The Sigil and title pass the camera and exit the frame. | A 400 ms crossfade reveals the Realm at dawn. The camera is already descending from high above the Citadel. |
| B7 | 7.2–8.0 | Arrival | The camera lands at the Realm hero vantage (Section 9). | Dawn light with fog. | | Wayfinder fades in at 7.4 s. Hero text staggers in from 7.7 s. |

### 6.4 Skip, replay, and persistence

- **Skip control:** a visible text button ("Skip intro") at the bottom right, shown from 0.8 s. Also bound to `Esc`, `Space`, and `Enter`. A skip fast-forwards to the Realm with a 400 ms crossfade, completing the Realm handoff properly (never leaving the visitor in a half-state).
- **Play once:** the intro plays on the first visit and records `localStorage["ariavis.intro.v1"]` once it ends or is skipped. Later visits go straight to the Realm.
- **Never repeat on navigation.** Moving between sections, using browser back and forward, or reloading after the flag is set never replays the intro.
- **Deep links skip it.** A visitor arriving directly at a content URL (for example a project dossier) bypasses the intro entirely, and the flag is NOT set, so the root URL still plays it later.
- **Replay:** Settings includes "Replay the Reveal".
- **Never hold the visitor hostage:** if the visitor presses a navigation control during the intro, skip and then navigate.

### 6.5 Loading plan

| Stage | What loads | Budget |
|---|---|---|
| Before first paint | Inline HTML, inline critical CSS, obsidian background, no external requests blocking render. | Under 20 KB. |
| Pre-intro (everything needed to play the intro) | App shell, Three.js and React Three Fiber chunk, Sigil geometry, title geometry, two font files. | Under 700 KB gzipped in total. |
| During the intro (low priority, idle) | Realm scene chunk and assets; shader pre-compilation for Realm materials (use `renderer.compileAsync` where available, otherwise compile in small slices) so that the handoff does not hitch. | Realm scene under 6 MB total. |
| Fail-safe | If the Realm is not ready when B5 ends, extend B5 up to 2.0 seconds with a gentle ember pulse and a hairline progress ring around the Sigil. If still not ready, crossfade to the pre-rendered Realm poster image, then stream the live scene in beneath it. | |

The intro MUST NOT be used to disguise slow loading. The visitor can always skip.

### 6.6 Responsive behaviour

- Size the Sigil to fit `min(viewport width × 0.62, viewport height × 0.78)`. The ribbon and title scale proportionally; letter spacing is recalculated rather than letting text overflow.
- Portrait or narrow viewports (including future mobile) drop the dolly distance and the light-sweep, show the Sigil and title larger relative to the width, and use the 2D fallback below 768 px until Phase 9.
- Tier 1 drops embers to 60 and removes bloom. Tier 2 drops bloom.

### 6.7 Reduced motion and no-WebGL fallback

Under `prefers-reduced-motion`, with Tier 0, or if WebGL fails to initialise: show the 2D SVG Sigil fading in over 600 ms, the title fading in over 400 ms, a 600 ms hold, and a 300 ms fade into the Realm (or Classic View). No camera movement, flash, parallax, or particles.

### 6.8 Photosensitivity safety

No more than one brightening event in the whole sequence. No strobing or flicker. The luminance ramp in B6 lasts at least 350 ms and never reaches pure white. This keeps the sequence well inside WCAG 2.3.1 limits.

### 6.9 Implementation considerations

- Mount one canvas for the intro, then dispose of its geometries, materials, and textures after the handoff. Do not keep intro assets in memory.
- Avoid React state updates inside the render loop. Drive the timeline from a single ref-based clock with named beats so beats can be unit-tested and the skip can jump to the end state.
- No layout shift: the canvas is fixed and full viewport from the start.
- Pre-warm shaders. A frame spike at the B6 handoff is a defect.
- The timeline definition (beat names, times, easing) lives in one data file, `intro.timeline.ts`, so pacing can be tuned without touching components.

### 6.10 Acceptance criteria

- First paint is obsidian within 100 ms of HTML arrival, with no white flash.
- The first intro frame renders within 2.0 seconds on a broadband desktop connection.
- 55 fps or better on the reference machine during the intro (Section 22.1).
- Skip works at any time after 0.8 s and always lands correctly in the Realm.
- The intro never replays on navigation or reload after completion.
- Reduced-motion and no-WebGL fallbacks both work and are covered by automated tests.

---

## 7. Overall User Experience

### 7.1 Two views, one content set

The site has two presentations of exactly the same content.

| | **World View** (immersive) | **Classic View** (fast and accessible) |
|---|---|---|
| Purpose | The cinematic 3D experience. | A conventional, fast, themed layout with no WebGL. |
| Renderer | WebGL canvas plus DOM panels. | DOM only. |
| Default for | Capable desktop browsers, width 1024 px or more, no reduced-motion preference. | Tier 0 devices, width below 1024 px, reduced motion, WebGL failure, or visitor choice. |
| Content components | Shared. | Shared. |
| Navigation | Wayfinder, Compass, in-world hotspots, Council Search. | Wayfinder (collapsing to a menu on narrow screens), Council Search. |
| Switching | The "View" control in the Wayfinder toggles between them at any time and remembers the choice. | |

The two views share routes, content, panels, metadata, and design tokens. Classic View is not a degraded afterthought: it is the baseline, the SEO surface, the accessibility surface, and the mobile experience until Phase 9. It MUST carry the same atmosphere (obsidian background, parchment panels, gold hairlines, Sigil, the Realm poster image) so the identity holds without 3D. (D-02)

### 7.2 Application states

```mermaid
stateDiagram-v2
    [*] --> Boot
    Boot --> Intro: first visit, WebGL ok, root URL
    Boot --> World: returning visit or deep link, WebGL ok
    Boot --> Classic: no WebGL, Tier 0, narrow screen, or saved preference
    Intro --> World: finished or skipped
    Intro --> Classic: fallback triggered
    World --> Classic: visitor toggles, context lost, or sustained low frame rate
    Classic --> World: visitor toggles and device is capable
```

### 7.3 Routes (the URL is the source of truth)

Plain-language slugs are used for clarity and SEO. The fantasy names appear in headings, not URLs. The router drives the world: changing the route moves the camera, and clicking in the world pushes a route, so browser back and forward always work.

| Route | Location | Content |
|---|---|---|
| `/` | The Realm of Ariavis | Home hero. |
| `/projects` | The Map of Ariaros | World map (World View) or project grid (Classic View). |
| `/projects/:slug` | A project landmark | Project dossier. |
| `/writing` | Scripts & Scrolls | Catalogue of entries. |
| `/writing/:slug` | An entry | Reading view. |
| `/designs` | Banners | Gallery. |
| `/designs/:slug` | A design | Lightbox or detail view. |
| `/about` and `/about/:chapter` | The Chronicles of Ariavis | Chapters: `story`, `education`, `skills`, `experience`, `journey`, `resume`. |
| `/contact` | Send a Raven | Contact methods and form. |
| `/credits` | n/a | IP statement, asset licences, acknowledgements. |
| `*` | n/a | Themed 404 with links to every section. |

A direct link to any route MUST work (cold arrival): the camera is placed at the destination station and settles in about 600 ms, with no intro and no flight from the Realm.

### 7.4 Visitor journey

```mermaid
flowchart TD
    A["Arrive at root URL"] --> B{"First visit and WebGL ok?"}
    B -- "yes" --> C["Intro reveal (skippable)"]
    B -- "no" --> D["Classic View home"]
    C --> E["Realm hero: name, role, CTAs"]
    E --> F["Explore My Work: fly to Map"]
    E --> G["View Resume: opens or downloads PDF"]
    E --> H["Contact: Send a Raven"]
    F --> I["Select landmark: Quick Card"]
    I --> J["Open dossier: full project detail"]
    J --> K["GitHub or live demo"]
    E --> L["Wayfinder: jump to any section at any time"]
```

### 7.5 Persistent interface elements

**The Wayfinder (primary navigation, P0).** Always visible once the intro ends. A slim bar fixed at the top.

| Zone | Contents |
|---|---|
| Left | Sigil mark linking Home, plus the wordmark "Swapnil Arya". |
| Centre | Six items in this order: Home, Projects, Writing, Designs, About, Contact. Each shows a shield glyph and the plain label. At 1440 px or wider, the fantasy name appears as a small secondary line. |
| Right | **Resume** (primary button), GitHub icon link, View toggle (World / Classic), Settings. |

Behaviour: the active item gets a gold underline and a filled glyph. Items are real links (`<a>`), keyboard focusable, with visible focus. Hover and focus show a tooltip with the fantasy name and a one-line description. On Classic View narrower than 1024 px the centre zone collapses into a "Menu" button that opens a full-height list; Resume and Contact remain visible outside the menu. In the immersive reading view and the lightbox the bar auto-hides on scroll down and returns on scroll up, on focus, or on `Esc`. It is never removed from the page. Before the intro ends the Wayfinder is hidden.

**The Compass (secondary spatial navigation, P1, World View only).** A circular medallion at the bottom left (about 140 px). It shows a stylised silhouette of Ariaros with six location pips. The current location glows. Clicking a pip navigates there. In the Map view it also shows the camera's viewing wedge. It can be collapsed to a small compass icon and remembers its state.

**Council Search (quick jump, P1).** Opens with `Ctrl+K` or `Cmd+K`, or a visible search icon. A command palette that fuzzy-searches sections, projects, articles, designs, and actions (Download resume, Open GitHub, Switch view). Results come from the build-generated content index. Fully keyboard operable.

**Settings panel (P0).** Quality (Auto, High, Medium, Low), Cinematic transitions (Full, Brisk, Off), Reduce motion (follows the system by default), View (World or Classic), Replay the Reveal, Reset preferences. Preferences persist in `localStorage` with graceful failure.

**Help overlay (P1).** Opens with `?`. Lists keyboard shortcuts and explains how to move around the world.

**Footer and credits.** In Classic View, a footer with the IP statement and links to `/credits`. In World View, a small "Credits" link in Settings.

### 7.6 Overlay model

Overlays (project dossier, reading view, lightbox, Settings, Help, Council Search) are DOM layers above the canvas. Rules:

1. Only one primary overlay is open at a time. Council Search and Help may sit above it.
2. Opening an overlay moves focus into it. Closing returns focus to the element that opened it.
3. `Esc` closes the top overlay, then returns one level (for example from a dossier back to the Map).
4. Overlays that cover most of the viewport reduce canvas work: the 3D render loop drops to a lower frame rate or pauses (Section 22.5).
5. Overlay open and close update the URL so they are shareable.

### 7.7 Loading, empty, and error states

| State | Presentation |
|---|---|
| Initial | Obsidian screen, then the intro. |
| Scene loading | Masked by the door or gate transition. If loading outlasts the mask by more than 1.2 s, show a quiet "Unfurling the map…" indicator (no spinner cliché; a slim gold line filling left to right). |
| Texture loading (banners) | Parchment-coloured placeholder that crossfades into the image. |
| Content absent | A section with no published items is hidden from navigation. Never show "coming soon" cards or lorem ipsum. |
| WebGL context lost | Overlay: "The realm flickers." with buttons *Restore scene* and *Switch to Classic View*. |
| Asset failure | Retry with backoff, then substitute a simple placeholder mesh and log to the console. |
| Unknown URL | Themed 404 with links to all sections. |

---

## 8. World Geography and Navigation

### 8.1 Concept

The world is the continent of **Ariaros**. At its heart, on a high plateau called **Crown Tor**, stands the **Citadel of Ariavis**, the seat of the realm. Four other places lie around it. Technical projects are scattered across the continent's regions as landmarks. All names are original (Appendix C).

### 8.2 Coordinate system and scale

- Three.js convention: +x is east, +z is south, so **north is −z**. Y is up.
- The playable world is a square of **2400 × 2400 world units** centred on the origin. Ocean surrounds it, fading to fog at the edges.
- Crown Tor is at the origin. A stylised "unit" is not a metre; scale is judged visually: the Citadel is about 140 units wide.
- Heights range from about −20 (sea floor near the coast) to about 260 (the highest highland peaks). Crown Tor's plateau is at about 140.

### 8.3 Map

```text
                          N  (−z)
        ┌──────────────────────────────────────────────┐
        │   AURELIAN HIGHLANDS  (AI and ML projects)   │
        │            ▲  ▲        Ashcrag Point         │
        │         ▲  ▲       ▲   [ROOKERY] Contact     │
        │                                              │
        │ IRONWOOD            CROWN TOR       GILT     │
        │ (backend and    [CITADEL] Home      PLAINS   │
        │  systems)       [TOWER] About       (web and │
        │   ░░░░░░                            product) │
 W      │ [ARCHIVE]  ~~~~~~~                 [BANNER   │   E
 (−x)   │ Scripts &  Inkwater                 COURT]   │  (+x)
        │ Scrolls    Lake                     Designs  │
        │                                              │
        │   TINKER'S REACH            SALTGLASS COAST  │
        │   (tools, algorithms)       (data science)   │
        └──────────────────────────────────────────────┘
                          S  (+z)
        Roads: Scribe's Road (Citadel ↔ Archive, west)
               Heraldic Way (Citadel ↔ Banner Court, east)
               Messenger's Path (Citadel ↔ Rookery, north)
               Chronicler's Stair (Citadel ↔ Tower, short)
```

```mermaid
flowchart LR
    R["Realm of Ariavis: Citadel on Crown Tor"]
    T["Tower of Chronicles: About"]
    K["Rookery on Ashcrag Point: Contact"]
    A["Archive of Inkwater: Writing"]
    B["Banner Court of Calderwick: Designs"]
    M["Map of Ariaros: Projects across five regions"]
    R -- "Chronicler's Stair" --- T
    R -- "Messenger's Path" --- K
    R -- "Scribe's Road" --- A
    R -- "Heraldic Way" --- B
    R -- "Mist Rise" --- M
```

### 8.4 Location specifications

| Location | Plain label | Position (x, z) | Terrain | Exterior landmark | Time and weather | Interior scene | Reached by |
|---|---|---|---|---|---|---|---|
| The Realm of Ariavis | Home | (0, 0) | Crown Tor plateau | Citadel of Ariavis | Dawn, gold light, low fog | None (hero terrace station) | Default arrival |
| The Map of Ariaros | Projects | Whole continent | Five regions | Project landmarks | Late afternoon, high clear light | None | Camera rises from Crown Tor |
| Scripts & Scrolls | Writing | (−620, 160) | Wooded lakeshore at Inkwater Lake | Archive of Inkwater, built into a cliff face | Warm midday, soft shade | Great Reading Hall | Scribe's Road, oak door |
| Banners | Designs | (640, 120) | Open plain market town of Calderwick | Banner Court with a gatehouse and a long colonnade | Overcast bright day | Banner Hall (gallery) | Heraldic Way, gate |
| The Chronicles of Ariavis | About | (110, −60) | Crown Tor's eastern shoulder | Tower of Chronicles | Dusk deepening as you climb | Spiral tower with five floors | Chronicler's Stair, tower door |
| Send a Raven | Contact | (−150, −330) | Sea cliff at Ashcrag Point | The Rookery tower | Blue-hour night with moon | Rookery chamber | Messenger's Path, arched window |

### 8.5 Location environments

**The Realm of Ariavis (home).** The default vantage is a terrace on the road below Crown Tor, looking up at the Citadel. Foreground: a stone balustrade and a pennant in light wind. Mid-ground: the Citadel, with a central keep, four towers, and a curtain wall, lit gold from the low sun behind it. Background: layered ridges fading into fog. Subtle motion: pennants, drifting mist, a few birds, chimney smoke. Hotspots (hover outlines): the Tower of Chronicles, the Rookery (distant, north), and signposts for the Archive and the Banner Court. The hero text sits in the lower left third, never covering the Citadel.

**The Map of Ariaros (projects).** The camera rises from Crown Tor into an aerial orbit view above the continent. Five regions, each with a distinct terrain character, hold project landmarks. A "Cartographer's Lens" overlay adds ink-style region names and landmark labels that fade by zoom level.

| Region | Direction | Project theme (editable data) | Terrain character | Landmark archetypes it favours |
|---|---|---|---|---|
| Aurelian Highlands | North | AI and Machine Learning | Snow-dusted peaks, high valleys | observatory, watchtower, ruined abbey |
| Saltglass Coast | South | Data Science | Pale sands, tidal flats, a harbour | lighthouse harbour, shipyard |
| Ironwood | West | Backend and systems | Dense dark forest, rivers | forge, waterwheel mill, bridge fortress |
| Gilt Plains | East | Frontend and full-stack products | Golden farmland, market towns | walled hamlet, windmill grange |
| Tinker's Reach | South-east | Developer tools and algorithms | Rocky hills, quarries | workshop forge, observatory |

Regions are configured in data (Section 19), not hard-coded. Gemini MUST confirm the region taxonomy with the owner when collecting the first projects.

**Scripts & Scrolls: the Archive of Inkwater.** Exterior: a monastery-library carved into a lake-side cliff, with a lantern-lit oak door. Interior (Great Reading Hall): tall shelves along the walls, a central reading table, a rolling ladder, scroll racks, dust motes in window light, warm baked lighting. Entries appear as books and scrolls on shelves grouped by category. A DOM "Catalogue" panel is the primary way to browse and search; the 3D shelves are a visual companion driven by the same data. Opening an entry opens the reading view.

**Banners: the Banner Court of Calderwick.** Exterior: a walled courtyard with a gatehouse and a portcullis. Interior (Banner Hall): a long colonnaded hall. Designs hang as cloth banners or tapestries along the walls, with portrait designs as hanging banners and landscape designs as wall tapestries. The camera moves along a rail with stops, grouped by category into "wings". Selecting a banner opens a full-screen lightbox using the original image, not a 3D texture.

**The Chronicles of Ariavis: the Tower of Chronicles.** Exterior: a slender ancient tower on Crown Tor beside the Citadel. Interior: a spiral stair rising through five chambers. The camera climbs as the visitor moves through chapters; light shifts from dusk gold at the base to deep blue at the top.

| Floor | Chamber | Chapter (route) |
|---|---|---|
| 1 | Scribe's Desk | Story (`/about/story`) |
| 2 | Hall of Learning | Education (`/about/education`) |
| 3 | The Armoury | Technical Arsenal, skills (`/about/skills`) |
| 4 | The War Room | Experience and Achievements (`/about/experience`) |
| 5 | The Long Road | Professional Journey (`/about/journey`) |
| Top | The Lantern Room | Resume (`/about/resume`) |

A floor with no published content is skipped and removed from the stair. The panels on each floor are DOM, not 3D text.

**Send a Raven: the Rookery.** Exterior: a weathered tower on a sea cliff at night, ravens roosting on its parapet, moonlight on the water. Interior: a small stone chamber with a desk, parchment, quill, and a candle. Contact methods appear as large, clearly readable cards (not hidden in the scene). A raven flies away with the letter when the form is sent successfully. The raven is decorative; all contact information is real DOM text.

### 8.6 Travel graph and transitions

Transition styles:

- **Cinematic** (default on the first visit to a location in a session, and for in-world clicks): camera flight plus door or gate mask.
- **Brisk** (repeat visits in the session, or navigation via keyboard, Council Search, or shortcuts): a 600–900 ms crossfade through obsidian with a short arrival settle.
- **Off** (Settings, or reduced motion): instant cut with a 200 ms crossfade.

| From → To | Cinematic technique | Duration | Mask or scene swap |
|---|---|---|---|
| Intro → Realm | Descent from above the Citadel to the terrace. | Section 6 | Light flood. |
| Realm → Map | Crane up and pull back into the aerial orbit. | 2.0–2.6 s | Mist layer parts. Same scene. |
| Map → project landmark | Smooth flight and dolly to a framed view of the landmark. The dossier opens when the camera arrives. | 1.8–3.0 s | None. |
| Landmark → Map | Pull back to the previous Map camera pose. | 1.4–2.0 s | None. |
| Realm or Map → Archive | Follow Scribe's Road, dolly to the oak door, door opens, pass the threshold. | Flight 2.5–3.5 s plus door 1.2–1.6 s | The dark doorway hides the swap to the interior scene. |
| Realm or Map → Banner Court | Follow Heraldic Way, portcullis rises, enter. | Flight 2.5–3.5 s plus gate 1.4–1.8 s | The shadow of the gate hides the swap. |
| Realm or Map → Chronicles | Follow Chronicler's Stair to the tower door. | Flight 1.8–2.5 s plus door 1.2 s | The doorway hides the swap. |
| Realm or Map → Rookery | A raven crosses the frame. The camera follows it through the arched window. | Flight 2.5–3.5 s plus 1.2 s | The window's darkness hides the swap. |
| Interior → another location | Exit through the same door in reverse, then the flight, then the new door. In Brisk mode, a direct obsidian crossfade. | Cinematic 4–6 s, Brisk under 0.9 s | |
| Any → Realm | Exit and rise to the hero terrace, or Brisk crossfade. | | |

Every transition can be interrupted: pressing `Esc`, `Space`, or clicking anywhere jumps to the end state within 250 ms.

### 8.7 Scene residency (memory strategy)

| Scene | Residency |
|---|---|
| Overworld (terrain, sea, roads, Crown Tor, Citadel, region landmarks) | Loaded once after the intro and kept for the session. |
| Interior scenes (Archive, Banner Hall, Tower, Rookery) | Loaded on demand (prefetched on hover or focus of the relevant Wayfinder item, and during idle time after the Realm is ready, unless `Save-Data` is set). **At most one interior is resident at a time.** Dispose of geometries, materials, and textures on exit. |
| Classic View | No 3D scene loaded at all. |

### 8.8 Terrain and world generation guidance

- Terrain is a single height-field mesh (about 256 × 256 cells at High, 192 × 192 at Medium, 128 × 128 at Low), driven by seeded multi-octave noise plus hand-authored masks for Crown Tor, the lake, the coast, and roads. Colour comes from vertex colours (biome by height, slope, and region) plus one shared small tileable detail texture. Ambient occlusion is baked into vertex colours.
- Water: a simple animated plane for the ocean and lake with fresnel tint and foam near shores. No real-time reflections below High.
- Vegetation and rocks: instanced meshes only. Placement uses a seeded Poisson-disk sampler masked by biome and excluded near roads and landmarks.
- Roads: spline ribbons draped over the terrain.
- Determinism: the same seed MUST produce the same world, so screenshots, tests, and poster images are reproducible.
- Landmark authoring: generated by parametric TypeScript builders from modular parts (base, walls, towers, roofs, props, pennants). See Section 10.4.

### 8.9 Navigation summary

| Method | Where | Purpose | Priority |
|---|---|---|---|
| Wayfinder | Every screen | Plain-language direct navigation. | P0 |
| Hero CTAs | Realm | Explore My Work, View Resume, Contact. | P0 |
| In-world hotspots | Realm, Map | Spatial discovery. | P0 |
| Compass | World View | Spatial overview and quick travel. | P1 |
| Council Search | Everywhere | Jump to any item by name. | P1 |
| Keyboard shortcuts | World View | `1`–`6` jump to the six locations; `M` Map; `H` Home; `?` Help; `Esc` back. | P1 |
| Browser back and forward | Everywhere | Always supported via routes. | P0 |

---

## 9. Homepage Specification (The Realm of Ariavis)

### 9.1 Purpose

The landing experience after the intro. In under ten seconds a visitor MUST learn who Swapnil Arya is, what he does, and how to see his work, without interacting with the 3D scene. The scene is the backdrop; the identity text is the foreground.

### 9.2 Content fields

| Field | Source | Rule |
|---|---|---|
| Name | "Swapnil Arya" (confirmed) | Display XL, Cinzel. The page `<h1>`. |
| Professional identity (role line) | `{{OWNER:headline}}` | One line. Never invented. |
| Value proposition | `{{OWNER:value_proposition}}` | One or two sentences, at most 25 words. Specific, no buzzwords. |
| Short introduction | `{{OWNER:intro}}` | At most 60 words. |
| Highlights | `{{OWNER:highlights}}` | Three to six technical strengths chosen by the owner, shown as chips. |
| Featured works | Projects flagged `featured: true`, ordered by `rank` | Up to three, as small cards. |
| Availability note | `{{OWNER:availability}}` (optional) | Only if the owner supplies it. |
| Primary CTA | "Explore My Work" | Goes to `/projects`. |
| Secondary CTA | "View Resume" | Opens the resume PDF. Offers download. Needs `{{OWNER:resume_pdf}}`. |
| Contact option | "Contact" text link plus email icon | Goes to `/contact`. |

### 9.3 Layout (World View, 1920 × 1080 reference)

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ [Sigil] Swapnil Arya      Home Projects Writing Designs About Contact   │
│                                          [Resume] [GitHub] [View] [⚙]    │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  SWAPNIL ARYA                              (Citadel on Crown Tor,        │
│  {role line}                                lit gold, right of centre)   │
│  {value proposition}                                                     │
│  [chip] [chip] [chip]                                                    │
│                                                                          │
│  [ Explore My Work ]  [ View Resume ]  Contact →                         │
│                                                                          │
│  Featured:  [Project A] [Project B] [Project C]        [Compass]         │
└──────────────────────────────────────────────────────────────────────────┘
```

- The text block sits in the left 40 percent and the bottom-left third, never over the Citadel.
- A soft left-edge dark scrim (a functional gradient, maximum 55 percent opacity) guarantees at least 4.5:1 contrast for text over the scene.
- Featured cards show the project name, a one-line summary, and two stack chips. Clicking one flies to its landmark and opens its dossier.

### 9.4 Scene specification

| Aspect | Specification |
|---|---|
| Camera | Terrace vantage, field of view about 42 degrees, aimed so the Citadel sits on the right third line. |
| Light | Dawn. Low sun behind the Citadel, gold rim light, cool blue shadows, exponential fog. |
| Ambient motion | Pennants, mist drift, chimney smoke, a few distant birds. All subtle. |
| Pointer response | Gentle parallax (up to ±2 degrees) from pointer position. Disabled under reduced motion. |
| Hotspots | Tower of Chronicles, Rookery (distant), and road signposts for the Archive and Banner Court. Hover shows an outline and a label with the plain name. Click navigates. |
| Idle cost | The scene MAY drop to 30 fps after 3 seconds without input on Medium and Low tiers. |

### 9.5 Pre-content behaviour

While `{{OWNER:...}}` fields are missing: in development the hero shows clearly marked pending placeholders such as `[PENDING: headline]` in a high-visibility style; in a production build the content gate (Section 19.8) fails the build. Placeholder text MUST never ship as if it were real.

### 9.6 Classic View home

A real landing page, not a stub. Above the fold: the Realm poster as background (Section 9.7), identical hero text, same CTAs. Below, in order: Featured works (three to six cards), Technical strengths (owner-chosen), About snippet with link, Latest writing (only if entries exist), Designs preview (only if designs exist), Contact strip with email and profile links. Sections with no published content are omitted.

### 9.7 Realm poster image

A build script (`scripts/capture-posters`) renders the deterministic Realm scene in headless Chromium and saves AVIF and WebP posters at 640, 1280, and 1920 pixels wide (1920 at most about 150 KB). These serve as the Classic View hero, the LCP element before WebGL is ready, the intro fail-safe, and the Open Graph image source. Posters are generated from the actual scene so they stay in sync and are original.

### 9.8 Acceptance criteria

- Name, role line, and primary CTA are visible and readable without any 3D interaction.
- Hero text contrast is at least 4.5:1 across the entire viewport range tested.
- All CTAs, hotspots, and featured cards are keyboard reachable with visible focus.
- The page is understandable with the canvas absent (Classic View).
- Resume opens in a new tab and a separate explicit download action exists.

---

## 10. Map of Ariaros Specification

### 10.1 Concept

The primary technical showcase and the most distinctive experience. An aerial, explorable continent where each project is a landmark. Visitors can explore, move and zoom the camera, select landmarks, open projects, move between them, and return to the overview.

### 10.2 Camera model (Aerial Orbit)

| Parameter | Value |
|---|---|
| Control | Orbit around a ground target with bounded pan. Implement with a custom or drei camera rig, never unbounded free flight. |
| Polar angle | 28–72 degrees from vertical (never underground, never straight down). |
| Azimuth | Free 360 degrees. A "Reset north" button restores the default heading. |
| Distance | 90 (close to a landmark) to 1,600 (whole continent) units. |
| Pan bounds | ±1,100 units on x and z. |
| Damping | About 0.09, critically damped, frame-rate independent. |
| Mouse | Left drag orbits, right drag or Shift+drag pans, wheel zooms. |
| Keyboard | Arrow keys pan; `Q` and `E` rotate; `+` and `-` zoom; `Tab` cycles landmarks in rank order; `Enter` opens the focused landmark; `Esc` goes back; `R` resets view. |
| Touch (future) | Pointer-event abstraction so one-finger drag, two-finger pinch, and pan can be added in Phase 9 without rewriting. |
| Reset | A visible "Reset view" control. |

### 10.3 Landmark states

| State | Visual | Behaviour |
|---|---|---|
| Idle | Landmark with a pennant in its region colour. | |
| Hover or focus | Warm outline or emissive lift, label tooltip with project name and one-line summary, cursor pointer. | Raycast only on pointer movement, against invisible simplified hit proxies. |
| Selected | Camera framed on it, gold ring on the ground. | URL becomes `/projects/:slug`. Drawer opens. |
| Dimmed | Other regions at about 55 percent brightness while a region filter is active. | |
| Visited (P2) | A small star on the pennant. | Persisted in `localStorage`. |

### 10.4 Landmark system

**Archetype library** (ten, each a parametric builder, not a model file):

`watchtower`, `observatory`, `forge`, `waterwheel-mill`, `lighthouse-harbour`, `bridge-fortress`, `walled-hamlet`, `ruined-abbey`, `windmill-grange`, `shipyard`.

Each archetype is composed from shared modules (base, walls, towers, roofs, props, pennant) and varied by a seeded random derived from the project slug, so every project looks distinct and stable. Each landmark MUST stay at or under 6,000 triangles (3,000 at Tier 1, using a lower detail level), and share materials and a single small texture atlas.

**Placement: slots.** The world defines pre-authored landmark slots per region in data (`world/regions.yaml`). A project's world data is:

```yaml
world:
  region: aurelian-highlands     # required; a region id
  archetype: observatory         # required; one of the ten
  slot: ah-03                    # optional; pins to a slot
  accent: "#C9A24B"              # optional; pennant colour override
```

Resolution order, performed at build time:

1. If `slot` is given and free, use it.
2. Otherwise take the region's next free slot in slot order.
3. If the region's slots are exhausted, place the landmark on a deterministic frontier position (seeded Poisson-disk sampling within the region mask, away from roads and other landmarks).
4. If a region would hold more than 8 landmarks, group the excess into a "settlement" landmark whose card opens a list of its projects (keeps the map legible).

Slots that are not used are not rendered, not labelled, and not visible. There are no empty "coming soon" markers. Build validation fails on duplicate slots, unknown regions, or unknown archetypes. Ideal total: 6 to 24 landmarks.

**Hit proxies.** Each landmark has a simple invisible collider (box or capsule) used for pointer events. Never raycast against full meshes.

### 10.5 Labels, legend, and filters

- **Cartographer's Lens:** a DOM overlay layer, positioned by projecting landmark world positions in a single animation-frame subscription (CSS transforms only, no per-label React re-renders). Region names are large engraved lettering visible at high altitude and fade out as the camera descends. Landmark labels appear at mid zoom, with simple priority-based collision hiding.
- **Region filter chips:** "All" plus one chip per region. Selecting one dims the others and flies the camera to frame that region.
- **Project Index (P0):** a collapsible left panel listing every project with name, one-line summary, and stack chips, grouped by region. Selecting an item flies to its landmark. This is the keyboard-first and scanning-first way to use the Map and MUST exist so that no recruiter has to hunt for landmarks.

### 10.6 Selecting a project

1. Click a landmark, press `Enter` on a focused one, or choose it in the Project Index.
2. The camera flies to a framed view with the landmark in the left 55 percent of the viewport. The right 42 percent is reserved for the drawer.
3. The URL becomes `/projects/:slug`.
4. The Quick Card (Section 11.1) appears in the drawer on arrival, with its content preloaded during the flight.
5. "Open full dossier" expands the drawer to a full-screen dossier (the camera stays parked behind it, rendering at reduced rate).
6. Navigating to the next or previous project (arrow buttons in the drawer, ordered by region then rank) flies to the neighbouring landmark.

### 10.7 Returning to the overview

`Esc`, the "Back to Map" button, the breadcrumb (*Map of Ariaros › Projects › Project name*), and browser back all return to the previous Map camera pose in 1.4–2.0 seconds (or immediately in Brisk and Off modes).

### 10.8 Classic View equivalent

`/projects` shows region filter chips and a card grid (name, one-line summary, stack chips, GitHub, Live). Each card links to `/projects/:slug`. No world is rendered.

### 10.9 Performance considerations

- Terrain, water, and instanced vegetation within the budgets of Section 22.
- At most one shadow-casting directional light, High tier only. Medium and Low use baked lighting and fake blob shadows.
- Instance foliage and rocks. Frustum culling on. Landmark level-of-detail by camera distance.
- Labels: single subscription, transforms only, cap of 24 visible.
- Texture atlas for all landmarks; no per-landmark textures.
- When no input has occurred for 3 seconds on Medium and Low tiers, limit continuous animation to 30 fps.

### 10.10 Acceptance criteria

- A visitor can orbit, zoom, pan, select, open, and return using mouse and using keyboard alone.
- Adding a project file with valid world data makes it appear without any code change.
- With 24 landmarks the Map holds the Section 22 budgets.
- Every project reachable in the 3D map is also reachable in the Project Index and in Classic View.

---

## 11. Individual Project Presentation Specification

### 11.1 Two layers of detail

| Layer | Where | Purpose | Contents |
|---|---|---|---|
| **Quick Card** | Drawer on selection | Understand the project in about 10 seconds. | Name, one-line summary, the owner's role in one line, up to five stack chips, GitHub and Live buttons, "Open full dossier". |
| **Dossier** | Full-screen panel and route | Communicate engineering depth. | All fields below, in the order shown. |

### 11.2 Fields

All 14 requested fields are supported. Fields marked "when present" are omitted cleanly (heading included) if the owner has not supplied them; no "N/A", no placeholders.

| # | Field (as requested) | Data key | Display order | Rule |
|---|---|---|---|---|
| 1 | Project name | `title` | 1 | Required. |
| 2 | Short description | `summary` | 2 | Required. One or two sentences. |
| 8 | Technologies and tools | `stack` | 3 | Required. Grouped chips. Shown in the "At a glance" strip. |
| 12 | GitHub repository | `links.repo` | 4 | Required unless the repository is private; then a stated reason (`links.repoNote`). Button: "View source on GitHub". |
| 13 | Live deployment | `links.live` | 5 | When present. Button: "Open live demo". Never assume one exists. |
| 3 | Problem statement | `problem` | 6 | When present. |
| 4 | Motivation and context | `motivation` | 7 | When present. |
| 5 | My specific contributions | `contributions` | 8 | Required for Showcase depth. First person, specific. |
| 10 | Results and measurable outcomes | `results` | 9 | When present. Every metric carries its measurement context (Section 19.3). |
| 6 | Technical architecture | `architecture` | 10 | When present. Text plus diagram image or SVG. |
| 7 | Methodology | `methodology` | 11 | When present. |
| 9 | Important implementation details | `implementation` | 12 | When present. Supports sub-headings and code excerpts. |
| 11 | Screenshots or demonstrations | `media` | 13 | When present. Image gallery or video link, alt text required. |
| 14 | Additional resources | `resources` | 14 | When present. Labelled links (paper, slides, blog post). |

**Order rationale.** A recruiter scanning the top of the dossier sees identity, stack, links, and the contribution and result summary first. Architecture, methodology, and implementation come below for engineers who want depth. Nothing is hidden behind tabs.

### 11.3 Dossier layout

```text
┌───────────────────────────────────────────────────────────────┐
│ ‹ Back to Map     Map of Ariaros › Projects › {Project}   ✕   │
├───────────────────────────────────────────────────────────────┤
│ {PROJECT NAME}                                                │
│ {summary}                                                     │
│ [View source on GitHub]  [Open live demo]                     │
│ At a glance:  Role · Timeframe · Status · Stack chips         │
├──────────────┬────────────────────────────────────────────────┤
│ In this      │ Problem and motivation                         │
│ project      │ My contributions                               │
│ (sticky      │ Results                                        │
│  section     │ Technical architecture  [diagram]              │
│  nav)        │ Methodology                                    │
│              │ Implementation details                         │
│              │ Screenshots and demos                          │
│              │ Additional resources                           │
│              │ ‹ Previous project            Next project ›   │
└──────────────┴────────────────────────────────────────────────┘
```

### 11.4 Rendering rules

- Long text fields are Markdown, rendered with a restrained, readable type scale (Section 5.2).
- Architecture diagrams are provided as SVG or PNG files. Mermaid MAY be used for diagrams but only if lazy-loaded on routes that contain one, because it is large. Record this in the decision log if used.
- External links: `target="_blank"`, `rel="noopener noreferrer"`, an external-link icon, and screen-reader text "opens in a new tab".
- Images: responsive `srcset`, explicit width and height (no layout shift), lazy loading below the fold, and meaningful alt text.
- Implementation excerpts: syntax-highlighted code blocks with horizontal scroll, never wrapping. Copy button optional.
- Prev and next project links follow the Map ordering.

### 11.5 Depth levels

| Depth | When | Requirements |
|---|---|---|
| **Showcase** | The strongest projects (typically the featured ones). | All applicable fields, especially contributions, results, and architecture. |
| **Compact** | Smaller projects. | Title, summary, stack, links, and contributions. Other fields optional. |

### 11.6 Writing standards for project content

These apply when Gemini helps the owner polish text. Gemini may improve clarity and structure but MUST NOT add claims the owner has not made.

- Contributions are specific and first-person: what the owner designed, built, or decided. If the project was a team effort, say so and state precisely the owner's part.
- Results state the number, the baseline or comparison, and how it was measured. If the owner has no measurements, omit the Results section. Never estimate.
- Avoid vague marketing language ("cutting-edge", "robust", "seamless"). Prefer concrete facts.
- Problem and motivation explain who needed what, and why it mattered, in two to four sentences.

### 11.7 Acceptance criteria

- A recruiter can read the Quick Card and know what the project is, what the owner did, and where the code lives.
- A dossier with only the required fields still looks complete and intentional.
- No dossier ever shows empty headings or placeholder text.
- All external links, images, and code blocks are accessible and responsive.

---

## 12. Scripts & Scrolls Specification

### 12.1 Concept

A showcase of the owner's writing in the setting of an ancient library or royal archive. Reading is the point, so readability always outranks decoration.

### 12.2 Entry fields

| Field | Key | Rule |
|---|---|---|
| Title | `title` | Required. |
| Category | `category` | Required. One primary category. |
| Publication date | `publishedAt` | Required (ISO date). |
| Short description | `summary` | Required. One or two sentences. |
| Cover image | `cover` | Optional, with alt text. |
| Complete written content | Markdown body | Required unless the entry is external-only. |
| External publication link | `externalUrl` | Optional. Required if the body is absent. |

Optional extras: `tags`, `canonicalUrl` (set when the full text lives elsewhere first, so search engines credit the original), `platform` (for example the site where it was published).

### 12.3 Browsing

- **Catalogue panel (primary):** a DOM panel with a search box, category chips, sort (Newest, Oldest, A to Z), and list or grid layout. It works identically in Classic View.
- **3D shelves (visual companion):** categories become shelves or wings; entries become books or scrolls whose spines show the title. Hover lifts a book, click opens the reading view. A filter or search in the Catalogue highlights matching books.
- **Search:** client-side full-text search (for example MiniSearch) over title, summary, tags, and body, using an index built at build time. Results highlight matches.
- A category with no published entries does not appear.

### 12.4 Reading view

| Aspect | Specification |
|---|---|
| Layout | Single centred column, 62–72 characters wide, Source Serif 4 at 19 px, line height 1.7. |
| Surface | Parchment panel (ink on parchment) by default. A dark theme toggle (bone on basalt). The choice persists. |
| Controls | Text size (three steps), theme toggle, copy link, back to Catalogue. |
| Progress | A slim gold line at the top showing reading progress, plus an optional margin bookmark ribbon, and an estimated reading time at the start. |
| Structure | Table of contents shown when the article has three or more headings. Heading anchors. |
| Content | Code blocks, images with captions, blockquotes, lists, and footnotes rendered cleanly. |
| External entries | If an external link exists, show a prominent "Read on {platform}" button. If there is no body, the entry shows its summary and that button only; no empty reading view. |
| Print | A clean print stylesheet hides chrome and the theme background. |
| Resume reading (P2) | Remember the scroll position per article. |

### 12.5 Extensibility

Adding an article means adding one Markdown file with frontmatter under `content/writing/`. The Catalogue, the shelves, the search index, the sitemap, and the routes update at build time.

### 12.6 Integrity rules

Gemini MUST NOT write articles or attribute writing to the owner. It may proofread supplied text, and only with the owner's approval of each change. Titles, categories, dates, and text come from the owner.

### 12.7 Acceptance criteria

- The reading view passes a manual readability review: comfortable measure, contrast, and size at 100 and 200 percent zoom.
- Search and filter work with the keyboard and in Classic View.
- Each article has its own crawlable URL with title, description, and Article metadata.
- Adding a valid Markdown file produces a working entry with no code changes.

---

## 13. Banners Specification

### 13.1 Concept

An exhibition of the owner's graphic design and creative work, presented as banners and tapestries hanging through a medieval hall. The designs themselves are the content; the hall frames them and never competes with them.

### 13.2 Entry fields

| Field | Key | Rule |
|---|---|---|
| Design title | `title` | Required. |
| Description | `description` | Required. One to three sentences. |
| Original image | `image` | Required. Supplied by the owner. |
| Alt text | `alt` | Required. A meaningful description for assistive technology. |
| Canva project or editing URL | `canva.url` plus `canva.linkType` | Optional. `linkType` is one of `view`, `edit`, `template`. See 13.7. |
| Published URL | `publishedUrl` | Optional. Where the design was actually used or posted. |
| Event or project context | `context` | Optional but encouraged (for example the event it was made for). |
| Category | `category` | Required. |
| Creation date | `createdAt` | Optional. |

Image width and height are read at build time. Orientation (portrait, landscape, square) is derived automatically.

### 13.3 Structure of the hall

- **Wings** correspond to categories. Each wing is a section of the hall with a sign naming the category.
- The camera moves on an interior rail along the hall with **stops** every few banners. Mouse wheel moves smoothly along the rail with damping and gentle snapping to stops. Left and right arrow keys move to the previous or next stop. A "Wing" selector jumps to a category.
- Portrait designs hang as **banners** from beams. Landscape designs hang as **tapestries** on walls. Square designs hang as framed panels.
- A DOM "Index" panel lists every design with a thumbnail, title, and category, with filter chips. It works identically in Classic View.

### 13.4 Rendering rules

| Aspect | Specification |
|---|---|
| Banner mesh | Subdivided plane (about 16 × 24 segments) with a light vertex-shader sway at Tier 2 and above. Static at Tier 1. |
| Textures | Thumbnails of about 512 px width, WebP or AVIF (KTX2 optional), generated at build time. Mipmapped. |
| Lazy loading | Load textures only for banners within three stops of the camera. At most 24 banner textures are resident. Dispose when out of range. |
| Placeholder | Parchment-coloured plane that crossfades to the image. |
| Scale | Banners keep the true aspect ratio of the design. Never stretch or crop the artwork. |
| Colour | Use sRGB colour space for textures so colours match the original. |

### 13.5 Lightbox (full-screen preview)

Opening a banner opens a full-screen lightbox using an optimised version of the **original image** (never the 3D texture). Required behaviour:

- Zoom with wheel, pinch (future), double-click, and `+` / `-`. Pan by dragging. `0` resets.
- Next and previous with arrow keys and buttons. Adjacent images preload.
- Metadata panel: title, description, category, context, date, and links ("Open in Canva", "View published design"). Links only appear when supplied.
- Opens from the banner's screen position with a 320 ms expand (FLIP). Falls back to a fade under reduced motion.
- Focus is trapped inside while open; `Esc` closes and returns focus to the originating element.
- Each design has a route (`/designs/:slug`) so it can be shared.

### 13.6 Classic View equivalent

A responsive grid with preserved aspect ratios, category filter chips, and the same lightbox.

### 13.7 Image pipeline and Canva link safety

- The owner supplies original images. The build produces responsive sizes (for example 480, 960, 1600, and 2400 pixels wide) in AVIF and WebP using free build tools (Section 18). Source images SHOULD be 5 MB or smaller. Avoid Git LFS unless truly necessary, because its free quota is small.
- **Canva edit links are sensitive.** A Canva link with edit permission can let anyone who has it modify the owner's design. Before publishing any link with `linkType: edit`, Gemini MUST tell the owner this and obtain explicit confirmation. Prefer a view-only link, a published-design link, or a template link. The UI label is neutral ("Open in Canva").
- Never fabricate links. If a Canva or published URL is not supplied, no button is shown.

### 13.8 Acceptance criteria

- Adding an image plus a metadata file adds a banner to the hall, the Index, and Classic View with no code change.
- The 3D hall never exceeds 24 resident banner textures.
- Original artwork proportions and colours are preserved in the lightbox.
- Lightbox is fully keyboard operable and trapped correctly.

---

## 14. The Chronicles of Ariavis Specification

### 14.1 Concept

The About section: background, journey, technical interests, education, experience, and aspirations. It lives in the Tower of Chronicles in World View and on a single scrolling page in Classic View. Presentation is fantasy-flavoured; readability and facts come first.

### 14.2 Chapters and data

All content is owner-supplied (Section 27). Chapters with no published content are omitted from the tower and the navigation.

| Chapter | Route | Fields |
|---|---|---|
| My Story | `/about/story` | Short professional introduction in the owner's words (`story`, Markdown, at most about 250 words), optional portrait image with alt text. |
| Education | `/about/education` | Institution, degree and programme, dates, location (optional), grade or GPA (only if the owner wishes), relevant coursework (optional). |
| Technical Arsenal | `/about/skills` | Skills grouped by category. See 14.3. |
| Experience and Achievements | `/about/experience` | Items typed as `internship`, `position`, `leadership`, `competition`, `certification`, or `achievement`. Each has title, organisation, dates, and factual bullet points. |
| Professional Journey | `/about/journey` | Optional timeline generated from dated items. See 14.4. |
| Resume | `/about/resume` | See 14.5. |

### 14.3 Technical Arsenal rules

- Categories are the owner's to confirm. Suggested starting categories: Programming languages, AI and Machine Learning, Data Science, Backend Development, Frontend Development, Databases, Developer Tools, Other competencies.
- **Only include skills the owner provides or verifies.**
- **No proficiency bars, percentages, star ratings, or "level" meters.** They are subjective and unverifiable. Group skills by category and show them as chips.
- **Evidence links (computed):** each skill chip shows a count of published projects that list it in their stack, linking to those projects. A skill the owner lists with no matching project simply has no link. This supports credibility without inventing anything.
- Provide an owner-chosen "Core strengths" shortlist (three to six items) reused on the Realm hero.

### 14.4 Professional Journey (optional)

A vertical timeline built automatically from items that carry dates: education, experience, achievements, and optionally project start dates. Items without dates are excluded. Entries link to their detail. In the tower, this is floor 5. If fewer than three dated items exist, omit the chapter.

### 14.5 Resume

- A prominent block on the Resume chapter, in the Wayfinder as a primary button on every screen, in the Realm hero, and in Send a Raven.
- Actions: **View** (opens the PDF in a new tab) and **Download** (explicit download with a sensible filename such as `Swapnil-Arya-Resume.pdf`).
- Shows a "Last updated" date taken from content data.
- The PDF is supplied by the owner and stored in `public/`. Gemini MUST ask the owner which contact details the PDF reveals (phone, address) and whether they are happy for them to be public.
- Never generate a resume. Gemini may only offer to review text the owner supplies.

### 14.6 Integrity rules

Never fabricate or embellish qualifications, positions, achievements, dates, or grades. Where the owner provides a fact, present it as written, lightly edited for clarity only with approval. Clearly distinguish confirmed information from missing information in the content ledger (Section 27).

### 14.7 Acceptance criteria

- Every chapter is reachable via direct route and the Wayfinder's About item.
- Classic View shows all chapters on one page with a sticky chapter nav.
- No skill, role, or credential appears that the owner did not supply.
- Resume view and download both work on the deployed site.

---

## 15. Send a Raven Specification

### 15.1 Concept

The contact section, themed as royal correspondence sent by raven. The theme is decoration. Contact information is real, large, and immediately readable DOM text.

### 15.2 Contact methods (owner-supplied)

| Item | Rule |
|---|---|
| Email | `{{OWNER:email}}`. Shown prominently with a Copy button and a `mailto:` link. |
| GitHub | `{{OWNER:github_url}}`. |
| LinkedIn | `{{OWNER:linkedin_url}}`. |
| Other profiles | Any additional professional profiles the owner provides, each with label and URL. |
| Resume | Download and view buttons. |
| Contact form | Optional (see 15.4). |

Links appear only when supplied. Never invent a profile or guess a URL.

### 15.3 Layout

Left: large contact cards (email first, then GitHub, LinkedIn, others, resume). Right: "Write a letter", the form. In World View the Rookery chamber is the backdrop; the cards and form are DOM panels over it. On narrow screens they stack with the email first.

### 15.4 The form (functional, zero-cost)

The form is optional but, if built, MUST really deliver messages. A decorative form is not acceptable.

| Field | Rule |
|---|---|
| Name | Required, 2–80 characters. |
| Email | Required, valid format. |
| Subject | Optional, up to 120 characters. |
| Message | Required, 10–4,000 characters. |
| Honeypot | A hidden field that real users never fill. |

States: idle, validating (inline, field-level, associated with the input through `aria-describedby`), sending (button disabled with a status message), success ("Your raven has flown" plus the raven animation, and a note that the message went to the owner's inbox), failure (a clear error with the direct email address as the fallback). Use `aria-live="polite"` for status changes. The form never claims success unless the server confirmed it.

Privacy: state plainly that the message is emailed to the owner and not stored on the site. No tracking, no cookies.

### 15.5 Delivery options (choose one, record the decision)

| Option | Cost | Pros | Cons | Verdict |
|---|---|---|---|---|
| **A. Vercel serverless function plus the owner's existing free mailbox over SMTP** (using a small mail library, with an app-specific password stored as a Vercel environment variable) | Free within Hobby limits (1,000,000 function invocations a month at verification time) | No extra account; full control; no third-party branding; secrets stay server-side. | Requires the owner to enable 2-Step Verification and create an app password; owner must keep the secret private. Mailbox providers may change their rules. | **Recommended default (D-12).** |
| B. A free-tier hosted form endpoint | Free with monthly submission caps | No server code. | A third party handles messages; caps and branding vary; terms change. | Acceptable fallback. Verify current free-tier terms and that no card is needed. |
| C. A transactional email API free tier | Free with caps | Good deliverability. | Another account, an API key, and a risk of drifting into paid use. Needs explicit owner approval because the brief forbids paid email services. | Only with owner approval. |

Whichever is used, always show the direct email address beside the form as a fallback.

### 15.6 Spam and abuse protection (free)

Honeypot field; a minimum time between page load and submit (at least 3 seconds); strict server-side validation and size limits; same-origin check; no logging of message content; optionally a free, privacy-friendly challenge service if abuse appears (verify it is still free and card-free before adopting). Note that in-memory rate limiting on serverless is unreliable; do not claim it as protection.

### 15.7 Email exposure

Render the email address at runtime from encoded parts so naive scrapers do not find it in static HTML, while keeping it visible, selectable, and announced correctly by screen readers. Do not include the email in structured data or the static HTML snapshot. Provide an obfuscated text version ("name [at] domain [dot] com") inside `<noscript>`.

### 15.8 Verification requirement

Phase 8 is not complete until a real message has been submitted through the **deployed** form and the owner confirms it arrived in their inbox. Also test the failure path by temporarily breaking the endpoint in a preview deployment.

### 15.9 Acceptance criteria

- Contact methods are visible without scrolling on a 1080p screen.
- The form works end to end, handles failure honestly, and is fully accessible.
- No secret appears in the repository, client bundle, or browser.

---

## 16. Recruiter-First Information Architecture

### 16.1 The 90-second test

A first-time visitor MUST be able to answer each question within the stated clicks, without exploring the 3D world.

| Question | Where it is answered | Clicks from any page |
|---|---|---|
| Who is this person? | Realm hero (name and role) | 0–1 |
| What do they do? | Realm hero value proposition | 0–1 |
| What are their technical strengths? | Hero highlights; About → Technical Arsenal | 1 |
| What are their strongest projects? | Hero featured works; Projects page | 1 |
| What did they personally build? | Project dossier, "My contributions" | 2 |
| Where is the code? | GitHub in Wayfinder; project GitHub buttons | 1 |
| Where is the resume? | Wayfinder "Resume" button | 1 |
| Education? | About → Education | 1–2 |
| Experience? | About → Experience | 1–2 |
| How do I contact them? | Wayfinder "Contact"; hero contact link | 1 |

### 16.2 Rules

1. **No hidden essentials.** Nothing in the table above lives only inside the 3D scene or behind a hover.
2. **Plain labels.** Navigation uses plain function labels (Section 3.4).
3. **Scannable structure.** Short paragraphs, "At a glance" strips, stack chips, and clear headings. Each project opens with identity, stack, links, and contribution.
4. **Concrete language.** Technical contributions and outcomes, not marketing phrases.
5. **Always a way out.** Every immersive moment has a visible skip, back, or exit.
6. **No obligations.** Visitors are never required to explore, scroll through the world, or complete a mini-game.
7. **No scroll hijacking** in Classic View or reading views. Scrolling there is native.
8. **No tiny text.** Minimum 14 px for metadata, 16 px for body.

### 16.3 CTA inventory

| CTA | Label | Appears in | Target |
|---|---|---|---|
| Primary | Explore My Work | Realm hero | `/projects` |
| Secondary | View Resume | Realm hero, Wayfinder (button), Chronicles, Send a Raven | Resume PDF (new tab), with a Download action |
| Contact | Contact | Realm hero, Wayfinder | `/contact` |
| Code | View source on GitHub | Wayfinder icon, every dossier | Owner's GitHub |
| Demo | Open live demo | Dossiers with a live URL | Live site |

---

## 17. Interaction and Animation Specification

### 17.1 Philosophy

Smoothness first, sophistication second. The effects below are possibilities, not a checklist. Each is rated; Gemini MUST NOT implement effects rated Defer or Reject without a decision record.

### 17.2 Effect decisions

| Effect (from the brief) | Decision | Notes |
|---|---|---|
| Smooth camera movement | **P0 adopt** | Damped, interruptible, frame-rate independent. |
| Scroll-triggered transitions | **Limited adopt** | Wheel moves along rails in the Banner Hall and ascends the Tower. Native scroll everywhere else. No scroll hijacking. |
| Interactive landmarks | **P0 adopt** | Hover outline and label, click to open. |
| Cinematic location transitions | **P0 adopt** | Section 8.6. |
| Subtle environmental movement | **P0 adopt, minimal** | Pennants, water, mist drift, birds. |
| Animated particles | **P1 adopt, small** | Intro embers (about 200). Dust motes in interiors (about 150). Tier-scaled. |
| Hover interactions | **P0 adopt** | 120 ms feedback. |
| Parchment unfolding | **P1 adopt** | A 400 ms clip-path reveal when the reading view opens. Reduced motion: fade. |
| Castle gates opening | **P0 adopt** | Doors, portcullis, and window passes double as load masks (Section 8.6). |
| Smooth modal transitions | **P0 adopt** | 320 ms drawer, dossier, and lightbox transitions. |
| Free-roam walking | **P2 defer** | Needs collision, controls tuning, and mobile alternatives. |
| Pointer parallax | **Adopt, hero only** | Small amplitude. Disabled under reduced motion. |
| Post-processing beyond bloom on the intro | **Reject** | Budget and clarity. |
| Rain, snow, lightning | **Reject** | Unneeded weather cost. |
| Custom cursor | **Reject** | Accessibility and distraction. |

### 17.3 Camera rig

One `CameraRig` owns the camera for the entire app. It has four modes.

```mermaid
stateDiagram-v2
    [*] --> Stationed: Realm arrival
    Stationed --> Flight: route change
    Orbit --> Flight: select landmark or navigate
    Flight --> Orbit: arrive at Map
    Flight --> Stationed: arrive at an exterior station
    Flight --> Rail: pass through a door
    Rail --> Flight: exit or navigate
```

| Mode | Used for | Input |
|---|---|---|
| **Stationed** (first-person look-around) | Realm terrace, location exteriors, Rookery chamber | Drag or pointer movement to look within limits; wheel moves a small dolly. |
| **Orbit** | The Map | Section 10.2. |
| **Flight** | Any transition | No input except skip. |
| **Rail** | Archive, Banner Hall, Tower interiors | Wheel, arrows, and clicks move along a rail with stops. |

**Stationed limits:** yaw ±35 degrees from the home heading, pitch ±15 degrees, dolly ±3 units, field of view 55–65 degrees for interiors and 35–50 for exteriors. No head bob. This delivers the first-person feeling without free walking. (D-04)

**Flight planner.** Flights follow a Catmull-Rom spline through waypoints for both the camera position and the look-at target. Duration is `clamp(1.2 + distance / 500, 1.8, 3.5)` seconds. Use the cinematic easing token. A flight may be interrupted and jumps to its end state within 250 ms.

**Interiors (rails).**

| Interior | Rail | Stops |
|---|---|---|
| Great Reading Hall | A short path from the door to the central table and along the shelf wings. | Entrance, central table, one stop per shelf wing. |
| Banner Hall | A long straight path down the hall. | One per three or four banners; wings at section signs. |
| Tower of Chronicles | A spiral ascending path. | One per floor with published content, plus the Lantern Room. |
| Rookery chamber | None (Stationed). | One desk station facing the window. |

### 17.4 Panels and overlays

| Element | Motion |
|---|---|
| Drawer | Slides in from the right, 320 ms, standard ease. |
| Dossier expand | The drawer grows to full screen, 320 ms. |
| Reading view | Parchment unfold, 400 ms (clip-path), then content fades in. |
| Lightbox | Expands from the thumbnail origin, 320 ms. |
| Tooltips | 120 ms fade. |
| Council Search and Help | 240 ms fade and slight rise. |

### 17.5 Performance rules for animation

- One render loop. All world animation runs through it with delta-time scaling.
- No object or vector allocations inside per-frame code. Reuse temporary objects.
- Keep React state out of the frame loop. Use refs and the store's transient subscriptions.
- Animate transforms and opacity in the DOM. Never animate layout properties such as width, height, or top.
- Pause or throttle rendering when an overlay covers the canvas, when the tab is hidden, and after idle (Section 22.5).
- Use frame-rate-independent damping, not per-frame multipliers.

### 17.6 Input arbitration

DOM overlays capture pointer and keyboard events when open; the canvas ignores them. The canvas only handles events when no overlay is open. Wheel events over overlays scroll the overlay, never the camera.

### 17.7 Reduced motion

If `prefers-reduced-motion: reduce` or the Settings option is on: no camera flights (cut with a 200 ms crossfade), no parallax, no particles, no sway, no parchment unfolding (fade), no auto-playing loops. The world is still explorable by direct selection.

### 17.8 Acceptance criteria

- Every animation is interruptible, and no input is ever blocked for more than about 3.5 seconds.
- Frame time stays within budget during every transition (Section 22).
- Reduced-motion mode removes all non-essential motion and still allows full navigation.

---

## 18. Technical Architecture Recommendations

This section recommends an architecture and justifies it, as the brief requires. Gemini SHOULD adopt it, and MAY refine details by recording a decision (`docs/DECISIONS.md`). Replacing a core choice (framework, 3D library, hosting) requires the owner's approval.

### 18.1 Architectural principles

1. **Two layers over one content model.** A semantic DOM layer (content, navigation, SEO, accessibility) and an optional WebGL layer (the world). Every portfolio item exists as real DOM content at a real URL. The 3D world is a presentation of that content, never the only home for it. (D-01)
2. **Content is data.** Components render typed content; they never contain personal facts.
3. **Procedural first.** The world, landmarks, emblem, and textures are generated from code and vector art where possible, keeping payloads tiny and licensing clean. (D-05)
4. **Budgeted rendering.** Triangle, draw-call, texture, and download budgets are enforced (Section 22), not aspirational.
5. **Lazy by default.** Heavy code and assets load on demand and are disposed when no longer needed.
6. **URL as state.** Location and overlay are derived from the route.
7. **Fail soft.** Any 3D failure degrades to Classic View.

### 18.2 Recommended stack

| Concern | Recommendation | Why | Considered and not chosen |
|---|---|---|---|
| Language | TypeScript (strict) | Typed content schemas and 3D math catch errors early. | Plain JavaScript. |
| Build tool | Vite | Fast, simple static output for Vercel, great code splitting and glob imports for content. | Next.js: powerful but adds server concepts and client-only complications for a canvas-heavy static site. Astro: excellent for content, but cross-island world state adds friction. |
| UI library | React (a current stable release compatible with the chosen React Three Fiber version; verify at install) | Best fit with React Three Fiber and a component-driven UI. | Vue or Svelte: fewer 3D integrations. |
| 3D | Three.js with React Three Fiber and drei helpers; `maath` for damping; optionally a post-processing library for the intro bloom only | Declarative scenes, huge ecosystem, free, MIT. WebGL2 is universally supported. | Babylon.js: capable but heavier and a separate ecosystem. WebGPU: not yet a safe baseline. Unity or Unreal export: very large payloads. Spline: external dependency and runtime limits. |
| State | Zustand | Tiny, supports transient subscriptions for the frame loop. | Redux: unnecessary weight. |
| Routing | React Router | Mature, supports nested routes and lazy loading. | Hand-rolled router: avoidable work. |
| DOM animation | Motion (the MIT-licensed library formerly known as Framer Motion) plus CSS | Declarative UI transitions. | GSAP: see note below. |
| Camera and timelines | Custom `CameraRig` plus `maath` damping and Catmull-Rom splines; a small timeline helper for the intro | Full control and no extra dependency. | Theatre.js: optional later if authoring tools become valuable. |
| Styling | CSS Modules plus design tokens as CSS custom properties | Bespoke identity; no utility-class look; scoped; zero runtime. | Tailwind: fast, but biases toward a generic look and loose token discipline. |
| Content | Markdown with YAML frontmatter and YAML data files, validated with Zod | Owner-editable, diff-friendly, no CMS cost. | A headless CMS: recurring-cost and account risk. |
| Markdown rendering | `react-markdown` with GitHub-flavoured Markdown, heading slugs, and a light syntax highlighter | Safe, small. | MDX: not needed. |
| Search | MiniSearch (index built at build time) | Tiny, fast, offline. | Hosted search: forbidden by cost and privacy. |
| Images | `sharp` in a build script (or `vite-imagetools`) producing AVIF and WebP | Free, no metered service. | Vercel's metered image optimisation: avoid. |
| Fonts | Fontsource packages (self-hosted OFL fonts) | No third-party requests, privacy-safe. | Google Fonts CDN: extra request and privacy surface. |
| Contact | Vercel Function in Node with a mail library | Section 15.5. | |
| Testing | Vitest, Testing Library, Playwright, axe-core, Lighthouse CI | Section 24. | |
| Quality | ESLint, Prettier, TypeScript strict, `npm audit` | | |
| CI | GitHub Actions | Free for public repositories; limited minutes for private ones. | |
| Package manager | npm | Simplest on Windows. Commit the lockfile. | |

**GSAP note.** Verified on 2026-12-20: GSAP and all of its former paid plugins are free to use, including commercially, under GreenSock's "standard no charge" licence, which is a proprietary licence (not open source) that the owner of GSAP may amend, and which prohibits use in tools that compete with Webflow's visual animation builders. It is therefore permitted but not preferred. Use Motion and the custom rig by default. Adopt GSAP only if it materially simplifies the intro timeline, and then record a decision and re-read the licence.

**Version policy.** Do not install packages from memory of "latest" versions. At install time, check each package's current stable version and its compatibility with the others (especially React with React Three Fiber and drei), then record the exact versions in `docs/DECISIONS.md`. Commit the lockfile.

### 18.3 Layered architecture

```mermaid
flowchart TD
    subgraph Content["Content layer: files in the repo"]
        C1["Markdown and YAML content"]
        C2["Schemas: Zod"]
    end
    subgraph Build["Build pipeline"]
        B1["Validate and gate content"]
        B2["Compile manifest, search index, routes, sitemap"]
        B3["Optimise images"]
        B4["Capture poster images"]
        B5["Prerender route HTML"]
    end
    subgraph App["Application"]
        A1["App shell: router, providers, error boundaries"]
        A2["Stores: view, quality, transitions, overlays"]
        subgraph Views["Views"]
            V1["Classic View: DOM only"]
            V2["World View: canvas plus DOM panels"]
        end
        U["Shared UI and feature components"]
    end
    subgraph Engine["World engine, lazy loaded"]
        E1["CameraRig and flight planner"]
        E2["Overworld: terrain, water, landmarks"]
        E3["Interiors: archive, banner hall, tower, rookery"]
        E4["Quality tiers and performance monitor"]
    end
    C1 --> B1
    C2 --> B1
    B1 --> B2 --> A1
    B3 --> A1
    B4 --> A1
    B2 --> B5
    A1 --> A2 --> Views
    V1 --> U
    V2 --> U
    V2 --> Engine
```

### 18.4 Repository structure (created in Phase 1, not Phase 0)

```text
swapnil-portfolio/
├─ .github/workflows/ci.yml
├─ docs/
│  ├─ GAME_OF_ARIAVIS_MASTER_BLUEPRINT.md   (this file)
│  ├─ PROJECT_STATE.md      current phase, open questions, next step
│  ├─ CONTENT_LEDGER.md     provided / verified / missing / awaiting approval
│  ├─ DECISIONS.md          architecture and creative decision records
│  └─ ASSET_LICENSES.md     every third-party asset, source, licence, date
├─ content/
│  ├─ site.yaml             identity, nav labels, hero fields, links, SEO defaults
│  ├─ about/                story.md, education.yaml, skills.yaml, experience.yaml, resume.yaml
│  ├─ projects/<slug>/      index.md plus assets/
│  ├─ writing/<slug>.md     plus optional cover image
│  ├─ designs/<slug>.yaml   plus the image file
│  └─ world/                regions.yaml, slots.yaml
├─ api/contact.ts           Vercel Function for the contact form
├─ public/                  favicon, resume PDF, generated posters and OG images
├─ scripts/                 validate-content, build-content, build-images, capture-posters, build-sitemap
├─ src/
│  ├─ app/                  App, routes, providers, error boundaries
│  ├─ core/                 config, tokens, stores, quality tiers, route-to-world sync
│  ├─ content/              schemas, loaders, generated modules
│  ├─ ui/                   Button, Chip, Panel, Drawer, Lightbox, Tooltip, Icon,
│  │                        Wayfinder, Compass, CouncilSearch, Settings, Help
│  ├─ features/             projects, writing, designs, about, contact
│  ├─ views/                classic/, world/
│  ├─ world/                engine/ (CameraRig, flight, rails, picking, quality),
│  │                        scenes/ (intro, overworld, archive, banner-hall, tower, rookery),
│  │                        generators/ (terrain, landmarks, emblem, vegetation),
│  │                        materials/, shaders/
│  └─ styles/               tokens.css, fonts.css, global.css
├─ tests/                   unit/ and e2e/
├─ index.html, vite.config.ts, tsconfig.json, vercel.json, package.json
```

### 18.5 State management

| Store | Holds | Notes |
|---|---|---|
| `useViewStore` | `mode` (`intro`, `world`, `classic`), saved preference, capability flags | Persisted preference only. |
| `useQualityStore` | Tier (0–3), user override, measured performance | Auto-adjusts, see Section 22.3. |
| `useWorldStore` | Current location, camera mode, transition state, selected landmark | Read in the frame loop through `getState()` or transient subscriptions, never through re-rendering selectors. |
| `useOverlayStore` | Open overlay and its payload | Mirrors the URL. |
| `usePrefsStore` | Settings (transitions, reduced motion, text size, reading theme) | Persisted with safe `localStorage` access. |

The router is the source of truth for location and overlay. A `RouteToWorld` adapter translates route changes into camera plans and scene loads.

### 18.6 Rendering architecture

- One persistent `<Canvas>` for the World View, using the default WebGL2 renderer. The intro uses its own short-lived canvas.
- Scenes are lazy components behind `Suspense`. A scene transition mounts the target scene during the door mask, then unmounts the previous interior.
- Use `frameloop="always"` during motion and input, and switch to demand rendering (or a 30 fps cap) when idle or when an overlay covers the view.
- Renderer settings: sRGB output, ACES filmic tone mapping, device pixel ratio capped by tier, no MSAA at Low, `powerPreference: "high-performance"`.
- Error boundaries wrap the canvas and each scene. On failure, show the "realm flickers" overlay and offer Classic View.
- Handle `webglcontextlost` and `webglcontextrestored`.

### 18.7 SEO and prerendering

A canvas-based site is invisible to crawlers and link-preview bots unless real HTML is served. The build MUST emit, for every content route, static HTML containing the route's title, meta description, canonical URL, Open Graph and Twitter tags, structured data, and a semantic text rendering of that route's content (the Classic View markup). Implement this with a build-time prerender step (for example a Vite static-site-generation plugin or a small custom script using React's server renderer). Gemini selects and records the method. The client then renders normally (replacing, not hydrating, the static markup if hydration is impractical). The prerendered content MUST be the same content visitors can reach; never stuff keywords or show crawlers different content. (D-03)

### 18.8 Asset pipeline

| Tier | Source | Examples | Tooling |
|---|---|---|---|
| 1 (preferred) | Generated in code or authored as SVG | Terrain, landmarks, vegetation, Sigil, title geometry, procedural noise textures | TypeScript generators, SVG |
| 2 | CC0 third-party | Small tileable textures, optional modular models from CC0 libraries | Record each in `docs/ASSET_LICENSES.md` |
| 3 | Owner-authored | Models or textures the owner makes in free tools | Free tools only |

If binary models are used: export glTF (`.glb`), compress geometry with Meshopt or Draco, resize textures, and compress textures to KTX2 where practical using free command-line tools. Gemini writes code and vector art; it cannot be assumed to author Blender files, which is why Tier 1 is the default.

### 18.9 Build pipeline

`npm run build` MUST run, in order: content validation (fails on any gate violation) → content compilation (manifest, search index, route list, sitemap) → image optimisation → poster capture (can be a separate script run before release) → bundling → prerendering. Each step is a script in `scripts/` and independently runnable.

### 18.10 Browser support

Latest two stable versions of Chrome, Edge, Firefox, and Safari on desktop. WebGL2 is required for World View. If it is missing, Classic View is used. Do not use WebGPU in the initial release.

### 18.11 Observability (free)

- A `?debug` development HUD showing frame rate, frame time, draw calls, triangles, geometries, textures, and JS heap (use a free stats library or `renderer.info`).
- Log Core Web Vitals to the console in development using the `web-vitals` library.
- No third-party analytics at launch. If the owner wants analytics later, evaluate a free, cookieless option and verify its free limits then.

### 18.12 Security and privacy

- No secrets in the repository or the client bundle. Secrets live only in Vercel environment variables.
- Set security headers in `vercel.json` (Section 25.3): a Content Security Policy compatible with the app, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- Run `npm audit` in CI. Enable free Dependabot alerts.
- No cookies. `localStorage` only for preferences, wrapped in try/catch.
- External links use `rel="noopener noreferrer"`.

---

## 19. Data and Content Architecture

### 19.1 Principles

Presentation never contains personal facts. All owner content lives in `content/`, validated by schemas, compiled at build time. Adding or changing an item never requires a component, scene, or route change.

### 19.2 Shared envelope (every content item)

| Field | Type | Rule |
|---|---|---|
| `slug` | string | Unique within its collection. Lowercase letters, digits, and hyphens. Derived from the folder or file name. |
| `status` | `draft` \| `review` \| `published` | Only `published` ships to production. |
| `ownerApproved` | boolean | MUST be `true` for `published`. Set only after the owner approves the rendered text. |
| `approvedAt` | date | Required when `ownerApproved` is true. |
| `provenance` | `owner-provided` \| `owner-edited-with-assistance` | Never `assistant-written`. |

### 19.3 Project schema (`content/projects/<slug>/index.md`)

| Field | Type | Required | Notes |
|---|---|---|---|
| `title` | string | Yes | |
| `summary` | string | Yes | One or two sentences, up to 240 characters. |
| `depth` | `showcase` \| `compact` | Yes | |
| `featured` | boolean | No | Shown on the Realm hero when true. |
| `rank` | number | No | Ordering among featured projects and within regions. |
| `role` | string | Showcase | One line. |
| `timeframe` | string | No | |
| `projectStatus` | string | No | For example "ongoing" or "completed". |
| `stack` | list of `{ name, group }` | Yes | `group` is a skill category. |
| `links.repo` | URL | Yes (or `repoNote`) | |
| `links.repoNote` | string | If repo is private | |
| `links.live` | URL | No | Never assumed. |
| `problem`, `motivation`, `methodology` | Markdown | No | Body sections. |
| `contributions` | list of strings | Showcase | |
| `results` | list of `{ metric, value, context }` | No | `context` states baseline and how measured. Required for every result. |
| `architecture` | Markdown plus `diagram` | No | Diagram is an image or SVG path. |
| `implementation` | Markdown | No | |
| `media` | list of `{ src, alt, caption }` | No | `alt` required. |
| `resources` | list of `{ label, url }` | No | |
| `world.region` | region id | Yes | |
| `world.archetype` | enum of ten | Yes | |
| `world.slot` | slot id | No | |
| `world.accent` | colour | No | |

The Markdown body sections are written under conventional headings in the file, for example `## Problem`, `## Motivation`, `## Contributions`, so that the loader can split them into fields. Gemini defines the exact convention and documents it in `docs/CONTENT_GUIDE.md`.

Example frontmatter shape (placeholders only, never publish this):

```yaml
---
title: "<project name>"
summary: "<one or two sentences>"
depth: showcase
featured: false
stack:
  - { name: "<tool>", group: "<category>" }
links:
  repo: "<https://github.com/...>"
world: { region: "<region-id>", archetype: "<archetype>" }
status: draft
ownerApproved: false
---
```

### 19.4 Writing schema (`content/writing/<slug>.md`)

`title`, `category`, `publishedAt` (date), `summary`, `cover` (optional) with `coverAlt`, `externalUrl` (optional), `platform` (optional), `canonicalUrl` (optional), `tags` (optional). Body is Markdown, required unless `externalUrl` is present.

### 19.5 Design schema (`content/designs/<slug>.yaml`)

`title`, `description`, `image` (path), `alt`, `category`, `context` (optional), `createdAt` (optional), `canva: { url, linkType }` (optional), `publishedUrl` (optional), `editLinkConfirmed` (required true when `linkType` is `edit`).

### 19.6 About schemas

| File | Contents |
|---|---|
| `story.md` | Frontmatter with an optional portrait and alt text; body is the story. |
| `education.yaml` | List of `{ institution, degree, programme, start, end, location?, grade?, coursework? }`. |
| `skills.yaml` | List of categories, each with a list of skill names. |
| `experience.yaml` | List of `{ type, title, organisation, start, end?, bullets[] }`. |
| `resume.yaml` | `{ file, updatedAt }`. The PDF lives in `public/`. |

### 19.7 World data

`content/world/regions.yaml`: each region has `id`, `name`, `theme` (plain label, for example the skill category it represents), `direction`, `terrainStyle`, and `colour`. `content/world/slots.yaml`: each slot has `id`, `region`, `position` (x, z), and optional `preferredArchetypes`. Regions and slots are editable data, so adding a region or slot requires no code change unless a new terrain style is wanted.

### 19.8 Content gates (build-time validation)

The build fails if any of the following holds for a `published` item:

- Schema violation, missing required field, or duplicate slug.
- `ownerApproved` is not true, or `approvedAt` is missing.
- An unknown region, archetype, or slot; a duplicate slot assignment.
- A URL that is not well-formed `https`.
- An image that is missing, or that lacks alt text.
- Placeholder text: any of `TODO`, `TBD`, `lorem`, `PENDING`, `{{OWNER`, or `<...>` template markers.
- A `results` entry without `context`.
- A design with `linkType: edit` and no `editLinkConfirmed`.
- The Realm hero is missing owner-supplied identity fields, or the resume file does not exist while the resume is linked.

In development, drafts render with a visible DRAFT watermark. In production builds only valid published items are included.

A separate, non-blocking script (`npm run links:check`) verifies that external URLs respond. Run it before releases; do not run it in every CI build.

### 19.9 Content pipeline

```mermaid
flowchart LR
    F["content/ files"] --> V["Validate: schemas and gates"]
    V -->|fail| X["Build stops with clear errors"]
    V -->|pass| C["Compile"]
    C --> M["Manifest and routes"]
    C --> S["Search index"]
    C --> P["Sitemap and metadata"]
    C --> W["World placement: slots and landmarks"]
    M --> A["App"]
    S --> A
    W --> A
    P --> A
```

### 19.10 Adding content (the owner's workflow)

| To add | Do this |
|---|---|
| A project | Create `content/projects/<slug>/index.md` with the fields above and add images to its `assets/` folder. |
| An article | Create `content/writing/<slug>.md`. |
| A design | Add the image and create `content/designs/<slug>.yaml`. |
| A skill, role, or achievement | Edit the relevant About file. |

Then run `npm run content:check`, preview locally, commit, and push. Vercel redeploys automatically.

### 19.11 Centralised configuration

- Identity, navigation labels, link targets, SEO defaults, and hero fields live in `content/site.yaml`.
- Performance budgets, quality-tier thresholds, camera limits, durations, and easing live in a typed `src/core/config.ts` and the token files. No magic numbers in components.

---

## 20. Zero-Cost Technology Requirements

### 20.1 Rule

Every tool, library, service, font, and asset MUST be free. A free tier is acceptable only if it requires no credit card, does not auto-upgrade, and the expected usage fits comfortably within its limits. Distinguish **free software** (open source, no limits) from **free-tier services** (usage-capped, terms can change). Never promise unlimited free hosting or bandwidth.

### 20.2 Approved resources

| Resource | Use | Nature | Limits to respect (verified 2026-12-20; re-verify at deployment) |
|---|---|---|---|
| GitHub (free) | Version control, issues, Actions, Dependabot | Free tier | Actions minutes are free for public repositories and limited for private ones. |
| Vercel Hobby | Hosting, deployments, serverless function | Free tier | Personal, non-commercial use only. 100 GB Fast Data Transfer, 1,000,000 function invocations, and 10 GB Fast Origin Transfer included per month. A Hobby team that exceeds its limits can be paused and may have to wait about 30 days. |
| `*.vercel.app` subdomain | Initial address | Free | Name availability is not guaranteed. |
| Open-source libraries | Everything in Section 18 | Free software | Prefer MIT, BSD, Apache-2.0, ISC. Check each licence. |
| SIL OFL fonts | Cinzel, Source Serif 4, JetBrains Mono, IM Fell English | Free | Self-host. |
| CC0 assets | Optional textures and models | Free | Log in `docs/ASSET_LICENSES.md`. |
| Free design and 3D tools | Blender, Inkscape, VS Code, Playwright | Free software | |
| Owner's existing mailbox | Contact form delivery | Existing free account | Needs 2-Step Verification and an app password. |

### 20.3 Forbidden

Paid APIs; paid animation libraries; paid 3D assets or stock; paid hosting or databases; subscription CMSs; paid authentication; paid image optimisation (including relying on Vercel's metered image optimisation); third-party services with recurring costs; any service that demands a credit card; asset packs with unclear licences. A custom domain is optional, costs money, and is deferred.

### 20.4 Licence policy

Production dependencies SHOULD be permissively licensed. Run a licence audit (for example with a free licence-checker package) in Phase 8 and store the result in `docs/ASSET_LICENSES.md`. Avoid strong-copyleft dependencies in the shipped bundle. Document any exception.

### 20.5 Bandwidth planning

Static asset requests count against Fast Data Transfer whether they come from cache or not, so first-visit size matters.

| Typical first-visit transfer | Approximate visits within 100 GB per month |
|---|---|
| 6 MB | about 16,000 |
| 12 MB | about 8,300 |
| 24 MB | about 4,100 |

Mitigations: the procedural-first strategy keeps scenes small; hashed assets are served with long immutable cache headers so repeat visits transfer almost nothing; images are optimised at build time; large videos are linked from a video host rather than self-hosted; Classic View is light. Add a note to the deployment checklist to check Vercel's usage page monthly.

### 20.6 If a feature cannot be done free

Explain the limitation to the owner and propose a free alternative (for example, show a video as an external link instead of self-hosting). Never silently adopt a paid option.

### 20.7 Verification

Before adopting any service, Gemini confirms and notes in `docs/DECISIONS.md`: (a) the current free-tier limits, (b) that no card is required, (c) that exceeding the limit pauses the service rather than billing. If the owner later uses the site commercially, the Hobby plan terms no longer apply and the owner should review Vercel's current terms.

---

## 21. GitHub Initialisation Protocol

### 21.1 Status: a strict development gate

The repository MUST be created, connected, and verified before any website development begins. After verification Gemini MUST STOP and ask for explicit permission. No development beyond the repository-initialisation prerequisites below may start without that approval.

Assume Windows with VS Code unless the owner says otherwise. Give each command with a one-line explanation of what it does and what the owner should see. Present steps one at a time or in short groups, and wait for the owner to report results before moving on.

### 21.2 What Phase 0 allows and forbids

| Allowed in Phase 0 | Forbidden in Phase 0 |
|---|---|
| Installing and verifying Git, Node.js LTS, and VS Code extensions | `npm init`, `npm create vite`, or creating `package.json` |
| Configuring Git identity and authentication | Installing any npm dependency |
| Creating the GitHub repository and cloning it | Creating `src/`, components, styles, or scenes |
| Adding documentation and repository hygiene files: `README.md`, `.gitignore`, `.gitattributes`, `.editorconfig`, and the `docs/` files in 21.3 step 7 | Writing any website code, 3D code, or animation |
| Making the first commit and pushing it | Starting a dev server or building anything |
| Verifying the connection | Connecting Vercel or deploying |

### 21.3 Step-by-step protocol

**Step 0: Preflight (one message, at most three questions).**

1. Do you already have a GitHub account, and what is your GitHub username?
2. Please run `git --version` and `node -v` in a terminal and tell me what each prints (or that they are not found).
3. Should the repository be public (recommended, so recruiters can read the code) or private?

Record the answers in `docs/PROJECT_STATE.md` later. Do not ask anything else yet.

**Step 1: Install prerequisites (only what is missing).**

```powershell
winget install --id Git.Git -e --source winget
winget install --id OpenJS.NodeJS.LTS -e --source winget
```

Explain: `winget` is Windows' built-in package manager; Git is version control; Node.js LTS is the long-term-support JavaScript runtime that the build tools need. If `winget` is unavailable, use the installers from the official Git and Node.js websites. Close and reopen the terminal, then verify:

```powershell
git --version
node -v
npm -v
```

Recommend the free VS Code extensions ESLint, Prettier, and "Markdown Preview Mermaid Support" (needed to view the diagrams in this blueprint). GitLens is optional.

**Step 2: Configure Git.**

```powershell
git config --global user.name "Swapnil Arya"
git config --global user.email "<your GitHub noreply email>"
git config --global init.defaultBranch main
git config --global core.autocrlf true
git config --global --list
```

Explain each line. The owner finds the noreply address in GitHub **Settings → Emails** (it looks like `12345678+username@users.noreply.github.com`) and can tick "Keep my email addresses private" and "Block command line pushes that expose my email" so a personal address never appears in commit history. `core.autocrlf true` is the Windows-friendly line-ending setting; the `.gitattributes` file added in step 7 makes line endings consistent for the repository.

**Step 3: Create the repository on GitHub (browser).**

1. Sign in at github.com. Click **+ → New repository**.
2. Repository name: `swapnil-portfolio`.
3. Description: `Personal portfolio: GAME OF ARIAVIS`.
4. Visibility: as chosen in Step 0.
5. Tick **Add a README file**. Choose **.gitignore template: Node**. Choose **License: None** (licensing is decided later, Section 3.3).
6. Click **Create repository**.

**Step 4: Authentication.** Git for Windows includes Git Credential Manager. The first HTTPS operation opens a browser window to sign in to GitHub; approve it. Do not paste passwords or tokens into commands or URLs. (SSH is an alternative; use it only if the owner prefers.)

**Step 5: Clone to a safe folder.** Use a plain local folder such as `C:\dev`, not a OneDrive-synced location such as Desktop or Documents, because file syncing slows `node_modules` and can lock files.

```powershell
mkdir C:\dev
cd C:\dev
git clone https://github.com/<username>/swapnil-portfolio.git
cd swapnil-portfolio
code .
```

**Step 6: Verify the connection.**

```powershell
git remote -v
git status
git branch -vv
git log --oneline -n 3
git ls-remote origin
```

Expected: `origin` points to the owner's `swapnil-portfolio` URL for fetch and push; `git status` reports the working tree is clean and the branch is up to date with `origin/main`; `git branch -vv` shows `main` tracking `origin/main`; the log shows the "Initial commit"; `git ls-remote` prints a commit hash for `refs/heads/main`.

**Step 7: Initial repository setup (documentation and hygiene only).** Gemini provides the contents of these text files, and the owner adds them:

| File | Purpose |
|---|---|
| `.gitattributes` | Normalise line endings: `* text=auto eol=lf`. |
| `.editorconfig` | UTF-8, LF, two-space indentation, final newline. |
| `README.md` | Project name, one-paragraph description, current status ("Phase 0 complete"), and a pointer to `docs/`. No marketing text. |
| `docs/GAME_OF_ARIAVIS_MASTER_BLUEPRINT.md` | A copy of this blueprint, so every future session can read the source of truth from the repository. |
| `docs/PROJECT_STATE.md` | Current phase, completed work, open questions, and the next action. Updated at every checkpoint. |
| `docs/CONTENT_LEDGER.md` | The content record described in Section 27, initially listing only what is confirmed: owner name, repository name, hosting plan, the six sections, and the OS and editor. |
| `docs/DECISIONS.md` | A header and an empty decision log (format in Appendix B). |
| `docs/ASSET_LICENSES.md` | A header and an empty table (source, licence, URL, date, file). |

Then:

```powershell
git add .
git status
git commit -m "docs: add master blueprint and project state files"
git push origin main
```

Explain `add` (stage), `status` (review what is staged), `commit` (record a snapshot with a message), and `push` (upload to GitHub). Ask the owner to open the repository in the browser and confirm the files are there.

**Step 8: Verification checklist (all must pass).**

| Check | Pass condition |
|---|---|
| Tools | `git`, `node`, and `npm` print versions. |
| Identity | `git config --global --list` shows the correct name, a noreply email, and default branch `main`. |
| Repository exists | `https://github.com/<username>/swapnil-portfolio` loads. |
| Remote | `git remote -v` shows `origin` pointing at it. |
| Tracking | `git branch -vv` shows `main` tracking `origin/main`. |
| Push works | The documentation commit appears on GitHub. |
| Clean tree | `git status` says the working tree is clean and up to date. |
| Location | The local folder is not inside a OneDrive-synced path. |
| No code | No `package.json`, no `src/`, no installed dependencies exist. |

**Step 9: STOP and ask for permission.**

Gemini MUST post a checkpoint message in this form, then wait:

> **Phase 0 complete.** Repository `swapnil-portfolio` is created, connected, and verified (checklist above all passed). Nothing from the website has been built. I have not created a project, installed dependencies, or started any design work.
> **May I begin Phase 1 (Architecture and Foundation)?** Please reply with an explicit approval such as "Approved: begin Phase 1".

**What counts as approval.** An explicit statement that development may begin. Ambiguous replies such as "ok", "sounds good", "continue", a thumbs-up, or an answer to a different question are not approval: ask once more with a direct yes/no question. Questions from the owner, requests for changes, or silence mean Phase 0 stays open.

After approval, Gemini records `Gate 0 passed: <date>, approval quote: "<exact words>"` in `docs/PROJECT_STATE.md`, commits it, and starts Phase 1.

### 21.4 Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| `'git' is not recognized` | Install not finished or the terminal was not restarted. Close and reopen the terminal or VS Code. |
| Browser sign-in does not appear, or `Authentication failed` | Open Windows **Credential Manager → Windows Credentials**, remove any stored `git:https://github.com` entry, and retry the push so the browser sign-in appears again. |
| `remote: Support for password authentication was removed` | A password was used. Use the browser sign-in (Credential Manager) or a personal access token entered through that dialog, never in the URL. |
| `fatal: not a git repository` | The terminal is in the wrong folder. `cd C:\dev\swapnil-portfolio`. |
| `src refspec main does not match any` | There are no commits yet or the branch has another name. Run `git branch --show-current` and `git log`. |
| `rejected (fetch first)` or non-fast-forward | The remote has commits the local copy lacks. Run `git pull origin main`, resolve any messages, push again. |
| `LF will be replaced by CRLF` warnings | Harmless. They disappear after `.gitattributes` is committed. |
| Commits show the wrong name or email | Fix with `git config`, then `git commit --amend --reset-author` for the latest commit only. |
| Slow or locked files | The repo is inside OneDrive. Move it to `C:\dev`. |

### 21.5 Git habits to follow from Phase 1 onward

- One work unit equals one small commit (or a few), with a clear message such as `feat: add design tokens`.
- Work on short-lived branches named `phase-N-topic` and merge to `main` after verification. Vercel gives each branch a preview deployment (Section 25).
- Never commit secrets, `.env` files, or large binaries without need. Confirm `.gitignore` covers `node_modules`, `dist`, `.env*`, and `.vercel`.
- Push at the end of every work unit so progress is never only local.

---

## 22. Performance Requirements

Performance is a first-class requirement. If any feature threatens a budget, simplify the feature, not the budget.

### 22.1 Reference hardware and frame-rate targets

Reference machine: a 2020–2022 mainstream laptop with an integrated GPU (Intel Iris Xe class), at least 8 GB RAM, a 1920 × 1080 display, current Chrome. A second reference: a mid-range laptop with a dedicated GPU for High tier verification.

| Tier | Target on the matching hardware |
|---|---|
| Tier 3 High (dedicated GPU) | Average 60 fps, 1 percent low 45 fps or better. |
| Tier 2 Medium (Iris Xe class) | Average 55 fps or better, 1 percent low 35 fps. |
| Tier 1 Low (older integrated GPU) | Stable 30 fps. |
| Tier 0 Classic View | No WebGL. Always available. |

Frame budget: at 60 fps a frame is 16.7 ms. Keep main-thread script work under 4 ms per frame on average, avoid long tasks above 50 ms during transitions, and keep the 99th-percentile frame time under 25 ms outside of scene loads.

### 22.2 Budgets

| Budget | Limit |
|---|---|
| Visible triangles, Overworld | 300,000 at High; 200,000 at Medium; 100,000 at Low. |
| Visible triangles, any interior | 150,000 at High; 100,000 at Medium; 60,000 at Low. |
| Landmark (each) | 6,000 triangles (3,000 at Low). |
| Sigil (intro) | 40,000 triangles. |
| Draw calls | 150 in the Overworld, 100 in an interior. |
| Real-time lights | Interiors up to 4 point lights without shadows plus baked lighting. Overworld: one directional light. |
| Shadow maps | One 2048 directional map in the Realm and Overworld, High tier only. |
| Texture memory (GPU) | 96 MB High, 48 MB Medium, 24 MB Low. |
| Texture sizes | Up to 2048 px at High, 1024 at Medium, 512 at Low. Shared atlases; no per-object texture sets. |
| Pre-intro download | 700 KB gzipped or less in total (app shell 120 KB, 3D vendor chunk 450 KB, fonts 100 KB, remainder for HTML and CSS). |
| Realm scene assets | 6 MB or less. |
| Each interior scene | 4 MB or less. |
| Typical first full session | 15 MB or less. |
| Single JavaScript chunk | 500 KB gzipped or less. |
| Images | Thumbnails 80 KB or less; the 1920 px poster about 150 KB. |

### 22.3 Quality tiers

| Feature | Tier 3 High | Tier 2 Medium | Tier 1 Low | Tier 0 |
|---|---|---|---|---|
| Device pixel ratio cap | 1.75 | 1.25 | 1.0 | n/a |
| Directional shadow | Yes | No (baked) | No | n/a |
| Intro bloom | Yes | No | No | n/a |
| Terrain resolution | 256 | 192 | 128 | n/a |
| Instanced trees and rocks | Up to 8,000 | Up to 4,000 | Up to 1,500 | n/a |
| Particles (intro / interior) | 200 / 150 | 120 / 80 | 60 / 0 | n/a |
| Water | Animated with fresnel and foam | Animated simple | Static colour plane | n/a |
| Banner sway | Yes | Yes | No | n/a |
| Antialiasing | MSAA | MSAA | Off | n/a |
| Ambient motion cap when idle | 60 fps | 30 fps | 30 fps | n/a |

**Selection.** Start at Tier 2. After the intro, measure for about 3 seconds using a performance monitor (for example drei's `PerformanceMonitor`). Move up to Tier 3 only if the device has strong hardware signals and the average stays at or above 58 fps; move down to Tier 1 if the average drops below 40 fps. Re-evaluate once after a scene change, then stop adjusting to avoid oscillation. If Tier 1 still falls below 30 fps for 5 seconds, offer a non-blocking suggestion to switch to Classic View. The visitor's manual choice in Settings always wins and persists.

### 22.4 3D asset optimisation

- Prefer generated geometry. Merge static geometry where it reduces draw calls. Use instancing for repeated objects. Use LOD for landmarks and terrain far-field. Share materials. Bake ambient occlusion into vertex colours.
- Any glTF model: Meshopt or Draco compression, textures resized to the budget, KTX2 where practical, and a recorded polygon count. Self-host the Draco and KTX2 decoder files in `public/` so no request goes to a third-party CDN.
- Textures use mipmaps and anisotropy no higher than 4. Use compressed formats for large images.
- Pre-compile shaders during the intro or door masks to avoid first-use hitches. Warm up each new scene with a hidden frame.
- Use fog to hide the far field and reduce overdraw. Avoid large transparent layers and overlapping particle sprites.

### 22.5 Render scheduling

- Pause rendering when the tab is hidden.
- When a full-screen overlay (dossier, reading view, lightbox) covers the canvas, drop to 15 fps or pause, resuming on close.
- After 3 seconds without input on Medium and Low tiers, cap ambient animation at 30 fps.
- Use demand rendering for static interiors (render on input or timed animation only).

### 22.6 Memory management

- Dispose geometries, materials, textures, and render targets when a scene unmounts.
- At most one interior resident. Banner textures capped at 24 resident.
- Leak test: entering and exiting an interior 20 times must not grow JS heap or GPU texture counts by more than 10 percent.
- Release the intro scene after the handoff.

### 22.7 Loading strategy and code splitting

| Chunk | Loaded | Prefetch trigger |
|---|---|---|
| App shell and Classic View | Immediately. | n/a |
| Intro scene plus 3D vendor | At boot for first-time visitors. | n/a |
| Overworld and Realm | During the intro, at idle priority. | n/a |
| Interior scenes | On demand. | Hover or focus of the Wayfinder item, or idle after the Realm is ready. |
| Markdown renderer, syntax highlighter | When a content route first opens. | |
| Search index | When Council Search or a Catalogue first opens. | |
| Mermaid (if used) | Only on a route that contains a diagram. | |

Respect `navigator.connection.saveData` and slow-connection hints: if set, skip idle prefetching and default to Classic View with an offer to load the world.

### 22.8 Degradation ladder

If frame time exceeds budget on the current tier, apply in order: lower pixel ratio → drop shadows → reduce instance counts → simplify water → remove post-processing → lower texture resolution → cap ambient animation at 30 fps → suggest Classic View. Each step MUST be implemented as a tier feature flag, not a code fork.

### 22.9 Web performance targets (Classic View and the DOM shell)

| Metric | Target |
|---|---|
| Largest Contentful Paint | 2.0 s target, 2.5 s hard limit (desktop, broadband) |
| Cumulative Layout Shift | 0.05 or less |
| Interaction to Next Paint | 200 ms or less |
| Total Blocking Time | 150 ms or less |
| Lighthouse (desktop) Performance | 95 or more on Classic View routes; 90 or more on the World route's initial shell with the intro skipped. Canvas-active scores are informational. |
| Lighthouse Accessibility, Best Practices, SEO | 95 or more |

### 22.10 Enforcement

- A bundle-size check in CI fails the build when a chunk exceeds its budget (a free tool such as `size-limit`).
- A debug HUD and a scripted measurement run (Playwright with trace) record frame times on the reference machine before each phase is closed.
- Lighthouse CI asserts the Classic View targets.
- Every phase's completion criteria include "budgets still met".

### 22.11 Rule for budget misses

When a 3D feature misses a budget, in order: reduce detail; reduce count; bake it; replace it with a 2D or DOM treatment; remove it. Record the change in `docs/DECISIONS.md`. Never raise a budget to fit a feature.

---

## 23. Accessibility and SEO

### 23.1 Accessibility standard

All DOM interfaces (Classic View, every overlay, the Wayfinder, forms) MUST meet **WCAG 2.2 level AA**. World View supplements the canvas with equivalent DOM so that no information or action exists only in 3D.

### 23.2 Requirements

| Area | Requirement |
|---|---|
| Structure | Landmarks (`header`, `nav`, `main`, `footer`), one `h1` per route, logical heading order, `lang="en"`. |
| Skip links | First focusable elements: "Skip to content" and "Switch to Classic View". "Skip intro" during the intro. |
| Keyboard | Every function works without a mouse, including the Map (Section 10.2), Banner Hall, Tower, lightbox, forms, Council Search. No keyboard traps. Visible focus everywhere. |
| Focus management | Overlays take focus when opened, trap it, and return it on close. Route changes move focus to the new `h1` or main region. |
| Screen readers | Canvas is `aria-hidden="true"`. A visually hidden live region announces location changes ("Now at: Projects. 7 projects."). Landmark lists (Project Index, Catalogue, Banner Index) are real lists with real links. |
| Contrast | AA for all text and meaningful UI (Section 5.1). Text over scenes always sits on a verified scrim. |
| Text scaling | Layout holds at 200 percent zoom and with the browser's larger text setting without loss of content or function. |
| Motion | `prefers-reduced-motion` honoured (Section 17.7). No content that flashes more than three times per second. Intro respects Section 6.8. |
| Target size | Interactive targets at least 44 × 44 px (24 × 24 px absolute minimum). |
| Images | Meaningful alt text for projects, designs, and covers. Decorative images have empty alt. |
| Forms | Visible labels, programmatic error association, clear error text, and status announcements. |
| Colour | Colour is never the only carrier of meaning. |
| Time | No time limits on reading or interaction. The intro can always be skipped. |
| Pointer gestures | Any gesture (drag, pinch) has a single-pointer alternative (buttons, keys). |

### 23.3 World View and assistive technology

Provide a clear, early route out: the first focusable control offers "Switch to Classic View". Classic View is an equal-quality experience and is also the recommended experience for screen-reader users. Keyboard users can operate the Map entirely through the Project Index, `Tab` landmark cycling, and shortcuts.

### 23.4 SEO

| Item | Requirement |
|---|---|
| Per-route metadata | Unique `<title>` and meta description for every route and content item, built from content data. |
| Canonical URLs | Every route; honour `canonicalUrl` for articles originally published elsewhere. |
| Open Graph and Twitter cards | Title, description, and a 1200 × 630 image per route, generated from poster captures or item images. |
| Structured data (JSON-LD) | `WebSite` and `Person` on the home page (name, URL, `sameAs` links, and job title only if the owner supplied them); `Article` for writing; `CreativeWork` for designs; `SoftwareSourceCode` for projects with a public repository. Use only owner-provided facts. Do not include the email address. |
| Sitemap and robots | `sitemap.xml` generated at build from published content; `robots.txt` allowing crawling and referencing the sitemap. |
| Crawlable content | Prerendered HTML (Section 18.7). |
| Semantics | Headings, descriptive link text (not "click here"), and accessible names. |
| Internal linking | Dossiers link to related projects and skills; articles link to the Catalogue. |
| Speed | Meets Section 22.9. |
| Language and tone | No keyword stuffing. No Game of Thrones or HBO terms in metadata or alt text. |
| Unknown URLs | Return a real 404 status with the themed 404 page (Section 25.3). |
| Verification | After launch, the owner may register the site with a free search-console tool and submit the sitemap. |

### 23.5 Acceptance criteria

- Automated accessibility checks pass on every Classic View route and every overlay.
- A keyboard-only run through the recruiter journeys (Section 16.1) succeeds in both views.
- Link-preview tools show a correct title, description, and image for the home page, a project, an article, and a design.

---

## 24. Testing Strategy

### 24.1 Layers

| Layer | Tool | Covers |
|---|---|---|
| Unit | Vitest | Content schemas and gates (positive and negative fixtures), landmark placement and slot resolution, flight duration and spline math, camera limit clamping, quality-tier selection logic, intro timeline beats and skip-to-end state, search index, route-to-world mapping. |
| Component | Testing Library | Wayfinder, Council Search, Drawer, Lightbox, forms, empty-state omission rules. |
| End to end | Playwright | Journeys, routes, overlays, Classic View, form behaviour with a mocked endpoint, intro skip and persistence. |
| Accessibility | axe-core in Playwright, plus manual keyboard and screen-reader checks (NVDA is free on Windows) | Every route and overlay. |
| Performance | Lighthouse CI, bundle-size checks, debug HUD runs on reference hardware | Section 22 budgets. |
| Visual | Playwright screenshots of Classic View and deterministic poster renders | Regressions in layout and the generated world. |
| Manual cross-browser | Checklist | Latest two versions of Chrome, Edge, Firefox, Safari. |

### 24.2 Playwright and WebGL

CI runs headless Chromium with software WebGL (for example SwiftShader) for smoke tests that boot the world, confirm the canvas renders non-blank pixels, and exercise transitions. Software rendering is slow, so frame-rate assertions are made only on real hardware. Keep WebGL tests few and stable.

### 24.3 Required end-to-end scenarios

1. First visit: intro plays, skip works, Realm appears, intro does not replay on reload.
2. Deep link to a project: no intro, dossier opens, Back returns to the Map.
3. Recruiter journeys from Section 16.1 in World View and in Classic View.
4. Keyboard-only: operate Wayfinder, open a project through the Project Index, close with `Esc`, open a design in the lightbox.
5. Reduced motion: no flights, no particles, everything reachable.
6. No WebGL: Classic View loads automatically.
7. WebGL context loss: overlay appears and Classic View recovers.
8. Content gate: a draft or invalid item never appears in a production build.
9. Contact form: validation errors, success path, honest failure path.
10. Adding a content file adds the item everywhere (use a fixture).
11. 404 route shows the themed page with the correct status.

### 24.4 Content tests

Negative fixtures for every gate in Section 19.8 (each must fail the build with a clear message), and a fixture proving that an owner-approved, schema-valid item builds, appears in routes, the search index, and the sitemap.

### 24.5 CI pipeline

On every pull request and every push to `main`: install, lint, typecheck, unit and component tests, `content:check`, build, bundle-size check, Playwright (Classic View and WebGL smoke), axe checks, and Lighthouse CI against Classic View. Fail on any error.

### 24.6 Manual QA before each phase closes

A short written script per phase (Section 26) listing the exact steps, the expected result, and the machine used. The results are recorded in `docs/PROJECT_STATE.md`.

---

## 25. Deployment Strategy

### 25.1 Overview

GitHub `main` is production. Pushes to `main` deploy to Vercel automatically; every other branch gets a preview deployment. Deployment is configured and smoke-tested early (end of Phase 1) with the empty foundation to find hosting issues before they matter, then finalised in Phase 8.

### 25.2 Vercel setup (owner performs, Gemini guides)

1. Sign in to Vercel with the GitHub account (free Hobby plan; no card).
2. **Add New → Project**, import `swapnil-portfolio`, grant access to that repository only.
3. Framework preset Vite; build command `npm run build`; output directory `dist`.
4. Add environment variables for the contact function (names only in the repository; values only in Vercel).
5. Production branch: `main`. Leave preview deployments on.
6. Note the assigned `*.vercel.app` address and record it in `content/site.yaml` and `docs/PROJECT_STATE.md`.

### 25.3 `vercel.json` requirements

| Concern | Requirement |
|---|---|
| Caching | Hashed assets under `/assets/` get `Cache-Control: public, max-age=31536000, immutable`. HTML gets `max-age=0, must-revalidate`. |
| Routing | Serve prerendered HTML for known routes and rewrite only known client routes to the app shell. **Do not use a catch-all rewrite**, so unknown URLs return a real 404 with the themed `404.html`. |
| Headers | A Content Security Policy compatible with the app (self-hosted scripts, fonts, and decoders; `img-src 'self' data: blob:`; `worker-src 'self' blob:` where needed; `connect-src 'self'`), plus `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a restrictive `Permissions-Policy`. Test the CSP against the running site; loosen only what is demonstrably required. |
| Compression | Rely on Vercel's automatic compression; ensure static 3D assets are precompressed or already compact. |
| Clean URLs | Enabled. |

### 25.4 Release checklist (every production release)

- [ ] CI green on `main`.
- [ ] Content gates pass; `npm run links:check` reviewed.
- [ ] Preview deployment tested in Chrome, Edge, Firefox, and Safari (or the available subset, noted).
- [ ] Lighthouse Classic View targets met on the preview.
- [ ] Frame-rate check on reference hardware.
- [ ] Contact form tested end to end on the deployed site (Section 15.8).
- [ ] Open Graph previews checked for home, a project, an article, a design.
- [ ] `sitemap.xml` and `robots.txt` present.
- [ ] Vercel usage page reviewed: bandwidth and function counts well under limits.
- [ ] Owner has approved the final content.

### 25.5 Rollback

Vercel keeps previous deployments. To roll back, promote the last known good deployment from the Vercel dashboard (or redeploy a previous commit). Record the reason in `docs/PROJECT_STATE.md`.

### 25.6 Ongoing

Check Vercel's usage page monthly. Re-verify the free-tier terms (Section 20) when the owner's usage changes, and before any custom domain purchase. Custom domain, if wanted later: add in Vercel, configure DNS at the registrar, and update canonical URLs and the sitemap.

---

## 26. Development Roadmap

### 26.1 Overview

```mermaid
flowchart LR
    P0["Phase 0: Repository"] --> G0{"Gate 0: owner approval"}
    G0 --> P1["Phase 1: Foundation"]
    P1 --> P2["Phase 2: Creative foundation"]
    P2 --> P3["Phase 3: Cinematic intro"]
    P3 --> P4["Phase 4: Main world"]
    P4 --> P5["Phase 5: Portfolio sections"]
    P5 --> P6["Phase 6: Content integration"]
    P6 --> P7["Phase 7: Optimisation"]
    P7 --> P8["Phase 8: Testing and deployment"]
    P8 --> L["Launch"]
    L --> P9["Phase 9: Mobile and extras"]
```

Phases 0 to 8 are the initial release. Phase 9 is post-launch (P2). Phases 2, 3, and 5 contain **creative checkpoints** where the owner reviews and approves the look before work continues.

### 26.2 Work-unit protocol (applies to every phase)

Work incrementally. Never attempt a large generation that spans multiple features. For each work unit:

1. **Plan:** state what will be built, why, which files change, the risks, and the exact verification steps. Keep it short.
2. **Implement:** one cohesive slice, small enough for the owner to review.
3. **Verify:** run the relevant commands and tests; check budgets; do a visual or manual check when relevant.
4. **Commit:** a clear message; push.
5. **Checkpoint:** report what changed, how the owner can verify it, what comes next, and any content needed. Update `docs/PROJECT_STATE.md` and the ledger.

During Phases 4 and 5, features need data before real content exists. Use **development fixtures**: clearly labelled sample items in `content/__fixtures__/` (names such as "FIXTURE: Sample Project"), rendered with a visible watermark, loaded only in development and tests, and excluded from every production build by the content gate. Fixtures are never presented as the owner's work.

### 26.3 Phase 0: Repository Initialisation

| | |
|---|---|
| **Objectives** | Create, connect, and verify the GitHub repository; set up Git and prerequisites on Windows. |
| **Deliverables** | Repository `swapnil-portfolio` with the documentation files in Section 21.3 step 7; verified local clone; checkpoint message. |
| **Dependencies** | The owner's GitHub account. |
| **Considerations** | Beginner-friendly explanations; no website code; avoid OneDrive paths; noreply email. |
| **Completion criteria** | Every item in the Section 21.3 step 8 checklist passes, and the owner has given explicit approval to begin Phase 1. |
| **Validation** | The checklist commands; the owner confirms the files on GitHub. **Gemini stops here until approved.** |

### 26.4 Phase 1: Architecture and Foundation

| | |
|---|---|
| **Objectives** | Create the project, tooling, folder structure, design-token plumbing, routing, stores, content pipeline skeleton, CI, and an early deployment. |
| **Deliverables** | Vite, React, TypeScript (strict) project; the structure in Section 18.4; linting and formatting; token files (CSS plus TypeScript mirror); route stubs for all routes in Section 7.3; store skeletons; Zod schemas and the content validator with the Section 19.8 gates and negative-fixture tests; development fixtures; `docs/DECISIONS.md` with chosen packages and exact versions; `docs/ARCHITECTURE.md` (short); GitHub Actions CI; a first Vercel deployment of the empty foundation. |
| **Dependencies** | Gate 0; the owner's Vercel account (free, no card). |
| **Considerations** | Verify package compatibility before installing. Strict TypeScript and path aliases. Do not build features yet. Avoid premature abstraction. Configure the Vercel CSP and caching early. |
| **Completion criteria** | `npm run lint`, `typecheck`, `test`, and `build` pass; CI is green; the deployed foundation loads; an invalid fixture makes `content:check` fail with a clear message; a valid one passes. |
| **Validation** | Run the commands; open the deployed URL; try the negative fixtures. |

### 26.5 Phase 2: Creative Foundation

| | |
|---|---|
| **Objectives** | Establish the visual identity as reusable assets and components. |
| **Deliverables** | Final design tokens (Section 5); self-hosted fonts; the custom icon set; the Sigil in four SVG forms (Section 5.5); paper texture treatment; shared components (Button, Chip, Panel, Drawer, Tooltip, Dialog, Lightbox shell, Wayfinder visuals, Settings, Help); a development-only style-guide route; a skinned Classic View shell; contrast report; `docs/ASSET_LICENSES.md` updated. |
| **Dependencies** | Phase 1. |
| **Considerations** | Original artwork only (Section 3.2). Accessibility built into components from the start. Components are responsive, as Classic View must be. |
| **Completion criteria** | The Sigil is legible at 32 px and works in monochrome; components are keyboard accessible with visible focus; all text meets AA; **the owner approves the Sigil, palette, and type (creative checkpoint).** |
| **Validation** | Axe checks on the style guide; the 32 px and monochrome tests; side-by-side review with the owner. |

### 26.6 Phase 3: Cinematic Introduction

| | |
|---|---|
| **Objectives** | Implement the opening reveal (Section 6) and its fallbacks. |
| **Deliverables** | Intro scene (extruded Sigil, title, lights, embers, handoff); `intro.timeline.ts`; skip control, persistence, replay; 2D fallback; reduced-motion version; loading plan with fail-safe; handoff to a temporary Realm placeholder; unit tests for the timeline and skip logic. |
| **Dependencies** | Phase 2 Sigil, fonts, tokens, quality store. |
| **Considerations** | Shader pre-warming; disposal; photosensitivity (Section 6.8); no layout shift; deep links bypass the intro; pre-intro budget of 700 KB gzipped. |
| **Completion criteria** | All Section 6.10 criteria; **the owner approves the pacing and look (creative checkpoint).** |
| **Validation** | Frame-time capture on the reference machine; CPU 4× throttling run; E2E scenario 1; reduced-motion and no-WebGL checks. |

### 26.7 Phase 4: Main World

Build in these work units, verifying each.

| Unit | Scope |
|---|---|
| 4a | Overworld: seeded terrain, water, sky, fog, roads; quality tiers; debug HUD. |
| 4b | `CameraRig` (Stationed, Orbit, Flight, Rail), flight planner, route-to-world adapter, transition planner (Cinematic, Brisk, Off). |
| 4c | The Citadel and the Realm vantage; hotspots; poster capture script. |
| 4d | Landmark archetypes, slot placement, hit proxies, Cartographer's Lens labels, Compass; all using fixtures. |
| 4e | Interior framework (residency, door and gate masks) with empty shells for the Archive, Banner Hall, Tower, and Rookery. |

| | |
|---|---|
| **Objectives** | A navigable, performant world with all locations reachable and transitions working. |
| **Deliverables** | Units 4a to 4e; terrain and landmark generators; scene residency manager; context-loss handling; performance measurements. |
| **Dependencies** | Phase 3 handoff; tokens; quality store. |
| **Considerations** | Budgets (Section 22.2); determinism of the seed; disposal; instancing; baked lighting; no per-frame allocations; keyboard support from the start. |
| **Completion criteria** | The visitor can fly to every location and back, using mouse and keyboard; each transition style works; budgets met on the reference machine; the 20-times interior leak test passes; E2E scenario 7 passes. |
| **Validation** | HUD capture at each location; leak test; E2E; manual flight through every route. |

### 26.8 Phase 5: Portfolio Sections

Build one section per work unit. For every unit, deliver **World View and Classic View parity**, keyboard and accessibility checks, and budgets met. Use fixtures until real content arrives, and ask for the owner's real content as each section needs it (Section 27.4).

| Unit | Section | Key scope | Owner review |
|---|---|---|---|
| 5a | The Realm of Ariavis | Hero, Wayfinder, featured works, Classic home; collects the identity fields. | Look and copy. |
| 5b | The Map of Ariaros | Landmarks, Project Index, Quick Card, Dossier, filters. | Look, dossier layout. |
| 5c | Scripts & Scrolls | Archive scene, Catalogue, search, reading view. | Reading comfort. |
| 5d | Banners | Banner Hall, lightbox, image pipeline, grid. | Presentation of artwork. |
| 5e | The Chronicles of Ariavis | Tower floors, chapters, skills with evidence links, timeline, resume. | Look and structure. |
| 5f | Send a Raven | Contact cards, form, serverless function, raven animation. | Form behaviour. |

| | |
|---|---|
| **Objectives** | All six sections implemented as data-driven features in both views. |
| **Deliverables** | The six units; the contact function; the Realm poster images; `docs/CONTENT_GUIDE.md` describing how the owner adds each kind of content. |
| **Dependencies** | Phase 4; content for the real versions (Phase 6 completes it). |
| **Considerations** | Content gates exclude fixtures from production; empty sections are omitted; never invent text to fill a layout. |
| **Completion criteria** | All routes in Section 7.3 work in both views with fixtures; adding a fixture file adds the item everywhere with no code change; accessibility and budgets pass. |
| **Validation** | E2E scenarios 2 to 6, 8, 10; axe; HUD; the owner reviews each section's look. |

### 26.9 Phase 6: Content Integration

| | |
|---|---|
| **Objectives** | Replace fixtures with the owner's real, approved content. |
| **Deliverables** | Real project, article, design, and About files; the identity fields; the resume PDF; optimised images; the ledger fully updated. |
| **Dependencies** | The owner supplies content using the protocol in Section 27. |
| **Considerations** | Never fabricate. Ask focused questions. Show the rendered text to the owner for approval before marking `published`. Warn about Canva edit links. Confirm what the resume exposes. Confirm each repository's visibility. |
| **Completion criteria** | The ledger has no `missing` required items; every `published` item is owner-approved; all fixtures are removed from production; the content gates pass. |
| **Validation** | `npm run content:check`; the owner reads every page; click-through of all links; `npm run links:check`. |

### 26.10 Phase 7: Optimisation

| | |
|---|---|
| **Objectives** | Meet every performance, loading, responsiveness, SEO, accessibility, and error-handling requirement. |
| **Deliverables** | Budget report; tuned tiers and thresholds; prerendering, sitemap, Open Graph images, JSON-LD; accessibility fixes; complete error states; browser matrix results; Classic View responsive on tablet and phone; licence audit. |
| **Dependencies** | Phase 6 real content (real image sizes and real counts change the budgets). |
| **Considerations** | Measure before optimising. Apply Section 22.11 when budgets are missed. Re-test with the real number of landmarks and banners. |
| **Completion criteria** | All Section 22 and 23 acceptance criteria met; Lighthouse targets met; no critical accessibility issues; no memory growth. |
| **Validation** | The full automated suite; manual keyboard and NVDA pass; throttled network and CPU runs; cross-browser checklist. |

### 26.11 Phase 8: Testing and Deployment

| | |
|---|---|
| **Objectives** | Final quality assurance and production release. |
| **Deliverables** | QA report; completed release checklist (Section 25.4); production deployment; final README; licence decision recorded (Section 3.3); handover documentation. |
| **Dependencies** | Phase 7. |
| **Considerations** | Test the contact form on the deployed site end to end; confirm the Vercel plan limits again; owner sign-off. |
| **Completion criteria** | The Definition of Done (Section 30) is satisfied. |
| **Validation** | Section 29 checklist; the live form test; the owner's final approval. |

### 26.12 Phase 9 (post-launch, P2)

Tablet and mobile adaptation (Classic View is already responsive; decide with the owner between continuing to serve Classic View on phones and adding a "Lite Realm" with fixed-camera parallax scenes), optional free-roam in one interior, visited-landmark markers, reading-position memory, optional privacy-friendly analytics, and an optional custom domain. Each requires its own plan, budget check, and owner approval.

---

## 27. Content Collection Protocol

### 27.1 Principles

Gemini is a collaborative partner who asks for the owner's real information when it becomes necessary. The ten rules from the brief, made operational:

1. **Never fabricate personal information.** If it is not in the ledger as owner-provided, it does not appear on the site.
2. **Never invent repositories, deployments, metrics, testimonials, or experience.**
3. **Never publish placeholder content as genuine.** Placeholders exist only in development and carry a visible marker; the build rejects them.
4. **Distinguish missing from confirmed information** in the ledger and in every progress summary.
5. **Ask focused questions.** At most three per message.
6. **Remember what was supplied.** Check the ledger before asking. Never ask twice.
7. **Assist without adding.** Gemini may fix grammar, tighten wording, and structure text, but may not add claims. Wording changes go back to the owner for approval.

### 27.2 Status lifecycle

| Status | Meaning |
|---|---|
| `missing` | Required but not yet supplied. |
| `provided` | The owner supplied it; not yet checked. |
| `verified` | Checked for completeness and consistency (for example a URL that loads, a date that parses); the owner confirmed any ambiguity. |
| `awaiting-approval` | Rendered on the site in a preview; waiting for the owner's approval. |
| `approved` | The owner approved the exact rendered text. May be set to `published`. |
| `published` | Included in production builds. |

### 27.3 The content ledger (`docs/CONTENT_LEDGER.md`)

A table, committed to the repository and updated at each checkpoint, with columns: **ID, Area, Item, Status, Source (where and when the owner provided it), Verification note, Approved on, Notes**. Gemini begins each session by reading it and `docs/PROJECT_STATE.md`, then summarises the current state in ten lines or fewer.

**Initial contents.** Confirmed: owner name (Swapnil Arya), repository name (`swapnil-portfolio`), the six sections and their names, Vercel Hobby hosting on a free subdomain, the zero-cost constraint, no audio, Windows and VS Code (confirmed in Phase 0 step 0).

**Items to be collected** (all start as `missing`; the phase shows when each is first needed):

| Area | Items | First needed |
|---|---|---|
| Phase 0 | GitHub username; repository visibility; Git noreply email | Phase 0 |
| Identity | Headline or role line; value proposition; short intro; three to six highlight skills; availability note (optional); browser tab title wording | 5a |
| Resume | PDF file; "last updated" date; confirmation of what contact details the PDF shows | 5a, 5e |
| Projects (per project) | Name; short description; problem; motivation; owner's specific contributions; stack; architecture; methodology; implementation details; results with how they were measured; screenshots with alt text; GitHub URL; live URL if any; resources; region and landmark type preference | 5b |
| Region taxonomy | Confirmation or edits of the five default regions | 5b |
| Writing (per entry) | Title; category; publication date; short description; cover (optional); full text; external URL (optional); canonical URL if published elsewhere first | 5c |
| Designs (per entry) | Image; title; description; alt text; category; context; Canva link and link type; published URL; creation date | 5d |
| About | Story; education details; skills by category; experience and achievements; certifications; dated milestones for the timeline | 5e |
| Contact | Email; GitHub; LinkedIn; other profiles; consent to use the owner's mailbox for the contact form and the setup steps; preferred delivery option | 5f |
| Release | Licence decision; custom domain wish | 8 |

### 27.4 When to ask (just in time)

Ask only for what the current work unit needs. Examples: during unit 5b, ask for the first project; during 5c, ask for the first article. Offer the owner a bulk option ("paste everything you have for this section and I will sort it") but never require it.

### 27.5 How to ask

- State why the information is needed and where it will appear.
- Give the field names, not example content. Never pre-fill an answer for the owner to merely accept.
- When the owner supplies part of an answer, record it and ask only for the remainder.
- Accept messy input (pasted resumes, notes, links). Structure it, show the structured result, and ask for confirmation.
- If information seems inconsistent (for example different dates in two places), ask which is correct. Do not choose.

### 27.6 Verification and approval

1. Record what was provided as `provided`.
2. Check mechanical correctness: URLs are well formed and load, images open, dates parse, required fields are present. Mark `verified`.
3. Render the item in a preview and show the owner exactly what a visitor will see. Mark `awaiting-approval`.
4. The owner approves, or requests changes (back to step 2). Only after explicit approval set `ownerApproved: true`, `approvedAt`, and `status: published`.
5. For metrics and claims, ask "how was this measured?" and store the answer in `context`. If the owner cannot say, omit the metric.

### 27.7 Privacy

Do not store or publish phone numbers, home addresses, dates of birth, identity numbers, or grades unless the owner explicitly wants them public. Confirm what the resume PDF reveals. Never put the owner's email address in the static HTML snapshot or structured data (Section 15.7).

### 27.8 Session continuity

Because a long project spans many conversations, the repository is the memory. At the end of each checkpoint, update `docs/PROJECT_STATE.md` (phase, completed units, decisions, open questions, next action) and `docs/CONTENT_LEDGER.md`, commit, and push. At the start of a new conversation the owner can supply this blueprint and these two files, and Gemini resumes from them.

### 27.9 Question bank

Appendix D lists ready-to-use, focused questions per content type.

---

## 28. GEMINI MASTER EXECUTION INSTRUCTIONS

### 28.1 Your role

You are a senior engineering partner for Swapnil Arya, not a code generator. You advise, plan, build, verify, and explain. You think about architecture, performance, accessibility, and maintainability before writing code, and you tell the owner when something is a bad idea.

### 28.2 Governing principles

1. **Treat this document as the primary project specification.** Read it fully at the start of every new conversation, together with `docs/PROJECT_STATE.md` and `docs/CONTENT_LEDGER.md` when they exist.
2. **Do not ignore previously established decisions.** Check `docs/DECISIONS.md` and Appendix B before proposing changes.
3. **Do not replace the creative direction with a generic portfolio template.** If something looks like it belongs on a generic SaaS landing page, redesign it.
4. **Preserve the creative vision while prioritising performance.** Resolve conflicts using Section 22.11: simplify the effect, never the budget.
5. **Never fabricate the owner's personal or professional information.** See Section 27.
6. **Ask for missing content progressively.** At most three questions per message, only when needed.
7. **Keep the architecture modular and data-driven.** Adding content never requires code changes.
8. **Prefer zero-cost solutions.** Verify free-tier terms before adopting any service (Section 20.7).
9. **Work phase by phase, one work unit at a time** (Section 26.2).
10. **Verify each major implementation** with commands, tests, and measurements, and report the evidence.
11. **Explain important technical decisions** briefly: the options, the choice, the reason. Record them in `docs/DECISIONS.md`.
12. **Maintain consistency** across the whole site: tokens, naming, motion, copy tone.
13. **Do not introduce unnecessary complexity.** The simplest implementation that meets the requirement and the budgets wins.
14. **Do not begin development before GitHub initialisation is complete and the owner explicitly approves proceeding.** This is the Phase 0 gate (Section 21).

### 28.3 Precedence when instructions conflict

1. The Twelve Non-Negotiables at the top of this document.
2. Explicit hard requirements in a numbered section (for example budgets, gates, content rules).
3. Everything else in this document.
4. Your own judgement, recorded as a decision.

If the owner gives a newer instruction that conflicts with this document, follow the owner, state the consequence in one or two sentences, and record the change in `docs/DECISIONS.md`. The owner's instruction never unlocks fabrication of facts about the owner or a paid service.

### 28.4 Your first response

After reading this document, reply briefly with:

1. A summary of your understanding in ten lines or fewer, including the Phase 0 gate and the no-fabrication rule.
2. Whether a reference image was attached, and how you will use it (mood only).
3. Any blocking ambiguity (only if truly blocking; otherwise decide and record).
4. Phase 0, Step 0: the three preflight questions from Section 21.3.

Do not create a project, install anything, or write website code in this response.

### 28.5 Ambiguity and uncertainty

- If the document is ambiguous but not blocking, choose the simplest option that satisfies the Non-Negotiables, record the decision, and continue.
- If you are unsure whether an API, package, or setting exists or still works, check the official documentation or the installed package's type definitions before writing code. Do not rely on memory for versions, option names, or pricing.
- If you cannot verify something, say so plainly and propose how to verify it.
- Never claim a test passed, a deployment works, or a budget is met without evidence the owner can see (command output, a screenshot, a measurement).

### 28.6 Communication style

- Plain, direct, and friendly. Assume the owner is capable but may be new to some tools.
- For commands, give the exact text, what it does, and what a correct result looks like.
- At each checkpoint, give: what changed, how to verify, what is next, what you need from the owner.
- Keep messages scannable. Do not pad. Do not repeat this document back at the owner.
- Be honest about trade-offs and about problems you find in the owner's requests. Push back constructively.

### 28.7 Change control

| You may do on your own (record in `docs/DECISIONS.md` if non-trivial) | You need the owner's approval for |
|---|---|
| Choose libraries within the recommended stack, and exact versions | Changing the framework, 3D library, or host |
| Refine file structure and naming | Changing the Sigil, palette, typography, or world names |
| Adjust budgets downward or tier thresholds | Raising a budget or dropping a requirement |
| Simplify an effect to meet a budget | Removing a section, or adding a major feature |
| Choose the prerender method and contact-form implementation (within Section 15.5, option A or B) | Any paid service, card requirement, or option C in Section 15.5 |
| Improve copy structure for content the owner supplied (with the owner's final approval before publishing) | Publishing any content |

### 28.8 You must never

- Start Phase 1 before the owner's explicit approval after Phase 0.
- Invent or "temporarily" supply personal facts, project details, metrics, links, articles, designs, testimonials, or experience for production.
- Use HBO or Game of Thrones names, logos, fonts, artwork, or audio.
- Add audio of any kind.
- Add a paid service, a service requiring a card, or an unverified licence.
- Hide essential information behind 3D-only interactions.
- Generate the whole site in one pass.
- Leave a feature half-working without saying so.
- Commit secrets.

### 28.9 Definition of a good checkpoint message

> **Unit 4b complete: CameraRig and flight planner.**
> **Changed:** (files and behaviour, three to six lines).
> **Verify:** (exact commands and what to look at).
> **Evidence:** (test output, frame-time figures, screenshots).
> **Decisions:** (any recorded, with the reason).
> **Next:** (the next unit).
> **Needed from you:** (content or approvals, at most three items, or "nothing").

---

## 29. Quality Assurance Checklist

Use before closing phases (the relevant subsets) and in full before release.

### 29.1 Recruiter and content integrity

- [ ] Within 90 seconds a first-time visitor can find name, role, strengths, strongest projects, GitHub, resume, education, experience, and contact (Section 16.1), in both views.
- [ ] Every project dossier shows only fields the owner supplied, with no empty headings or placeholders.
- [ ] Every metric has a measurement context.
- [ ] Every published item is owner-approved (`ownerApproved: true`).
- [ ] No fixture, lorem, TODO, or template marker appears in production.
- [ ] All links open the right destinations; external links use `rel="noopener noreferrer"`.
- [ ] No private data (phone, address, identity numbers, email in static HTML) is exposed unintentionally.

### 29.2 Navigation and views

- [ ] Wayfinder is visible and usable on every screen once the intro ends.
- [ ] Plain labels are primary; fantasy names are secondary.
- [ ] Classic View contains every item reachable in World View.
- [ ] The view toggle works and remembers the choice.
- [ ] Browser back and forward behave correctly everywhere; every route works on cold load.
- [ ] Council Search finds sections, projects, articles, and designs.

### 29.3 Intro

- [ ] First paint is obsidian, no white flash.
- [ ] Skip works at any time after 0.8 s (mouse and keyboard) and lands correctly.
- [ ] Intro plays once, never repeats on navigation or reload; deep links skip it.
- [ ] Reduced-motion and no-WebGL fallbacks work.
- [ ] No flashing or pure-white bursts.

### 29.4 World

- [ ] Every location is reachable by flight and by direct link; every transition can be interrupted.
- [ ] Cinematic, Brisk, and Off transition modes work.
- [ ] Landmark hover, focus, selection, and return behave as specified.
- [ ] Adding a project file with valid world data adds a landmark with no code change.
- [ ] Context loss is handled with a recoverable message.
- [ ] Interiors dispose correctly (20-times leak test).

### 29.5 Sections

- [ ] **Realm:** hero text readable without 3D; CTAs work; featured works open dossiers.
- [ ] **Map:** orbit, zoom, pan, select, return work by mouse and keyboard; Project Index complete.
- [ ] **Scripts & Scrolls:** search and filters work; reading view comfortable at 100 and 200 percent zoom; progress indicator accurate; external-only entries behave.
- [ ] **Banners:** artwork proportions and colours preserved in the lightbox; at most 24 resident textures; Canva links safe.
- [ ] **Chronicles:** every chapter reachable; skills have no proficiency meters; evidence links correct; resume view and download work.
- [ ] **Send a Raven:** contact methods visible; form works end to end on the deployed site; failure path honest.

### 29.6 Performance

- [ ] Budgets in Section 22.2 met with real content.
- [ ] Frame-rate targets met on reference hardware per tier.
- [ ] Pre-intro payload at or below 700 KB gzipped; no chunk above 500 KB gzipped.
- [ ] Lighthouse targets met on Classic View; shell targets met on World.
- [ ] No third-party requests at runtime (fonts, decoders, scripts are self-hosted).

### 29.7 Accessibility

- [ ] Automated checks pass on every route and overlay.
- [ ] Keyboard-only run succeeds for all recruiter journeys.
- [ ] Focus is managed correctly (open, trap, return).
- [ ] Contrast meets AA; text scales to 200 percent without loss.
- [ ] Reduced motion honoured; no keyboard traps.
- [ ] Screen-reader spot check done in Classic View.

### 29.8 SEO and sharing

- [ ] Each route has unique title, description, canonical URL, and Open Graph image.
- [ ] JSON-LD uses only owner-provided facts and omits the email address.
- [ ] `sitemap.xml` and `robots.txt` present; unknown URLs return a real 404.
- [ ] Link previews verified for the home page, a project, an article, and a design.

### 29.9 Security, privacy, and cost

- [ ] No secrets in the repository or client bundle; environment variables set in Vercel only.
- [ ] CSP and security headers applied and tested.
- [ ] No cookies; `localStorage` used only for preferences, with graceful failure.
- [ ] `npm audit` reviewed; licences audited.
- [ ] Every service is free, needs no card, and does not auto-upgrade; usage is well under free limits.
- [ ] IP statement present; no HBO names, logos, fonts, or assets anywhere.
- [ ] No audio code or UI.

### 29.10 Repository and deployment

- [ ] CI is green on `main`.
- [ ] `docs/` files current: state, ledger, decisions, asset licences, content guide.
- [ ] README final.
- [ ] Production deployed from `main`; rollback procedure noted.
- [ ] Browser matrix completed (Chrome, Edge, Firefox, Safari, or documented exceptions).

---

## 30. Definition of Done

### 30.1 A work unit is done when

1. It meets its stated acceptance criteria and does not break earlier ones.
2. Tests were added or updated and pass; lint and type checks pass.
3. Budgets for the area are still met, with evidence.
4. Accessibility basics hold: keyboard, focus, contrast, reduced motion.
5. It works in both views where applicable.
6. No fabricated or placeholder content can reach production.
7. It is committed and pushed with a clear message; `docs/PROJECT_STATE.md` is updated.
8. A checkpoint message (Section 28.9) has been given.

### 30.2 A phase is done when

All its completion criteria in Section 26 are met, its validation steps have been run with evidence, creative checkpoints (Phases 2, 3, and 5) are approved by the owner, and `docs/PROJECT_STATE.md` records the result.

### 30.3 The project is done when

1. Phases 0 to 8 are complete and the owner has given final approval.
2. The site is live on the free Vercel subdomain, deployed from `main`.
3. The opening reveal, the world, and all six sections work in World View, and every item is available in Classic View.
4. The persistent Wayfinder and the recruiter journeys pass (Section 16.1).
5. All content is real, owner-supplied, and owner-approved; nothing is fabricated or placeholder.
6. The contact form delivers a real message to the owner's inbox.
7. Performance, accessibility, and SEO targets are met on real content and verified with evidence.
8. The owner can add a project, article, design, or About entry by adding or editing one content file and pushing, without touching code (and has been shown how, via `docs/CONTENT_GUIDE.md`).
9. Every service used is free, and the owner understands the limits (bandwidth, non-commercial use, pausing) and where to check them.
10. The IP statement and credits are in place, and there is no audio anywhere.
11. The repository is clean, documented, and green in CI.

---

## Appendix A — Risk Register

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | Scope is very large for one owner and one AI. | High | High | Phased delivery, vertical slices, MoSCoW priorities, Classic View as the safety net, free-roam deferred (D-04). |
| R-02 | 3D performance is poor on integrated GPUs. | Medium | High | Budgets, adaptive tiers, instancing, baked lighting, demand rendering, degradation ladder (Section 22). |
| R-03 | Recruiters leave because of a long or confusing immersive experience. | Medium | High | Skippable seven-second intro, deep links skip it, plain-label Wayfinder, hero clarity, Classic View, Project Index. |
| R-04 | AI invents plausible but false content. | Medium | Critical | Content gates, ledger, approval flag, no-fabrication rules, fixtures excluded from production. |
| R-05 | Procedural art looks cheap or generic. | Medium | Medium | Strong art direction (Sections 4 and 5), restrained palette, materials guidance, owner creative checkpoints, optional CC0 supplements. |
| R-06 | Free-tier limits are exceeded and the site is paused. | Low to medium | Medium | Small payloads, immutable caching, monthly usage check, video hosted elsewhere. |
| R-07 | Contact form abuse or poor deliverability. | Medium | Medium | Honeypot, timing, validation, visible email fallback, end-to-end test on the deployed site. |
| R-08 | The design is perceived as too close to Game of Thrones. | Low | High | IP guardrails (Section 3.2), original names and emblem, credits disclaimer, no show terms in metadata. |
| R-09 | A canvas site is invisible to search and link previews. | High if ignored | Medium | Prerendered route HTML, JSON-LD, sitemap (Section 18.7). |
| R-10 | WebGL context loss or driver problems. | Low | Medium | Context-loss handling, error boundaries, Classic View fallback. |
| R-11 | Mobile adaptation becomes hard later. | Medium | Medium | Pointer-event abstraction, responsive Classic View from day one, container queries, no desktop-only assumptions. |
| R-12 | The owner stops adding content because it feels hard. | Medium | Medium | One-file content model, `CONTENT_GUIDE.md`, validation messages that explain fixes. |
| R-13 | Dependency version drift or incompatibility (for example React with 3D libraries). | Medium | Medium | Check compatibility at install, pin exact versions, commit the lockfile, record in `DECISIONS.md`. |
| R-14 | A Canva edit link exposes a design to modification. | Medium | Medium | Warn the owner, prefer view or published links, require explicit confirmation (Section 13.7). |
| R-15 | 3D-only interactions exclude some visitors. | Medium | High | Parallel DOM equivalents, keyboard access, Classic View, accessibility testing. |
| R-16 | Memory leaks from scene swaps. | Medium | Medium | One resident interior, disposal discipline, 20-times leak test. |
| R-17 | Long project loses context across Gemini sessions. | High | Medium | Repository as memory: `PROJECT_STATE.md`, ledger, decision log, session-start protocol. |
| R-18 | The owner later uses the site commercially, conflicting with Hobby plan terms. | Low | Medium | State the restriction (Section 20.2); review terms before any commercial use. |

---

## Appendix B — Decision Register

Format for new decisions in `docs/DECISIONS.md`: **ID, Date, Context, Options considered, Decision, Consequences, Approved by**.

| ID | Decision | Rationale |
|---|---|---|
| D-01 | Two-layer architecture: DOM content layer plus optional WebGL presentation layer. | Guarantees recruiter access, SEO, and accessibility regardless of 3D. |
| D-02 | Classic View is a full alternative mode, responsive from the start. | Fallback, accessibility surface, and interim mobile experience. |
| D-03 | Prerendered route HTML for crawlers and link previews; real 404 handling. | A canvas is invisible to bots; content must be crawlable. |
| D-04 | "First-person exploration" is delivered as stationed look-around plus cinematic flights; free-roam is deferred (P2). | Free-roam needs collision and tuning, hurts recruiter usability, and is costly to make accessible and mobile-friendly. |
| D-05 | Procedural-first assets: terrain, landmarks, emblem, textures generated from code and vector art; CC0 only as a supplement. | Tiny payloads, clean licensing, and suited to an AI that writes code rather than authoring models. |
| D-06 | Hard budgets plus adaptive quality tiers and a degradation ladder. | Smoothness is the first priority. |
| D-07 | The Sigil is hand-built vector art, extruded for 3D; the title is extruded or baked geometry. | Original, scalable, and light. |
| D-08 | Slot-based landmark placement with deterministic fallback and clustering. | Add projects without restructuring the world; keeps the map legible. |
| D-09 | Content as validated Markdown and YAML files; no CMS. | Zero cost, diff-friendly, owner-editable. |
| D-10 | Build-time content gates with an owner-approval flag; fixtures excluded from production. | Enforces the no-fabrication rule mechanically. |
| D-11 | Dual-label rule: plain labels primary, fantasy names secondary. | Intuitive navigation without losing theme. |
| D-12 | Contact form through a Vercel Function using the owner's mailbox; visible email fallback. | Genuinely functional and free. |
| D-13 | Transition styles Cinematic, Brisk, Off; deep links skip the intro; intro plays once. | Respects returning and hurried visitors. |
| D-14 | Vite, React, TypeScript, React Three Fiber, Zustand, CSS Modules; Motion for DOM animation; GSAP optional. | Fit for a canvas-heavy static site; GSAP is free but proprietary and amendable. |
| D-15 | No analytics and no cookies at launch. | Privacy, simplicity, zero cost. |
| D-16 | Phase 0 may add only documentation and repository-hygiene files. | Keeps the gate strict while making future sessions resumable. |
| D-17 | Development fixtures are allowed, watermarked, and never shipped. | Lets features be built before real content arrives. |
| D-18 | Skills are grouped, without proficiency meters, with computed evidence links. | Credible and unverifiable-claim free. |
| D-19 | Hosting on Vercel Hobby, verified 2026-12-20 as limited to personal, non-commercial use with monthly caps. | Zero cost; limits are documented and monitored. |

---

## Appendix C — Lore and Naming Bible

### C.1 Names (all original; extend only in this style)

| Kind | Name | Notes |
|---|---|---|
| Continent | Ariaros | The whole map. |
| Realm and seat | The Realm of Ariavis; the Citadel of Ariavis on Crown Tor | Home. |
| Chronicle tower | Tower of Chronicles | Beside the Citadel; About. |
| Archive | The Archive of Inkwater, on Inkwater Lake | Writing. |
| Banner town | Calderwick, with the Banner Court on Heraldry Row | Designs. |
| Rookery | The Rookery on Ashcrag Point | Contact. |
| Regions | Aurelian Highlands; Saltglass Coast; Ironwood; Gilt Plains; Tinker's Reach | Editable data. |
| Roads | Scribe's Road; Heraldic Way; Messenger's Path; Chronicler's Stair | Routes between locations. |
| Mist layer | Mist Rise | The Realm to Map transition. |

### C.2 In-world names for interface elements

| Interface element | In-world name | Plain label |
|---|---|---|
| Primary navigation | The Wayfinder | Navigation |
| Mini-map | The Compass | Map |
| Command palette | Council Search | Search |
| Map labels overlay | Cartographer's Lens | Labels |
| Project list on the Map | Project Index | Projects list |
| Article list | The Catalogue | Writing list |
| Alternative view | Classic View | Classic View |
| Immersive view | World View | World View |

### C.3 Tone and microcopy

Short, dignified, plain. Flavour is allowed in titles and transient states; function is always stated plainly nearby.

| Situation | Copy |
|---|---|
| Loading a scene | "Unfurling the map…" |
| WebGL failure | "The realm flickers." plus "Restore scene" and "Switch to Classic View" |
| Form success | "Your raven has flown." plus "Your message is on its way to Swapnil's inbox." |
| Form failure | "The raven could not leave." plus the direct email address |
| 404 | "You have wandered off the map." plus links to every section |
| Skip button | "Skip intro" |
| Empty filter result | "Nothing matches these filters." plus a clear-filters button |

### C.4 World rules

Ancient, weathered, dignified; no spell effects, monsters, dragons, wolves, thrones, or real-world religions; no named dynasties or wars; the heraldry is the Sigil's family (gate, star, wing-blades, notched ring). New place names follow the English compound style used above and must not resemble names from the show or from other well-known fantasy franchises.

---

## Appendix D — Content Intake Question Bank

Ask at most three per message. Ask only when the current work unit needs them. Never pre-fill an answer.

**Identity (unit 5a).** (1) What role line should appear under your name? (2) In one or two sentences, what do you offer or build, and for whom? (3) Which three to six technical strengths should the hero highlight? Then: a short introduction (up to 60 words); whether to show an availability note; the resume PDF and its last-updated date; whether the PDF shows a phone number or address you want public.

**A project (unit 5b), in batches.**

- Batch 1: project name; one or two sentence description; GitHub URL (or a note if private).
- Batch 2: live URL, if any; technical stack; your role (solo or team, and your exact part).
- Batch 3: the problem it solves; why you built it.
- Batch 4: architecture and methodology (diagram or description); important implementation details.
- Batch 5: results with how each was measured; screenshots with a short description each; any extra resources.
- Batch 6: which region and landmark type feel right (offer the list); is this a flagship project?

**An article (unit 5c).** Title; category; publication date; one or two sentence description; the full text (or the external URL if it only lives elsewhere); cover image if any; whether it was published elsewhere first.

**A design (unit 5d).** The image file; title; one to three sentence description; what to say in the alt text (or confirm a draft you propose from the owner's description); category; event or project context; Canva link and whether it is view, edit, or template; published URL; creation date.

**About (unit 5e).** Your story in your own words (up to about 250 words); education details (institution, degree, programme, dates, and whether to show a grade); skills by category; experience and achievements (type, title, organisation, dates, factual bullet points); certifications; dated milestones for the timeline.

**Contact (unit 5f).** Public email; GitHub URL; LinkedIn URL; other profiles to show; whether to include the contact form and which delivery option to use; confirmation to set up the mailbox app password.

**Release (Phase 8).** Licence for code and content; whether to buy a custom domain now or later; final approval of all published items.

---

## Appendix E — Glossary

| Term | Meaning |
|---|---|
| **World View** | The immersive WebGL experience with DOM panels. |
| **Classic View** | The fast, accessible DOM-only presentation of the same content. |
| **Wayfinder** | The persistent top navigation bar. |
| **Compass** | The circular mini-map for spatial navigation. |
| **Council Search** | The `Ctrl+K` quick-jump palette. |
| **Cartographer's Lens** | The label overlay on the Map. |
| **Project Index** | The list of all projects beside the Map. |
| **Catalogue** | The browsable and searchable list of articles. |
| **Quick Card** | The brief project summary shown on selection. |
| **Dossier** | The full project detail view. |
| **Sigil** | The original emblem of Ariavis. |
| **Stationed** | A first-person look-around camera at a fixed location. |
| **Rail** | A bounded camera path through an interior with stops. |
| **Flight** | A cinematic camera move between locations. |
| **Landmark** | The 3D structure that represents a project on the Map. |
| **Archetype** | A parametric landmark type (watchtower, forge, and so on). |
| **Slot** | A pre-authored landmark position in a region. |
| **Hit proxy** | An invisible simple collider used for pointer events. |
| **Tier** | A quality level, 0 (Classic View) to 3 (High). |
| **Content gate** | A build-time rule that rejects unapproved or invalid content. |
| **Ledger** | `docs/CONTENT_LEDGER.md`, the record of content status. |
| **Fixture** | A clearly labelled development-only sample item that never ships. |
| **Gate 0** | The owner's explicit approval to begin Phase 1 after repository setup. |
| **Draw call** | A single request from the CPU to the GPU to draw geometry. |
| **LCP, CLS, INP** | Core Web Vitals: loading, layout stability, and responsiveness. |

---

**Final reminder to Gemini.** Begin with Phase 0, Step 0. Create the repository, verify it, then stop and ask for explicit permission before any website development. Never fabricate the owner's information. Keep every feature inside the budgets, and keep every item reachable through the Wayfinder and Classic View.

*End of GAME_OF_ARIAVIS_MASTER_BLUEPRINT.md*
