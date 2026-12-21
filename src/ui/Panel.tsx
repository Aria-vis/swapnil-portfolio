import { type HTMLAttributes, type ReactNode } from 'react';
import styles from './Panel.module.css';

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  readonly surface?: 'basalt' | 'parchment';
  readonly compact?: boolean;
  readonly children: ReactNode;
}

export function Panel({
  surface = 'basalt',
  compact = false,
  className,
  children,
  ...rest
}: PanelProps) {
  const surfaceClass =
    surface === 'parchment' ? 'surface-parchment' : 'surface-basalt';
  const cls = [
    styles.panel,
    compact ? styles.compact : '',
    surfaceClass,
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls} {...rest}>
      {children}
    </div>
  );
}
