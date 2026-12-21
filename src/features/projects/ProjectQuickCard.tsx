import type { PortfolioProject } from '@/content/portfolioTypes';
import { Button, ButtonLink, Chip, Divider } from '@/ui';
import styles from './ProjectQuickCard.module.css';

export interface ProjectQuickCardProps {
  readonly project: PortfolioProject;
  readonly regionName?: string;
  readonly onOpenDossier: () => void;
  readonly onPrev: () => void;
  readonly onNext: () => void;
  readonly onBackToMap: () => void;
}

/**
 * Quick-Inspect Card inside the 3D landmark Drawer (Blueprint Section 11.1).
 * 1 title, 1-line summary, up to 2 links (repo + live), role/timeframe, up to 5 stack chips,
 * and a primary "Open full dossier" CTA.
 */
export function ProjectQuickCard({
  project,
  regionName,
  onOpenDossier,
  onPrev,
  onNext,
  onBackToMap,
}: ProjectQuickCardProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.badgeRow}>
        <Chip active>{project.world.archetype}</Chip>
        <Chip>{regionName ?? project.world.region}</Chip>
        {project.projectStatus && <Chip>{project.projectStatus}</Chip>}
      </div>

      {project.summary && <p className={styles.summary}>{project.summary}</p>}

      {(project.role || project.timeframe) && (
        <p className={styles.roleMeta}>
          {[project.role, project.timeframe].filter(Boolean).join(' · ')}
        </p>
      )}

      {project.stack.length > 0 && (
        <div className={styles.stack} aria-label="Core stack">
          {project.stack.slice(0, 5).map((item) => (
            <Chip key={item.name}>{item.name}</Chip>
          ))}
        </div>
      )}

      <div className={styles.linksRow}>
        {project.links.repo && (
          <ButtonLink
            external
            href={project.links.repo}
            variant="secondary"
            iconLeft="github"
          >
            GitHub Repository
          </ButtonLink>
        )}
        {project.links.live && (
          <ButtonLink
            external
            href={project.links.live}
            variant="secondary"
            iconLeft="external-link"
          >
            Live Demo
          </ButtonLink>
        )}
      </div>

      {!project.links.repo && project.links.repoNote && (
        <p className={styles.repoNote}>{project.links.repoNote}</p>
      )}

      <Divider />

      <div className={styles.primaryActions}>
        <Button
          variant="primary"
          iconRight="arrow-right"
          onClick={onOpenDossier}
        >
          Open full dossier
        </Button>
      </div>

      <div className={styles.navActions}>
        <Button variant="ghost" iconLeft="arrow-left" onClick={onPrev}>
          Previous
        </Button>
        <Button variant="ghost" iconRight="arrow-right" onClick={onNext}>
          Next
        </Button>
        <Button variant="tertiary" onClick={onBackToMap}>
          Back to Map
        </Button>
      </div>
    </div>
  );
}
