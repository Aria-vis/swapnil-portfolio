import { useEffect, useId, useRef } from 'react';
import type { PortfolioWriting } from '@/content/portfolioTypes';
import { Button, useFocusTrap } from '@/ui';
import { ReadingView } from './ReadingView';
import styles from '@/features/projects/ProjectDossierDialog.module.css';

export interface WritingReadingDialogProps {
  readonly isOpen: boolean;
  readonly article: PortfolioWriting | null;
  readonly onClose: () => void;
}

export function WritingReadingDialog({
  isOpen,
  article,
  onClose,
}: WritingReadingDialogProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(containerRef, isOpen, onClose);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [article?.slug, isOpen]);

  if (!isOpen || !article) {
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
            Scripts &amp; Scrolls — {article.title}
          </span>
          <Button
            variant="ghost"
            iconLeft="close"
            onClick={onClose}
            aria-label="Close reading view"
          >
            Close
          </Button>
        </div>

        <div ref={scrollRef} className={styles.scrollBody}>
          <ReadingView
            article={article}
            scrollContainerRef={scrollRef}
            onReturn={onClose}
            insideDialog
          />
        </div>
      </div>
    </div>
  );
}

export default WritingReadingDialog;
