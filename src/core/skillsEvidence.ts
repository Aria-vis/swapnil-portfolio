import type {
  PortfolioAbout,
  PortfolioProject,
} from '@/content/portfolioTypes';

export interface SkillEvidence {
  readonly skill: string;
  readonly projects: readonly {
    readonly slug: string;
    readonly title: string;
  }[];
}

export interface JourneyMilestone {
  readonly id: string;
  readonly dateLabel: string;
  readonly sortKey: string;
  readonly kind: 'education' | 'experience' | 'project';
  readonly title: string;
  readonly organisationOrRole?: string;
  readonly summary?: string;
  readonly link?: string;
}

function normalizeSkillToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+.#]/g, '');
}

/**
 * Matches each skill badge to published (or dev fixture) projects using case-insensitive token matching.
 * Never outputs percentages, numeric ratings, or progress meters (Section 14.3).
 */
export function computeSkillEvidence(
  skills: readonly string[],
  projects: readonly PortfolioProject[],
): Map<string, SkillEvidence> {
  const result = new Map<string, SkillEvidence>();

  for (const skill of skills) {
    const token = normalizeSkillToken(skill);
    const matched = projects
      .filter((project) =>
        project.stack.some((item) => normalizeSkillToken(item.name) === token),
      )
      .map((project) => ({ slug: project.slug, title: project.title }));

    result.set(skill, { skill, projects: matched });
  }

  return result;
}

function extractSortableDate(raw: string): string {
  const trimmed = raw.trim();
  const isoMatch = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(trimmed);
  if (isoMatch) {
    const y = isoMatch[1] ?? '0000';
    const m = isoMatch[2] ?? '01';
    const d = isoMatch[3] ?? '01';
    return `${y}-${m}-${d}`;
  }
  const yearMatch = /(\d{4})/.exec(trimmed);
  return yearMatch?.[1] ? `${yearMatch[1]}-01-01` : '0000-01-01';
}

/**
 * Derives the Journey timeline strictly from verified Education, Experience, and dated Projects.
 * Section 14.4: generated only when >= 3 dated items exist; never invents dates or milestones.
 */
export function buildJourneyMilestones(
  about: PortfolioAbout,
  projects: readonly PortfolioProject[],
): JourneyMilestone[] {
  const items: JourneyMilestone[] = [];

  for (const [idx, edu] of (about.education?.items ?? []).entries()) {
    items.push({
      id: `edu-${idx}`,
      dateLabel: edu.end ? `${edu.start} – ${edu.end}` : edu.start,
      sortKey: extractSortableDate(edu.start),
      kind: 'education',
      title: `${edu.degree} — ${edu.programme}`,
      organisationOrRole: edu.institution,
      summary: edu.grade,
    });
  }

  for (const [idx, exp] of (about.experience?.items ?? []).entries()) {
    if (!/\d{4}/.test(exp.start)) {
      continue;
    }
    items.push({
      id: `exp-${idx}`,
      dateLabel: exp.end ? `${exp.start} – ${exp.end}` : exp.start,
      sortKey: extractSortableDate(exp.start),
      kind: 'experience',
      title: exp.title,
      organisationOrRole: exp.organisation,
      summary: exp.bullets[0],
    });
  }

  for (const project of projects) {
    if (!project.timeframe || !/\d{4}/.test(project.timeframe)) {
      continue;
    }
    items.push({
      id: `proj-${project.slug}`,
      dateLabel: project.timeframe,
      sortKey: extractSortableDate(project.timeframe),
      kind: 'project',
      title: project.title,
      organisationOrRole: project.role,
      summary: project.summary,
      link: `/projects/${project.slug}`,
    });
  }

  if (items.length < 3) {
    return [];
  }

  return items.sort((a, b) => b.sortKey.localeCompare(a.sortKey));
}
