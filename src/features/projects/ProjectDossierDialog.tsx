import { useId, useRef } from 'react';
import type { PortfolioProject } from '@/content/portfolioTypes';
import { Button, useFocusTrap } from '@/ui';
import { ProjectDossierView } from './ProjectDossierView';
import styles from './ProjectDossierDialog.module.css';

export interface ProjectDossierDialogProps {
  readonly isOpen: boolean;
  readonly project: PortfolioProject | null;
  readonly regionName?: string;
  readonly prevProject?: { readonly slug: string; readonly title: string };
  readonly nextProject?: { readonly slug: string; readonly title: string };
  readonly onSelectProject: (slug: string) => void;
  readonly onClose: () => void;
}

export function ProjectDossierDialog({
  isOpen,
  project,
  regionName,
  prevProject,
  nextProject,
  onSelectProject,
  onClose,
}: ProjectDossierDialogProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(containerRef, isOpen, onClose);

  if (!isOpen || !project) {
    return null;
  }

  return (
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={styles.sheet}
      >
        <div className={styles.topbar}>
          <span id={titleId} className={styles.topbarLabel}>
            Full Project Dossier — {project.title}
          </span>
          <Button
            variant="ghost"
            iconLeft="close"
            onClick={onClose}
            aria-label="Close full dossier"
          >
            Close
          </Button>
        </div>

        <div className={styles.scrollBody}>
          <ProjectDossierView
            project={project}
            regionName={regionName}
            prevProject={prevProject}
            nextProject={nextProject}
            onSelectProject={onSelectProject}
            onClose={onClose}
            insideDialog
          />
        </div>
      </div>
    </div>
  );
}

export default ProjectDossierDialog;
