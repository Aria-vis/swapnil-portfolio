import { type ReactNode } from 'react';
import styles from './Chip.module.css';

export interface ChipProps {
  readonly children: ReactNode;
  readonly active?: boolean;
  readonly onParchment?: boolean;
  readonly onClick?: () => void;
  readonly className?: string;
}

export function Chip({
  children,
  active = false,
  onParchment = false,
  onClick,
  className,
}: ChipProps) {
  const cls = [
    styles.chip,
    onClick ? styles.interactive : '',
    active ? styles.active : '',
    onParchment ? styles.onParchment : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  if (onClick) {
    return (
      <button
        type="button"
        className={cls}
        aria-pressed={active}
        onClick={onClick}
      >
        {children}
      </button>
    );
  }

  return <span className={cls}>{children}</span>;
}
