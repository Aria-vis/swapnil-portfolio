import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { validateContent } from '../../scripts/lib/validateContent';

const tempDirs: string[] = [];

function createTempWorkspace(): {
  rootDir: string;
  contentDir: string;
  publicDir: string;
} {
  const rootDir = mkdtempSync(join(tmpdir(), 'ariavis-gates-'));
  tempDirs.push(rootDir);
  const contentDir = join(rootDir, 'content');
  const publicDir = join(rootDir, 'public');

  mkdirSync(join(contentDir, 'world'), { recursive: true });
  mkdirSync(join(contentDir, 'projects'), { recursive: true });
  mkdirSync(join(contentDir, 'writing'), { recursive: true });
  mkdirSync(join(contentDir, 'designs'), { recursive: true });
  mkdirSync(join(contentDir, 'about'), { recursive: true });
  mkdirSync(publicDir, { recursive: true });

  writeFileSync(
    join(contentDir, 'site.yaml'),
    `projectName: GAME OF ARIAVIS
ownerName: Swapnil Arya
repository: swapnil-portfolio
tabTitle: Swapnil Arya — Game of Ariavis
seoDefaultDescription: Portfolio site
hero:
  status: draft
  ownerApproved: false
  resumeLinked: false
links: {}
`,
  );

  writeFileSync(
    join(contentDir, 'world', 'regions.yaml'),
    `regions:
  - id: aurelian-highlands
    name: Aurelian Highlands
    theme: AI and ML
    direction: north
    terrainStyle: alpine-peaks
    colour: "#C9A24B"
`,
  );

  writeFileSync(
    join(contentDir, 'world', 'slots.yaml'),
    `slots:
  - id: ah-01
    region: aurelian-highlands
    position: { x: -300, z: -600 }
`,
  );

  return { rootDir, contentDir, publicDir };
}

