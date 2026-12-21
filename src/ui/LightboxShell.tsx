import { useId, useRef, type ReactNode } from 'react';
import { Button } from './Button';
import { useFocusTrap } from './useFocusTrap';
import styles from './LightboxShell.module.css';

export interface LightboxShellProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly subtitle?: string;
  readonly onPrev?: () => void;
  readonly onNext?: () => void;
  readonly controls?: ReactNode;
  readonly sidebar?: ReactNode;
  readonly children: ReactNode;
}

export function LightboxShell({
  isOpen,
  onClose,
  title,
  subtitle,
  onPrev,
  onNext,
  controls,
  sidebar,
  children,
}: LightboxShellProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(containerRef, isOpen, onClose);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={styles.shell}
    >
      <div className={styles.topbar}>
        <div className={styles.titleGroup}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {subtitle && <p className={styles.category}>{subtitle}</p>}
        </div>

        <div className={styles.actions}>
          {controls}
          {onPrev && (
            <Button
              variant="ghost"
              iconLeft="arrow-left"
              iconOnly
              aria-label="Previous item"
              onClick={onPrev}
            />
          )}
          {onNext && (
            <Button
              variant="ghost"
              iconLeft="arrow-right"
              iconOnly
              aria-label="Next item"
              onClick={onNext}
            />
          )}
          <Button
            variant="ghost"
            iconLeft="close"
            iconOnly
            aria-label="Close lightbox"
            onClick={onClose}
          />
        </div>
      </div>

      <div className={styles.grid}>
        <div className={styles.stage}>{children}</div>
        {sidebar && <aside className={styles.sidebar}>{sidebar}</aside>}
      </div>
    </div>
  );
}
