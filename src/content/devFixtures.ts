import { getDevFixtureWorldProjects } from '@/content/devWorldFixtures';
import type {
  PortfolioAbout,
  PortfolioDesign,
  PortfolioHero,
  PortfolioProject,
  PortfolioWriting,
} from '@/content/portfolioTypes';

function makeSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getDevFixtureHero(): PortfolioHero | null {
  if (!import.meta.env.DEV) {
    return null;
  }

  return {
    headline: 'FIXTURE: Systems & Full-Stack Builder',
    valueProposition:
      'Development fixture hero preview while owner intake is in progress.',
    intro:
      'This local-only preview demonstrates the Realm hero panel geometry, contrast scrim, highlight chips, and Classic/World parity before real owner copy arrives.',
    highlights: [
      'TypeScript',
      'React',
      'Three.js',
      'Python',
      'Distributed Systems',
    ],
    availability: 'FIXTURE: Availability status shown only when approved',
    resumeLinked: true,
    isPending: true,
    isFixture: true,
  };
}

export function getDevFixtureProjects(): PortfolioProject[] {
  if (!import.meta.env.DEV) {
    return [];
  }

  const worldFixtures = getDevFixtureWorldProjects();
  const sampleDiagram = makeSvgDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420"><rect width="800" height="420" fill="#1A1613"/><rect x="40" y="60" width="200" height="90" fill="#2A2622" stroke="#C9A24B" stroke-width="2"/><text x="140" y="110" text-anchor="middle" fill="#EDE6D6" font-family="Georgia, serif" font-size="16">Ingest Layer</text><line x1="240" y1="105" x2="300" y2="105" stroke="#C9A24B" stroke-width="2"/><rect x="300" y="60" width="200" height="90" fill="#2A2622" stroke="#C9A24B" stroke-width="2"/><text x="400" y="110" text-anchor="middle" fill="#EDE6D6" font-family="Georgia, serif" font-size="16">Core Engine</text><line x1="500" y1="105" x2="560" y2="105" stroke="#C9A24B" stroke-width="2"/><rect x="560" y="60" width="200" height="90" fill="#2A2622" stroke="#2F6F66" stroke-width="2"/><text x="660" y="110" text-anchor="middle" fill="#EDE6D6" font-family="Georgia, serif" font-size="16">Client Telemetry</text><text x="400" y="340" text-anchor="middle" fill="#8F877B" font-family="Georgia, serif" font-size="15">FIXTURE ARCHITECTURE DIAGRAM (DEV ONLY)</text></svg>',
  );

  return worldFixtures.map((entry, idx) => {
    const isShowcase = idx < 3;
    return {
      slug: entry.slug,
      title: entry.title,
      summary: entry.summary,
      depth: isShowcase ? 'showcase' : 'compact',
      featured: idx < 3,
      rank: entry.rank,
      role: 'FIXTURE Role',
      timeframe: 'Dev Cycle 2026',
      projectStatus: 'Development Fixture',
      stack: entry.stack.map((tech, tIdx) => ({
        name: tech,
        group: tIdx === 0 ? 'Core' : tIdx === 1 ? 'Runtime' : 'Tooling',
      })),
      links: {
        repoNote:
          'FIXTURE: Public repository URL supplied per real project during Phase 5 intake.',
      },
      contributions: [
        'FIXTURE contribution bullet illustrating ownership scope without fabricated metrics.',
        'FIXTURE integration between 3D world landmark placement and accessible DOM fallback.',
      ],
      results: isShowcase
        ? [
            {
              metric: 'Fixture Latency Budget',
              value: '< 16ms',
              context:
                'Development fixture target verified cleanly against 60 FPS frame budget.',
            },
          ]
        : [],
      architecture: isShowcase ? { diagram: sampleDiagram } : undefined,
      media: isShowcase
        ? [
            {
              src: sampleDiagram,
              alt: `Development fixture diagram for ${entry.title}`,
              caption:
                'FIXTURE: Replace with verified architecture diagram or real screenshots.',
            },
          ]
        : [],
      resources: [],
      sections: {
        problem:
          'FIXTURE: Sample problem framing used solely to test layout hierarchy and heading anchors during development.',
        motivation: isShowcase
          ? 'FIXTURE: Sample motivation context demonstrating optional Showcase section visibility.'
          : undefined,
        architecture: isShowcase
          ? 'FIXTURE: Modular multi-stage pipeline.\n\n```ts\nexport function routeToLandmark(slug: string): string {\n  return `/projects/${slug}`;\n}\n```\n\n- Validates content before bundle generation\n- Separates presentation layers between Classic and World views'
          : undefined,
        methodology: isShowcase
          ? 'FIXTURE: Sample methodology outlining deterministic builds and regression gates.'
          : undefined,
        implementation:
          'FIXTURE: Verified strict separation so zero fixture bytes ever enter `vite build` output.',
      },
      world: {
        region: entry.region,
        archetype: entry.archetype,
        accent: entry.accent,
      },
      position: entry.position,
      isFixture: true,
    };
  });
}