function writeValidProject(
  contentDir: string,
  slug: string,
  options: { ownerApproved?: boolean; approvedAt?: string | null } = {},
): void {
  const dir = join(contentDir, 'projects', slug);
  mkdirSync(join(dir, 'assets'), { recursive: true });
  writeFileSync(
    join(dir, 'assets', 'shot.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
  );
  const ownerApproved = options.ownerApproved ?? true;
  const approvedAtLine =
    options.approvedAt === null
      ? ''
      : `approvedAt: "${options.approvedAt ?? '2026-12-20'}"`;

  writeFileSync(
    join(dir, 'index.md'),
    `---
title: "Verified Test Project"
summary: "An owner-approved test fixture for content gate verification."
depth: compact
stack:
  - { name: "TypeScript", group: "Languages" }
links:
  repo: "https://github.com/Aria-vis/example"
contributions:
  - "Implemented the verification pipeline."
media:
  - src: "assets/shot.svg"
    alt: "Verified screenshot"
world:
  region: aurelian-highlands
  archetype: observatory
  slot: ah-01
status: published
ownerApproved: ${ownerApproved}
${approvedAtLine}
provenance: owner-provided
---

## Problem

Clear problem statement.
`,
  );
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Section 19.8 build-time content gates', () => {
  it('passes valid repository content and keeps fixtures out of production bundle', () => {
    const outcome = validateContent({
      rootDir: process.cwd(),
      includeFixtures: false,
    });
    expect(outcome.ok).toBe(true);
    expect(outcome.bundle?.projects.every((p) => !p.isFixture)).toBe(true);
    expect(outcome.bundle?.fixtureProjects).toEqual([]);

    const devOutcome = validateContent({
      rootDir: process.cwd(),
      includeFixtures: true,
    });
    expect(devOutcome.ok).toBe(true);
    expect(devOutcome.bundle?.fixtureProjects).toHaveLength(1);
    expect(devOutcome.bundle?.fixtureWriting).toHaveLength(1);
    expect(devOutcome.bundle?.fixtureDesigns).toHaveLength(1);
  });

  it('accepts an owner-approved, schema-valid published project', () => {
    const { rootDir, contentDir, publicDir } = createTempWorkspace();
    writeValidProject(contentDir, 'valid-project');

    const outcome = validateContent({ rootDir, contentDir, publicDir });
    expect(outcome.ok).toBe(true);
    expect(outcome.bundle?.projects).toHaveLength(1);
    expect(outcome.bundle?.placement.placements).toHaveLength(1);
  });

  it('fails when ownerApproved is false or approvedAt is missing', () => {
    const { rootDir, contentDir, publicDir } = createTempWorkspace();
    writeValidProject(contentDir, 'unapproved', { ownerApproved: false });

    const res1 = validateContent({ rootDir, contentDir, publicDir });
    expect(res1.ok).toBe(false);
    expect(res1.errors.some((e) => e.includes('ownerApproved: true'))).toBe(
      true,
    );

    const {
      rootDir: r2,
      contentDir: c2,
      publicDir: p2,
    } = createTempWorkspace();
    writeValidProject(c2, 'no-date', {
      ownerApproved: true,
      approvedAt: null,
    });
    const res2 = validateContent({
      rootDir: r2,
      contentDir: c2,
      publicDir: p2,
    });
    expect(res2.ok).toBe(false);
    expect(res2.errors.some((e) => e.includes('approvedAt'))).toBe(true);
  });

  it('fails on placeholder text markers (TODO, TBD, lorem, PENDING, {{OWNER, <...>)', () => {
    const markers = [
      'TODO fix summary',
      'TBD later',
      'lorem ipsum dolor',
      'PENDING copy',
      '{{OWNER:headline}}',
      '<project name>',
    ];

    for (const marker of markers) {
      const { rootDir, contentDir, publicDir } = createTempWorkspace();
      const dir = join(contentDir, 'projects', 'marker-test');
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        join(dir, 'index.md'),
        `---
title: "Marker Test"
summary: "${marker}"
depth: compact
stack:
  - { name: "TypeScript", group: "Languages" }
links:
  repo: "https://github.com/Aria-vis/example"
world:
  region: aurelian-highlands
  archetype: observatory
status: published
ownerApproved: true
approvedAt: "2026-12-20"
provenance: owner-provided
---
`,
      );
      const res = validateContent({ rootDir, contentDir, publicDir });
      expect(res.ok, `Expected failure for marker "${marker}"`).toBe(false);
    }
  });

  it('fails on non-https URLs, missing images, missing alt text, and result without context', () => {
    const { rootDir, contentDir, publicDir } = createTempWorkspace();
    const dir = join(contentDir, 'projects', 'bad-links');
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'index.md'),
      `---
title: "Broken Project"
summary: "Tests multiple invalid fields."
depth: compact
stack:
  - { name: "TypeScript", group: "Languages" }
links:
  repo: "http://github.com/insecure"
results:
  - metric: "Latency"
    value: "20ms"
    context: ""
media:
  - src: "assets/missing.png"
    alt: ""
world:
  region: unknown-region
  archetype: observatory
status: published
ownerApproved: true
approvedAt: "2026-12-20"
provenance: owner-provided
---
`,
    );

    const res = validateContent({ rootDir, contentDir, publicDir });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('https://'))).toBe(true);
    expect(res.errors.some((e) => e.includes('context'))).toBe(true);
    expect(res.errors.some((e) => e.includes('alt text'))).toBe(true);
  });

  it('fails when Canva edit link lacks explicit editLinkConfirmed', () => {
    const { rootDir, contentDir, publicDir } = createTempWorkspace();
    writeFileSync(join(contentDir, 'designs', 'poster.svg'), '<svg></svg>');
    writeFileSync(
      join(contentDir, 'designs', 'poster.yaml'),
      `title: "Event Poster"
description: "Poster created for a workshop."
image: "./poster.svg"
alt: "Gold geometric crest poster"
category: "Posters"
canva:
  url: "https://www.canva.com/design/example/edit"
  linkType: edit
status: published
ownerApproved: true
approvedAt: "2026-12-20"
provenance: owner-provided
`,
    );

    const res = validateContent({ rootDir, contentDir, publicDir });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('editLinkConfirmed'))).toBe(true);
  });

  it('fails when Realm hero is published without owner identity or linked resume PDF is missing', () => {
    const { rootDir, contentDir, publicDir } = createTempWorkspace();
    writeFileSync(
      join(contentDir, 'site.yaml'),
      `projectName: GAME OF ARIAVIS
ownerName: Swapnil Arya
repository: swapnil-portfolio
tabTitle: Swapnil Arya — Game of Ariavis
seoDefaultDescription: Portfolio site
hero:
  status: published
  ownerApproved: false
  resumeLinked: true
links: {}
`,
    );

    const res = validateContent({ rootDir, contentDir, publicDir });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('headline'))).toBe(true);
    expect(res.errors.some((e) => e.includes('resume.yaml'))).toBe(true);
  });

  it('fails when referenced project image is missing on disk or slot/region is invalid', () => {
    const { rootDir, contentDir, publicDir } = createTempWorkspace();
    const dir = join(contentDir, 'projects', 'missing-img');
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'index.md'),
      `---
title: "Missing Image Project"
summary: "Checks missing image path on disk and unknown slot."
depth: compact
stack:
  - { name: "TypeScript", group: "Languages" }
links:
  repo: "https://github.com/Aria-vis/example"
media:
  - src: "assets/does-not-exist.png"
    alt: "Missing diagram"
world:
  region: aurelian-highlands
  archetype: observatory
  slot: nonexistent-slot
status: published
ownerApproved: true
approvedAt: "2026-12-20"
provenance: owner-provided
---
`,
    );

    const res = validateContent({ rootDir, contentDir, publicDir });
    expect(res.ok).toBe(false);
    expect(
      res.errors.some((e) => e.includes('missing media[0] image file')),
    ).toBe(true);
    expect(res.errors.some((e) => e.includes('unknown slot'))).toBe(true);
  });
});
