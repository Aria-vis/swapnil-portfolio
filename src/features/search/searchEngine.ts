import MiniSearch from 'minisearch';
import {
  mergeProjectBodies,
  resolveWritingBody,
} from '@/content/contentBodies';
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

export function buildSearchDocuments(): SearchDocument[] {
  const portfolio = getPortfolioData();

  const docs: SearchDocument[] = [
    ...portfolio.projects.map((p) => {
      const merged = mergeProjectBodies(p);
      return {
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
          merged.sections.problem,
          merged.sections.motivation,
          merged.sections.architecture,
          merged.sections.methodology,
          merged.sections.implementation,
        ]
          .filter(Boolean)
          .join(' '),
      };
    }),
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
      body: resolveWritingBody(w.slug, w.body),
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
      title: 'Skills & Technical Tools',
      category: 'Chronicles',
      summary:
        'Grouped technical capabilities linked to documented project dossiers.',
      tags: portfolio.about.skills.coreStrengths,
      tagsText: portfolio.about.skills.categories
        .flatMap((c) => c.skills)
        .join(' '),
      body: portfolio.about.skills.categories
        .map((c) => `${c.name}: ${c.skills.join(', ')}`)
        .join(' '),
    });
  }

  if (portfolio.about.experience) {
    docs.push({
      id: 'about:experience',
      kind: 'about',
      slug: 'experience',
      route: '/about/experience',
      title: 'Experience & Positions',
      category: 'Chronicles',
      summary: 'Roles, internships, leadership, and milestones.',
      tags: portfolio.about.experience.items.map((i) => i.organisation),
      tagsText: portfolio.about.experience.items
        .map((i) => `${i.title} ${i.organisation}`)
        .join(' '),
      body: portfolio.about.experience.items
        .map((i) => `${i.title} ${i.organisation} ${i.bullets.join(' ')}`)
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
