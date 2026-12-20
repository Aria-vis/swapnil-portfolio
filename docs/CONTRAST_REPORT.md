# Contrast & Accessibility Report

Generated and verified for **Phase 2 (Creative Foundation)** against WCAG 2.2 Level AA thresholds (`>= 4.5:1` for normal body/UI text, `>= 3.0:1` for large text, focus indicators, and non-text graphical boundaries).

## 1. Computed Semantic Token Audit (`src/core/contrast.ts`)

Every active text-on-surface pair in `src/core/contrast.ts` passes `4.5:1` (verified by `tests/unit/contrast.test.ts`):

| Pair                 | Foreground | Background |     Ratio |   Required | Result  | Usage                                           |
| :------------------- | :--------- | :--------- | --------: | ---------: | :-----: | :---------------------------------------------- |
| Bone on Obsidian     | `#EDE6D6`  | `#0B0A09`  | 15.91 : 1 | >= 4.5 : 1 | PASS AA | Primary text on page canvas                     |
| Bone on Basalt       | `#EDE6D6`  | `#1A1613`  | 14.46 : 1 | >= 4.5 : 1 | PASS AA | Primary text inside Basalt panels & dialogs     |
| Bone on Slate Ash    | `#EDE6D6`  | `#2A2622`  | 12.08 : 1 | >= 4.5 : 1 | PASS AA | Passive stack chips & raised surfaces           |
| Ash on Obsidian      | `#8F877B`  | `#0B0A09`  |  5.58 : 1 | >= 4.5 : 1 | PASS AA | Muted metadata on dark page                     |
| Ash on Basalt        | `#8F877B`  | `#1A1613`  |  5.07 : 1 | >= 4.5 : 1 | PASS AA | Muted captions & subtitles inside Basalt panels |
| Gold on Obsidian     | `#C9A24B`  | `#0B0A09`  |  8.25 : 1 | >= 4.5 : 1 | PASS AA | Links & headings on dark background             |
| Gold on Basalt       | `#C9A24B`  | `#1A1613`  |  7.49 : 1 | >= 4.5 : 1 | PASS AA | Secondary buttons, links & titles on Basalt     |
| Amber on Basalt      | `#E8B04A`  | `#1A1613`  |  9.19 : 1 | >= 4.5 : 1 | PASS AA | Hover & focus ring highlights on Basalt         |
| Ink on Parchment     | `#2A2118`  | `#E6D9B8`  | 11.27 : 1 | >= 4.5 : 1 | PASS AA | Long-form reading surface                       |
| Ink on Vellum        | `#2A2118`  | `#F2E9D0`  | 13.05 : 1 | >= 4.5 : 1 | PASS AA | Parchment chips & lightest highlight            |
| Ink on Gold          | `#2A2118`  | `#C9A24B`  |  6.59 : 1 | >= 4.5 : 1 | PASS AA | Primary CTA button & active chip text           |
| Ink on Amber         | `#2A2118`  | `#E8B04A`  |  8.08 : 1 | >= 4.5 : 1 | PASS AA | Primary CTA button hover text                   |
| Crimson on Parchment | `#8E1B1F`  | `#E6D9B8`  |  6.44 : 1 | >= 4.5 : 1 | PASS AA | Wax seal / emphasis text on parchment           |
| Bone on Verdigris    | `#EDE6D6`  | `#2F6F66`  |  4.71 : 1 | >= 4.5 : 1 | PASS AA | Informational status badge fill                 |

## 2. Guardrails & Non-Text Tokens

- **No muted `Ash` text on `Slate Ash`:** `#8F877B` on `#2A2622` falls below `4.5:1` and is restricted by design. Raised `Slate Ash` surfaces exclusively use `#EDE6D6` (`Bone`) or `#C9A24B` (`Gold`) foregrounds.
- **No `Bronze` or `Iron` body text:** `#8C5A2B` (`Bronze`) and `#4A443D` (`Iron`) are strictly structural border/trim tokens (`>= 1px` framing lines and dividers), never body or label text.
- **Keyboard Focus Indicators:** Global `:focus-visible` outlines use `2px solid #E8B04A` (`Amber`) with `3px` offset (`>= 9:1` against Basalt/Obsidian) on dark surfaces, switching to high-contrast ink focus rings where needed.
- **Target Sizes:** Interactive controls in `Wayfinder`, `Button`, `Drawer`, `Dialog`, and `LightboxShell` enforce `min-height: 44px` (`--target-min`) / `min-width: 44px` for icon-only actions.

## 3. Automated `axe-core` Audit (`tests/unit/accessibility.test.tsx`)

- `axe-core@4.14.1` checks landmarks, heading order, form/button labels, ARIA roles/attributes, focusable modal semantics, and table headers across:
  - Classic Home route (`/` inside `ClassicLayout` with `Wayfinder`, `Skip to content`, `main`, `footer`)
  - Dev-only Style Guide (`/style-guide` covering `Sigil`, swatches, contrast table, typography, all 29 icons, interactive chips, buttons, and tooltips)
  - Open modal overlays (`Dialog`, `Drawer`, `LightboxShell`, and `SettingsDialog`)
- `color-contrast` in JSDOM is disabled inside `axe.run(...)` solely because JSDOM lacks layout/canvas CSS custom-property painting; contrast compliance is verified mathematically against exact sRGB WCAG 2.2 luminance math in `tests/unit/contrast.test.ts`.
