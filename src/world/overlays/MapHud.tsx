import { lazy, Suspense, useMemo, useState } from 'react';
import { getPortfolioData } from '@/content/portfolioData';
import { type WorldProjectEntry } from '@/content/devWorldFixtures';
import { ProjectQuickCard } from '@/features/projects/ProjectQuickCard';
import { Button, Chip, Divider, Drawer } from '@/ui';
import styles from './MapHud.module.css';

const LazyProjectDossierDialog = lazy(
  () => import('@/features/projects/ProjectDossierDialog'),
);

export interface RegionMeta {
  readonly id: string;
  readonly name: string;
  readonly theme: string;
}

export interface MapHudProps {
  readonly regions: readonly RegionMeta[];
  readonly projects: readonly WorldProjectEntry[];
  readonly activeRegion: string | null;
  readonly selectedProject: WorldProjectEntry | null;
  readonly focusedSlug: string | null;
  readonly onSelectRegion: (regionId: string | null) => void;
  readonly onSelectProject: (project: WorldProjectEntry) => void;
  readonly onBackToMap: () => void;
  readonly onResetView: () => void;
}

/**
 * Keyboard-first Map of Ariaros HUD & Project Index (Sections 10.5 & 10.6).
 * Includes the P0 collapsible Project Index and landmark Dossier Drawer preview.
 */
