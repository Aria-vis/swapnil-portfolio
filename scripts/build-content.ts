import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { processContentAsset } from './lib/optimizeImages';
import { validateContent } from './lib/validateContent';

async function main(): Promise<void> {
  const rootDir = process.cwd();
  const contentDir = join(rootDir, 'content');
  const generatedDir = join(rootDir, 'src', 'content', 'generated');
  const publicDir = join(rootDir, 'public');

  const outcome = validateContent({
    rootDir,
    contentDir,
    publicDir,
    includeFixtures: false,
    requireLaunch: process.env.ARIAVIS_REQUIRE_LAUNCH === 'true',
  });

  if (!outcome.ok || !outcome.bundle) {
    console.error('Build stopped — content gate violations:');
    for (const err of outcome.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const { bundle } = outcome;

  if (
    bundle.fixtureProjects.length > 0 ||
    bundle.fixtureWriting.length > 0 ||
    bundle.fixtureDesigns.length > 0
  ) {
    console.error(
      'Internal error: development fixtures leaked into production.',
    );
    process.exit(1);
  }

  mkdirSync(generatedDir, { recursive: true });
  mkdirSync(publicDir, { recursive: true });

  const resolvedProjects = await Promise.all(
    bundle.projects.map(async (p) => {
      const projectDir = join(contentDir, 'projects', p.slug);
      const diagram = p.frontmatter.architecture?.diagram
        ? (
            await processContentAsset(p.frontmatter.architecture.diagram, {
              baseDir: projectDir,
              publicDir,
              bucket: 'projects',
              slug: p.slug,
            })
          ).publicSrc
        : undefined;

      const media = await Promise.all(
        (p.frontmatter.media ?? []).map(async (m) => {
          const opt = await processContentAsset(m.src, {
            baseDir: projectDir,
            publicDir,
            bucket: 'projects',
            slug: p.slug,
          });
          return { ...m, src: opt.publicSrc };
        }),
      );

      return {
        manifestProject: {
          slug: p.slug,
          title: p.frontmatter.title,
          summary: p.frontmatter.summary,
          depth: p.frontmatter.depth,
          featured: p.frontmatter.featured,
          rank: p.frontmatter.rank,
          role: p.frontmatter.role,
          timeframe: p.frontmatter.timeframe,
          projectStatus: p.frontmatter.projectStatus,
          stack: p.frontmatter.stack,
          links: p.frontmatter.links,
          world: p.frontmatter.world,
        },
        bodyDetail: {
          slug: p.slug,
          contributions: p.frontmatter.contributions ?? [],
          results: p.frontmatter.results ?? [],
          architecture: p.frontmatter.architecture
            ? { ...p.frontmatter.architecture, diagram }
            : undefined,
          media,
          resources: p.frontmatter.resources ?? [],
          sections: p.sections,
        },
      };
    }),
  );

  const resolvedWriting = await Promise.all(
    bundle.writing.map(async (w) => {
      const cover = w.frontmatter.cover
        ? (
            await processContentAsset(w.frontmatter.cover, {
              baseDir: join(contentDir, 'writing'),
              publicDir,
              bucket: 'writing',
              slug: w.slug,
            })
          ).publicSrc
        : undefined;
      const wordCount = w.body.trim().split(/\s+/).filter(Boolean).length;
      const readingMinutes = Math.max(1, Math.ceil(wordCount / 220));
      return {
        manifestWriting: {
          slug: w.slug,
          ...w.frontmatter,
          cover,
          readingMinutes,
        },
        slug: w.slug,
        body: w.body,
      };
    }),
  );

  const resolvedDesigns = await Promise.all(
    bundle.designs.map(async (d) => {
      const opt = await processContentAsset(d.data.image, {
        baseDir: join(contentDir, 'designs'),
        publicDir,
        bucket: 'designs',
        slug: d.slug,
      });
      return {
        slug: d.slug,
        ...d.data,
        image: opt.publicSrc,
        imageMeta: {
          width: opt.width,
          height: opt.height,
          webpSrcSet: opt.webpSrcSet,
          avifSrcSet: opt.avifSrcSet,
        },
      };
    }),
  );

  let resolvedAbout = bundle.about;
  if (bundle.about.story?.frontmatter.portrait) {
    const portraitOpt = await processContentAsset(
      bundle.about.story.frontmatter.portrait,
      {
        baseDir: join(contentDir, 'about'),
        publicDir,
        bucket: 'about',
        slug: 'portrait',
      },
    );
    resolvedAbout = {
      ...bundle.about,
      story: {
        ...bundle.about.story,
        frontmatter: {
          ...bundle.about.story.frontmatter,
          portrait: portraitOpt.publicSrc,
        },
      },
    };
  }

  const routes = [
    '/',
    '/projects',
    ...bundle.projects.map((p) => `/projects/${p.slug}`),
    '/writing',
    ...bundle.writing.map((w) => `/writing/${w.slug}`),
    '/designs',
    ...bundle.designs.map((d) => `/designs/${d.slug}`),
    '/about',
    '/contact',
    '/credits',
  ];

  const manifestAbout = {
    ...resolvedAbout,
    story: resolvedAbout.story
      ? {
          frontmatter: resolvedAbout.story.frontmatter,
          body: resolvedAbout.story.body.slice(0, 280),
        }
      : undefined,
  };

  const manifest = {
    site: bundle.site,
    regions: bundle.regions,
    slots: bundle.slots,
    placement: bundle.placement,
    projects: resolvedProjects.map((item) => item.manifestProject),
    writing: resolvedWriting.map((item) => item.manifestWriting),
    designs: resolvedDesigns,
    about: manifestAbout,
    routes,
  };

  const bodies = {
    projects: Object.fromEntries(
      resolvedProjects.map((item) => [item.bodyDetail.slug, item.bodyDetail]),
    ),
    writing: Object.fromEntries(
      resolvedWriting.map((item) => [item.slug, item.body]),
    ),
    aboutStory: resolvedAbout.story?.body ?? '',
  };

  const searchIndex = [
    ...bundle.projects.map((p) => ({
      kind: 'project' as const,
      slug: p.slug,
      route: `/projects/${p.slug}`,
      title: p.frontmatter.title,
      category: p.frontmatter.world.region,
      summary: p.frontmatter.summary,
      tags: p.frontmatter.stack.map((s) => s.name),
      body: [
        p.sections.problem,
        p.sections.motivation,
        p.sections.architecture,
        p.sections.methodology,
        p.sections.implementation,
      ]
        .filter(Boolean)
        .join(' ')
        .slice(0, 4000),
    })),
    ...bundle.writing.map((w) => ({
      kind: 'writing' as const,
      slug: w.slug,
      route: `/writing/${w.slug}`,
      title: w.frontmatter.title,
      category: w.frontmatter.category,
      summary: w.frontmatter.summary,
      tags: w.frontmatter.tags ?? [w.frontmatter.category],
      body: w.body.slice(0, 4000),
    })),
    ...bundle.designs.map((d) => ({
      kind: 'design' as const,
      slug: d.slug,
      route: `/designs/${d.slug}`,
      title: d.data.title,
      category: d.data.category,
      summary: d.data.description,
      tags: [d.data.category],
      body: d.data.context ?? '',
    })),
    ...(bundle.about.skills?.status === 'published' &&
    bundle.about.skills.ownerApproved
      ? [
          {
            kind: 'about' as const,
            slug: 'skills',
            route: '/about/skills',
            title: 'Skills & Technical Tools',
            category: 'Chronicles',
            summary:
              'Grouped technical capabilities linked to documented project dossiers.',
            tags: bundle.about.skills.categories.flatMap((c) => c.skills),
            body: bundle.about.skills.categories
              .map((c) => `${c.name}: ${c.skills.join(', ')}`)
              .join(' '),
          },
        ]
      : []),
    ...(bundle.about.experience?.status === 'published' &&
    bundle.about.experience.ownerApproved
      ? [
          {
            kind: 'about' as const,
            slug: 'experience',
            route: '/about/experience',
            title: 'Experience & Positions',
            category: 'Chronicles',
            summary: 'Roles, internships, leadership, and milestones.',
            tags: bundle.about.experience.items.map((i) => i.organisation),
            body: bundle.about.experience.items
              .map((i) => `${i.title} ${i.organisation} ${i.bullets.join(' ')}`)
              .join(' ')
              .slice(0, 4000),
          },
        ]
      : []),
  ];

  writeFileSync(
    join(generatedDir, 'manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8',
  );

  writeFileSync(
    join(generatedDir, 'bodies.json'),
    `${JSON.stringify(bodies, null, 2)}\n`,
    'utf8',
  );

  writeFileSync(
    join(generatedDir, 'search-index.json'),
    `${JSON.stringify(searchIndex, null, 2)}\n`,
    'utf8',
  );

  const baseUrl = bundle.site.siteUrl?.replace(/\/+$/, '') ?? '';
  const sitemapUrls = routes
    .map((route) => {
      const loc = baseUrl ? `${baseUrl}${route}` : route;
      return `  <url><loc>${loc}</loc></url>`;
    })
    .join('\n');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`;
  writeFileSync(join(publicDir, 'sitemap.xml'), sitemap, 'utf8');

  const robots = baseUrl
    ? `User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`
    : `User-agent: *\nAllow: /\n`;
  writeFileSync(join(publicDir, 'robots.txt'), robots, 'utf8');

  console.log(
    `Compiled content manifest (${routes.length} route(s), ${searchIndex.length} searchable item(s)).`,
  );
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
