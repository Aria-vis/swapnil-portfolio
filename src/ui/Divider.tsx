import styles from './Divider.module.css';

export interface DividerProps {
  readonly onParchment?: boolean;
  readonly className?: string;
}

export function Divider({ onParchment = false, className }: DividerProps) {
  return (
    <div
      role="separator"
      className={[
        styles.divider,
        onParchment ? styles.onParchment : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className={styles.line} aria-hidden="true" />
      <span className={styles.diamond} aria-hidden="true" />
      <span className={styles.line} aria-hidden="true" />
    </div>
  );
}
