import { useId, type ReactElement } from 'react';
import styles from './Tooltip.module.css';

export interface TooltipProps {
  readonly label: string;
  readonly detail?: string;
  readonly children: (triggerProps: {
    'aria-describedby': string;
  }) => ReactElement;
}

export function Tooltip({ label, detail, children }: TooltipProps) {
  const id = useId();

  return (
    <span className={styles.wrapper}>
      {children({ 'aria-describedby': id })}
      <span id={id} role="tooltip" className={styles.tooltip}>
        <span className={styles.title}>{label}</span>
        {detail && <span className={styles.subtitle}>{detail}</span>}
      </span>
    </span>
  );
}
