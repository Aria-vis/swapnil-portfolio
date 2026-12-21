import { useMemo } from 'react';
import { useParams } from 'react-router';
import { getPortfolioData } from '@/content/portfolioData';
import { ButtonLink, Panel } from '@/ui';
import { ProjectDossierView } from './ProjectDossierView';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const data = getPortfolioData();

  const regionNames = useMemo(
    () => new Map(data.regions.map((r) => [r.id, r.name])),
    [data.regions],
  );

  const index = data.projects.findIndex((p) => p.slug === slug);
  const project = index >= 0 ? data.projects[index] : undefined;

  if (!project) {
    return (
      <Panel surface="basalt">
        <h1>Dossier Not Found</h1>
        <p style={{ color: 'var(--c-text-muted)' }}>
          The requested landmark dossier could not be found on The Map of
          Ariaros.
        </p>
        <ButtonLink to="/projects" variant="primary" iconLeft="arrow-left">
          Return to Map of Ariaros
        </ButtonLink>
      </Panel>
    );
  }

  const prev =
    data.projects.length > 1
      ? data.projects[(index - 1 + data.projects.length) % data.projects.length]
      : undefined;
  const next =
    data.projects.length > 1
      ? data.projects[(index + 1) % data.projects.length]
      : undefined;

  return (
    <ProjectDossierView
      project={project}
      regionName={regionNames.get(project.world.region)}
      prevProject={prev ? { slug: prev.slug, title: prev.title } : undefined}
      nextProject={next ? { slug: next.slug, title: next.title } : undefined}
    />
  );
}

export default ProjectDetailPage;