export function MapHud({
  regions,
  projects,
  activeRegion,
  selectedProject,
  focusedSlug,
  onSelectRegion,
  onSelectProject,
  onBackToMap,
  onResetView,
}: MapHudProps) {
  const [indexOpen, setIndexOpen] = useState(true);
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const portfolio = useMemo(() => getPortfolioData(), []);
  const regionNameMap = useMemo(
    () => new Map(regions.map((r) => [r.id, r.name])),
    [regions],
  );

  const visibleProjects = useMemo(
    () =>
      activeRegion
        ? projects.filter((p) => p.region === activeRegion)
        : projects,
    [activeRegion, projects],
  );

  const activeIndex = selectedProject
    ? visibleProjects.findIndex((p) => p.slug === selectedProject.slug)
    : -1;

  const fullSelectedProject = useMemo(() => {
    if (!selectedProject) {
      return null;
    }
    const found = portfolio.projects.find(
      (p) => p.slug === selectedProject.slug,
    );
    if (found) {
      return found;
    }
    return {
      slug: selectedProject.slug,
      title: selectedProject.title,
      summary: selectedProject.summary,
      depth: 'compact' as const,
      featured: false,
      rank: selectedProject.rank,
      stack: selectedProject.stack.map((name) => ({ name, group: 'Stack' })),
      links: {},
      contributions: [],
      results: [],
      media: [],
      resources: [],
      sections: {},
      world: {
        region: selectedProject.region,
        archetype: selectedProject.archetype,
        accent: selectedProject.accent,
      },
      position: selectedProject.position,
      isFixture: selectedProject.isFixture,
    };
  }, [portfolio.projects, selectedProject]);

  const prevWorldProject =
    visibleProjects.length > 1 && activeIndex >= 0
      ? visibleProjects[
          (activeIndex - 1 + visibleProjects.length) % visibleProjects.length
        ]
      : undefined;
  const nextWorldProject =
    visibleProjects.length > 1 && activeIndex >= 0
      ? visibleProjects[(activeIndex + 1) % visibleProjects.length]
      : undefined;

  const dossierIsOpen =
    selectedProject !== null && expandedSlug === selectedProject.slug;

  const handlePrev = () => {
    if (visibleProjects.length === 0 || activeIndex < 0) {
      return;
    }
    const prev =
      visibleProjects[
        (activeIndex - 1 + visibleProjects.length) % visibleProjects.length
      ];
    if (prev) {
      onSelectProject(prev);
    }
  };

  const handleNext = () => {
    if (visibleProjects.length === 0 || activeIndex < 0) {
      return;
    }
    const next = visibleProjects[(activeIndex + 1) % visibleProjects.length];
    if (next) {
      onSelectProject(next);
    }
  };

  return (
    <>
      <div className={styles.topBar}>
        <div
          className={styles.chips}
          role="group"
          aria-label="Filter projects by region"
        >
          <Chip
            active={activeRegion === null}
            onClick={() => onSelectRegion(null)}
          >
            All Regions
          </Chip>
          {regions.map((reg) => (
            <Chip
              key={reg.id}
              active={activeRegion === reg.id}
              onClick={() =>
                onSelectRegion(activeRegion === reg.id ? null : reg.id)
              }
            >
              {reg.name}
            </Chip>
          ))}
        </div>

        <div className={styles.controls}>
          <Button
            variant="secondary"
            iconLeft="map"
            onClick={() => setIndexOpen((v) => !v)}
          >
            {indexOpen ? 'Hide Project Index' : 'Project Index'}
          </Button>
          <Button variant="secondary" iconLeft="compass" onClick={onResetView}>
            Reset view
          </Button>
        </div>
      </div>

      {indexOpen && (
        <aside className={styles.indexPanel} aria-label="Project Index">
          <div className={styles.indexHeader}>
            <h2 className={styles.indexTitle}>Project Index</h2>
            <Chip>{visibleProjects.length}</Chip>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 'var(--text-small)',
              color: 'var(--c-text-muted)',
            }}
          >
            The Map of Ariaros — Technical Projects. Select any landmark to fly
            directly there.
          </p>
          <Divider />
          <ul className={styles.list}>
            {visibleProjects.map((project) => {
              const active =
                project.slug === selectedProject?.slug ||
                project.slug === focusedSlug;
              return (
                <li key={project.slug}>
                  <button
                    type="button"
                    className={`${styles.cardBtn} ${active ? styles.cardBtnActive : ''}`}
                    onClick={() => onSelectProject(project)}
                  >
                    <span className={styles.cardTitle}>{project.title}</span>
                    <span className={styles.cardSummary}>
                      {project.summary}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
      )}

      <Drawer
        isOpen={selectedProject !== null}
        onClose={() => {
          setExpandedSlug(null);
          onBackToMap();
        }}
        title={selectedProject?.title ?? ''}
        subtitle={
          selectedProject
            ? `${selectedProject.archetype} · ${
                regionNameMap.get(selectedProject.region) ??
                selectedProject.region
              }`
            : undefined
        }
      >
        {fullSelectedProject && (
          <ProjectQuickCard
            project={fullSelectedProject}
            regionName={regionNameMap.get(fullSelectedProject.world.region)}
            onOpenDossier={() => setExpandedSlug(fullSelectedProject.slug)}
            onPrev={handlePrev}
            onNext={handleNext}
            onBackToMap={() => {
              setExpandedSlug(null);
              onBackToMap();
            }}
          />
        )}
      </Drawer>

      {dossierIsOpen && (
        <Suspense fallback={null}>
          <LazyProjectDossierDialog
            isOpen={dossierIsOpen}
            project={fullSelectedProject}
            regionName={
              fullSelectedProject
                ? regionNameMap.get(fullSelectedProject.world.region)
                : undefined
            }
            prevProject={
              prevWorldProject
                ? { slug: prevWorldProject.slug, title: prevWorldProject.title }
                : undefined
            }
            nextProject={
              nextWorldProject
                ? { slug: nextWorldProject.slug, title: nextWorldProject.title }
                : undefined
            }
            onSelectProject={(targetSlug) => {
              const found = projects.find((p) => p.slug === targetSlug);
              if (found) {
                setExpandedSlug(found.slug);
                onSelectProject(found);
              }
            }}
            onClose={() => setExpandedSlug(null)}
          />
        </Suspense>
      )}
    </>
  );
}
