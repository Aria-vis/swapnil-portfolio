import { useMemo, useState } from 'react';
import { type WorldProjectEntry } from '@/content/devWorldFixtures';
import { Button, Chip, Divider, Drawer } from '@/ui';
import styles from './MapHud.module.css';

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
        onClose={onBackToMap}
        title={selectedProject?.title ?? ''}
        subtitle={
          selectedProject
            ? `${selectedProject.archetype} · ${selectedProject.region}`
            : undefined
        }
      >
        {selectedProject && (
          <div className={styles.drawerBody}>
            <p style={{ margin: 0 }}>{selectedProject.summary}</p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-2)',
              }}
            >
              {selectedProject.stack.map((tech) => (
                <Chip key={tech}>{tech}</Chip>
              ))}
            </div>
            <Divider />
            <p
              style={{
                margin: 0,
                fontSize: 'var(--text-small)',
                color: 'var(--c-text-muted)',
              }}
            >
              {selectedProject.isFixture
                ? 'Development fixture landmark verifying camera framing and Phase 4 dossier flow. Full project dossiers arrive in Phase 5.'
                : 'Dossier architecture verified; full owner sections populate in Phase 5.'}
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-3)',
              }}
            >
              <Button
                variant="secondary"
                iconLeft="arrow-left"
                onClick={handlePrev}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                iconRight="arrow-right"
                onClick={handleNext}
              >
                Next
              </Button>
              <Button variant="primary" onClick={onBackToMap}>
                Back to Map
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}
