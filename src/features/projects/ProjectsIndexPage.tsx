import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { getPortfolioData } from '@/content/portfolioData';
import { ButtonLink, Chip, Divider, Panel } from '@/ui';
import styles from './ProjectsIndexPage.module.css';

export function ProjectsIndexPage() {
  const data = getPortfolioData();
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedDepth, setSelectedDepth] = useState<
    'all' | 'showcase' | 'compact'
  >('all');

  const regionNames = useMemo(
    () => new Map(data.regions.map((r) => [r.id, r.name])),
    [data.regions],
  );

  const visibleProjects = useMemo(() => {
    return data.projects.filter((project) => {
      if (selectedRegion && project.world.region !== selectedRegion) {
        return false;
      }
      if (selectedDepth !== 'all' && project.depth !== selectedDepth) {
        return false;
      }
      return true;
    });
  }, [data.projects, selectedDepth, selectedRegion]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>The Map of Ariaros</h1>
          <p className={styles.subtitle}>
            Technical Projects — {data.projects.length} project
            {data.projects.length === 1 ? '' : 's'} across Ariaros
          </p>
        </div>
        <ButtonLink to="/about/resume" variant="secondary" iconLeft="resume">
          View Resume
        </ButtonLink>
      </div>

      <Divider />

      <div className={styles.filters}>
        <div
          className={styles.chipGroup}
          role="group"
          aria-label="Filter projects by region"
        >
          <Chip
            active={selectedRegion === null}
            onClick={() => setSelectedRegion(null)}
          >
            All Regions
          </Chip>
          {data.regions.map((region) => (
            <Chip
              key={region.id}
              active={selectedRegion === region.id}
              onClick={() =>
                setSelectedRegion(
                  selectedRegion === region.id ? null : region.id,
                )
              }
            >
              {region.name}
            </Chip>
          ))}
        </div>

        {data.projects.length > 0 && (
          <div
            className={styles.chipGroup}
            role="group"
            aria-label="Filter by dossier depth"
          >
            <Chip
              active={selectedDepth === 'all'}
              onClick={() => setSelectedDepth('all')}
            >
              All Depths
            </Chip>
            <Chip
              active={selectedDepth === 'showcase'}
              onClick={() => setSelectedDepth('showcase')}
            >
              Showcase
            </Chip>
            <Chip
              active={selectedDepth === 'compact'}
              onClick={() => setSelectedDepth('compact')}
            >
              Compact
            </Chip>
          </div>
        )}
      </div>

      {visibleProjects.length === 0 ? (
        <Panel surface="basalt">
          <p style={{ margin: 0, color: 'var(--c-text-muted)' }}>
            {data.projects.length === 0
              ? 'Technical project dossiers are being prepared and verified before publication.'
              : 'No projects match the current region or depth filter.'}
          </p>
        </Panel>
      ) : (
        <div className={styles.grid}>
          {visibleProjects.map((project) => (
            <Panel key={project.slug} surface="basalt" className={styles.card}>
              <div className={styles.cardMeta}>
                <span className={styles.regionLabel}>
                  {regionNames.get(project.world.region) ??
                    project.world.region}
                </span>
                <span className={styles.archetype}>
                  {project.world.archetype}
                </span>
              </div>

              <h2 className={styles.cardTitle}>
                <Link
                  to={`/projects/${project.slug}`}
                  className={styles.titleLink}
                >
                  {project.title}
                </Link>
              </h2>

              {project.summary && (
                <p className={styles.cardSummary}>{project.summary}</p>
              )}

              {(project.role || project.timeframe) && (
                <p className={styles.roleLine}>
                  {[project.role, project.timeframe]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}

              {project.stack.length > 0 && (
                <div className={styles.stackRow}>
                  {project.stack.slice(0, 4).map((tech) => (
                    <Chip key={tech.name}>{tech.name}</Chip>
                  ))}
                </div>
              )}

              <div className={styles.cardActions}>
                <ButtonLink
                  to={`/projects/${project.slug}`}
                  variant="primary"
                  iconRight="arrow-right"
                >
                  Open full dossier
                </ButtonLink>
                {project.links.repo && (
                  <ButtonLink
                    external
                    href={project.links.repo}
                    variant="secondary"
                    iconLeft="github"
                  >
                    GitHub
                  </ButtonLink>
                )}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProjectsIndexPage;
