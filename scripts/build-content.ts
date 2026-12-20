import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateContent } from './lib/validateContent';

const rootDir = process.cwd();
const outcome = validateContent({
  rootDir,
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
  console.error('Internal error: development fixtures leaked into production.');
  process.exit(1);
}

const generatedDir = join(rootDir, 'src', 'content', 'generated');
const publicDir = join(rootDir, 'public');
mkdirSync(generatedDir, { recursive: true });
mkdirSync(publicDir, { recursive: true });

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

const manifest = {
  site: bundle.site,
  regions: bundle.regions,
  slots: bundle.slots,
  placement: bundle.placement,
  projects: bundle.projects.map((p) => ({
    slug: p.slug,
    ...p.frontmatter,
    sections: p.sections,
  })),
  writing: bundle.writing.map((w) => ({
    slug: w.slug,
    ...w.frontmatter,
    body: w.body,
  })),
  designs: bundle.designs.map((d) => ({
    slug: d.slug,
    ...d.data,
  })),
  about: bundle.about,
  routes,
};

const searchIndex = [
  ...bundle.projects.map((p) => ({
    kind: 'project' as const,
    slug: p.slug,
    route: `/projects/${p.slug}`,
    title: p.frontmatter.title,
    summary: p.frontmatter.summary,
    tags: p.frontmatter.stack.map((s) => s.name),
  })),
  ...bundle.writing.map((w) => ({
    kind: 'writing' as const,
    slug: w.slug,
    route: `/writing/${w.slug}`,
    title: w.frontmatter.title,
    summary: w.frontmatter.summary,
    tags: w.frontmatter.tags ?? [w.frontmatter.category],
  })),
  ...bundle.designs.map((d) => ({
    kind: 'design' as const,
    slug: d.slug,
    route: `/designs/${d.slug}`,
    title: d.data.title,
    summary: d.data.description,
    tags: [d.data.category],
  })),
];

writeFileSync(
  join(generatedDir, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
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
