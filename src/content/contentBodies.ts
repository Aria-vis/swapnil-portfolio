import bodiesJson from '@/content/generated/bodies.json';
import type { PortfolioProject } from '@/content/portfolioTypes';

interface ProjectBodyRecord {
  contributions?: PortfolioProject['contributions'];
  results?: PortfolioProject['results'];
  architecture?: PortfolioProject['architecture'];
  media?: PortfolioProject['media'];
  resources?: PortfolioProject['resources'];
  sections?: PortfolioProject['sections'];
}

interface CompiledBodies {
  projects: Record<string, ProjectBodyRecord>;
  writing: Record<string, string>;
  aboutStory: string;
}

const bodies = bodiesJson as unknown as CompiledBodies;

/**
 * Merges lazy-loaded Markdown sections and media details into a manifest project
 * when rendering full Dossier views (keeps initial `index` chunk under 120 kB gzip).
 */
export function mergeProjectBodies(
  project: PortfolioProject,
): PortfolioProject {
  if (project.isFixture) {
    return project;
  }
  const detail = bodies.projects[project.slug];
  if (!detail) {
    return project;
  }
  return {
    ...project,
    contributions:
      project.contributions.length > 0
        ? project.contributions
        : (detail.contributions ?? []),
    results:
      project.results.length > 0 ? project.results : (detail.results ?? []),
    architecture: project.architecture ?? detail.architecture,
    media: project.media.length > 0 ? project.media : (detail.media ?? []),
    resources:
      project.resources.length > 0
        ? project.resources
        : (detail.resources ?? []),
    sections:
      Object.keys(project.sections).length > 0
        ? project.sections
        : (detail.sections ?? {}),
  };
}

export function resolveWritingBody(slug: string, currentBody: string): string {
  return currentBody || bodies.writing[slug] || '';
}

export function resolveAboutStoryBody(currentBody: string): string {
  return bodies.aboutStory || currentBody;
}