export function getDevFixtureWriting(): PortfolioWriting[] {
  if (!import.meta.env.DEV) {
    return [];
  }

  return [
    {
      slug: 'fixture-scroll',
      title: 'FIXTURE: Sample Scroll — Deterministic 3D Portfolio Architecture',
      category: 'Engineering',
      publishedAt: '2026-12-20',
      summary:
        'Development-only fixture article for testing Scripts & Scrolls rendering, TOC generation, and MiniSearch indexing.',
      tags: ['Architecture', 'TypeScript', 'WebGL'],
      readingMinutes: 4,
      body: [
        'Development-only fixture article exercising long-form parchment typography, syntax highlighting, and table-of-contents extraction.',
        '## Content Gates Before Pixels',
        'Every portfolio route draws from a build-time validated manifest (`manifest.json`) so runtime layouts never encounter broken links or unapproved copy.',
        '## Camera Splines and State Isolation',
        'By keeping per-frame camera interpolation inside mutable refs (`WorldFrameSessionState`), React components avoid 60 FPS re-render churn.',
        '```ts\nexport const clampFov = (value: number, min: number, max: number) =>\n  Math.min(max, Math.max(min, value));\n```',
        '## Graceful Degradation on Mobile',
        'Compact viewports and WebGL-disabled environments automatically receive Classic View without sacrificing any route or searchable article.',
      ].join('\n\n'),
      isFixture: true,
    },
    {
      slug: 'fixture-rendering-budgets',
      title: 'FIXTURE: Staying Under 120 kB in Initial App Shell JS',
      category: 'Systems',
      publishedAt: '2026-12-18',
      summary:
        'Development-only fixture note covering manual chunk boundaries for Three.js, Markdown rendering, and search.',
      tags: ['Vite', 'Performance', 'Bundling'],
      readingMinutes: 3,
      body: [
        'Development-only fixture article explaining why lazy chunk boundaries matter on entry.',
        '## Splitting Heavy Renderers',
        'Keeping `three`, `react-markdown`, and `minisearch` behind dynamic route and modal imports guarantees immediate first paint.',
        '## Deterministic Procedural Geometry',
        'Generating terrain and landmark meshes in code eliminates large external binary downloads while keeping visual character sharp.',
        '## Continuous Budget Enforcement',
        'Running `size-limit` on every CI build catches accidental bundle growth before it reaches production.',
      ].join('\n\n'),
      isFixture: true,
    },
  ];
}

