import MiniSearch from 'minisearch';
import generatedIndex from '@/content/generated/search-index.json';
import { getPortfolioData } from '@/content/portfolioData';

export interface SearchDocument {
  readonly id: string;
  readonly kind: 'project' | 'writing' | 'design' | 'about';
  readonly slug: string;
  readonly route: string;
  readonly title: string;
  readonly category: string;
  readonly summary: string;
  readonly tagsText: string;
  readonly tags: readonly string[];
  readonly body: string;
}

interface RawSearchRecord {
  kind: 'project' | 'writing' | 'design' | 'about';
  slug: string;
  route: string;
  title: string;
  category?: string;
  summary: string;
  tags: string[];
  body?: string;
}

export function buildSearchDocuments(): SearchDocument[] {
  const raw = generatedIndex as RawSearchRecord[];
  const portfolio = getPortfolioData();

  // Combine generated production index with DEV fixtures only when running in dev/test
  if (raw.length > 0 && !portfolio.usingFixtures) {
    return raw.map((item) => ({
      id: `${item.kind}:${item.slug}`,
      kind: item.kind,
      slug: item.slug,
      route: item.route,
      title: item.title,
      category: item.category ?? item.kind,
      summary: item.summary,
      tags: item.tags ?? [],
      tagsText: (item.tags ?? []).join(' '),
      body: item.body ?? '',
    }));
  }

  const docs: SearchDocument[] = [
    ...portfolio.projects.map((p) => ({
      id: `project:${p.slug}`,
      kind: 'project' as const,
      slug: p.slug,
      route: `/projects/${p.slug}`,
      title: p.title,
      category: p.world.region,
      summary: p.summary,
      tags: p.stack.map((s) => s.name),
      tagsText: p.stack.map((s) => s.name).join(' '),
      body: [
        p.sections.problem,
        p.sections.architecture,
        p.sections.implementation,
      ]
        .filter(Boolean)
        .join(' '),
    })),
    ...portfolio.writing.map((w) => ({
      id: `writing:${w.slug}`,
      kind: 'writing' as const,
      slug: w.slug,
      route: `/writing/${w.slug}`,
      title: w.title,
      category: w.category,
      summary: w.summary,
      tags: w.tags,
      tagsText: w.tags.join(' '),
      body: w.body,
    })),
    ...portfolio.designs.map((d) => ({
      id: `design:${d.slug}`,
      kind: 'design' as const,
      slug: d.slug,
      route: `/designs/${d.slug}`,
      title: d.title,
      category: d.category,
      summary: d.description,
      tags: [d.category],
      tagsText: d.category,
      body: d.context ?? '',
    })),
  ];

  if (portfolio.about.skills) {
    docs.push({
      id: 'about:skills',
      kind: 'about',
      slug: 'skills',
      route: '/about/skills',
      title: 'Skills & Technical Evidence',
      category: 'Chronicles',
      summary:
        'Technical categories mapped directly to documented project work.',
      tags: portfolio.about.skills.coreStrengths,
      tagsText: portfolio.about.skills.categories
        .flatMap((c) => c.skills)
        .join(' '),
      body: portfolio.about.skills.categories
        .map((c) => `${c.name}: ${c.skills.join(', ')}`)
        .join(' '),
    });
  }

  return docs;
}

export function createPortfolioMiniSearch(
  docs: readonly SearchDocument[],
): MiniSearch<SearchDocument> {
  const index = new MiniSearch<SearchDocument>({
    fields: ['title', 'summary', 'category', 'tagsText', 'body'],
    storeFields: [
      'id',
      'kind',
      'slug',
      'route',
      'title',
      'category',
      'summary',
      'tags',
    ],
    searchOptions: {
      boost: { title: 3, tagsText: 2, summary: 1.5 },
      prefix: true,
      fuzzy: 0.2,
    },
  });
  index.addAll([...docs]);
  return index;
}
