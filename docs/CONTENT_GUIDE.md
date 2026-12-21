# Content Authoring & Approval Guide

Every section of **GAME OF ARIAVIS** reads exclusively from validated YAML and Markdown files inside [`content/`](../content/).

## Directory Map

- `content/site.yaml`: Owner name, links (`github`, `linkedin`, `other`), optional obfuscated email parts (`contact.emailParts`), and published Realm Hero fields.
- `content/projects/<slug>/index.md`: One folder per project (`depth: showcase | compact`, YAML frontmatter + Markdown sections `## Problem`, `## Motivation`, `## Architecture`, `## Methodology`, `## Implementation`).
- `content/writing/<slug>.md`: Technical essays and notes (`category`, `publishedAt`, `summary`, optional `externalUrl`, Markdown body).
- `content/designs/<slug>.yaml`: Graphic designs, posters, or mockups (`image`, mandatory `alt`, `category`, safe `canva.linkType: view | template`).
- `content/about/`: `story.md`, `education.yaml`, `skills.yaml`, `experience.yaml`, `resume.yaml`.

## Approval & Safety Envelope

Before any record ships in production (`npm run build`):

1. Set `status: published` and `ownerApproved: true`.
2. Supply `approvedAt: 'YYYY-MM-DD'` and `provenance` (`owner-provided` or `derived-from-approved`).
3. Remove all placeholder words (`TODO`, `TBD`, `PENDING`, `lorem`, `<...>`).
4. Canva URLs must never use `linkType: edit` or expose `/edit` links unless `editLinkConfirmed: true`.

## Commands

- Validate all content and world placement: `npm run content:check`
- Optimize raster/SVG images via Sharp into `public/generated-media/`: `npm run images:build`
- Enforce full production launch readiness (`site.hero.status === 'published'`, showcase dossier depth, about sections): `ARIAVIS_REQUIRE_LAUNCH=true npm run content:check`
- Regenerate static Realm posters: `npm run posters:build`