export function getDevFixtureDesigns(): PortfolioDesign[] {
  if (!import.meta.env.DEV) {
    return [];
  }

  const portraitSvg = makeSvgDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900"><rect width="600" height="900" fill="#1A1613"/><rect x="30" y="30" width="540" height="840" fill="none" stroke="#8C5A2B" stroke-width="4"/><polygon points="300,130 470,450 300,770 130,450" fill="#2A2622" stroke="#C9A24B" stroke-width="6"/><text x="300" y="458" text-anchor="middle" fill="#EDE6D6" font-family="Georgia, serif" font-size="24">FIXTURE PORTRAIT</text></svg>',
  );
  const landscapeSvg = makeSvgDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720"><rect width="1200" height="720" fill="#141820"/><rect x="40" y="40" width="1120" height="640" fill="none" stroke="#2F6F66" stroke-width="4"/><circle cx="600" cy="360" r="190" fill="none" stroke="#C9A24B" stroke-width="5"/><text x="600" y="370" text-anchor="middle" fill="#EDE6D6" font-family="Georgia, serif" font-size="28">FIXTURE LANDSCAPE TAPESTRY</text></svg>',
  );
  const squareUiSvg = makeSvgDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><rect width="800" height="800" fill="#1C1513"/><rect x="70" y="70" width="660" height="660" fill="#241D18" stroke="#C9A24B" stroke-width="4"/><text x="400" y="410" text-anchor="middle" fill="#E8B04A" font-family="Georgia, serif" font-size="26">FIXTURE UI STUDY</text></svg>',
  );

  return [
    {
      slug: 'fixture-banner-portrait',
      title: 'FIXTURE: Heraldic Diamond Standard',
      description:
        'Development fixture portrait banner testing 2:3 framing, Banner Hall cloth mounting, and lightbox zoom controls.',
      image: portraitSvg,
      alt: 'Development fixture heraldic diamond standard preview',
      category: 'Posters',
      context:
        'Development fixture demonstrating portrait aspect preservation.',
      createdAt: '2026-12-20',
      imageMeta: { width: 600, height: 900 },
      isFixture: true,
    },
    {
      slug: 'fixture-banner-landscape',
      title: 'FIXTURE: Coastline Astrolabe Chart',
      description:
        'Development fixture wide tapestry testing 5:3 landscape proportions and category filtering.',
      image: landscapeSvg,
      alt: 'Development fixture wide astrolabe chart illustration',
      category: 'Infographics',
      context: 'Development fixture demonstrating landscape tapestry framing.',
      createdAt: '2026-12-16',
      imageMeta: { width: 1200, height: 720 },
      isFixture: true,
    },
    {
      slug: 'fixture-banner-ui',
      title: 'FIXTURE: Wayfinder Interface Study',
      description:
        'Development fixture square UI composition card validating metadata sidebar and keyboard navigation.',
      image: squareUiSvg,
      alt: 'Development fixture square interface composition diagram',
      category: 'UI Mockups',
      context: 'Development fixture demonstrating square lightbox framing.',
      createdAt: '2026-12-10',
      imageMeta: { width: 800, height: 800 },
      isFixture: true,
    },
  ];
}

export function getDevFixtureAbout(): PortfolioAbout {
  if (!import.meta.env.DEV) {
    return {};
  }

  return {
    story: {
      isFixture: true,
      body: [
        'Development fixture biography standing in until Swapnil provides and approves the real narrative for `content/about/story.md`.',
        '## Focus Areas (Fixture)',
        '- Building reliable interactive systems that respect accessibility and strict engineering constraints.',
        '- Pairing visual ambition with fast, readable baselines for recruiters and collaborators.',
      ].join('\n\n'),
    },
    education: {
      isFixture: true,
      items: [
        {
          institution: 'FIXTURE: Sample University',
          degree: 'B.Tech / B.S. (Fixture)',
          programme: 'Computer Science & Engineering (Fixture)',
          start: '2022',
          end: '2026',
          coursework: ['Systems Programming', 'Machine Learning', 'Databases'],
        },
      ],
    },
    skills: {
      isFixture: true,
      coreStrengths: ['TypeScript', 'Python', 'React', 'Rust', 'PostgreSQL'],
      categories: [
        {
          name: 'Languages & Runtimes',
          skills: ['TypeScript', 'Python', 'Rust', 'Go', 'C++'],
        },
        {
          name: 'AI / Data',
          skills: ['PyTorch', 'Transformers', 'DuckDB', 'Polars', 'Ray'],
        },
        {
          name: 'Web & Systems',
          skills: ['React', 'Vite', 'WebGL', 'PostgreSQL', 'Docker'],
        },
      ],
    },
    experience: {
      isFixture: true,
      items: [
        {
          type: 'internship',
          title: 'FIXTURE: Software Engineering Intern',
          organisation: 'Development Fixture Organization',
          start: '2025-05',
          end: '2025-08',
          bullets: [
            'Development-only fixture experience bullet illustrating timeline rendering.',
          ],
        },
        {
          type: 'position',
          title: 'FIXTURE: Technical Maintainer',
          organisation: 'Development Fixture Lab',
          start: '2024-08',
          end: 'Present',
          bullets: [
            'Development-only fixture bullet demonstrating reverse-chronological order.',
          ],
        },
      ],
    },
    resume: {
      isFixture: true,
      file: '/favicon.svg',
      updatedAt: '2026-12-20',
      contactDetailsConfirmed: false,
    },
  };
}
