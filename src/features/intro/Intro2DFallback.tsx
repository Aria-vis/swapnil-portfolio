import { useEffect, useState } from 'react';
import { INTRO_TIMING } from '@/three/intro/intro.timeline';
import { Button, Sigil } from '@/ui';
import styles from './Intro2DFallback.module.css';

export interface Intro2DFallbackProps {
  readonly onFinish: () => void;
}

/**
 * Tier 0 / Reduced-Motion / Narrow-Screen / WebGL-Fallback Reveal (Section 6.7).
 * Uses static glow + smooth opacity reveal with zero particles, parallax, or flash.
 */
export function Intro2DFallback({ onFinish }: Intro2DFallbackProps) {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeDelayMs = (INTRO_TIMING.reducedMotionDurationSec - 0.3) * 1000;
    const doneDelayMs = INTRO_TIMING.reducedMotionDurationSec * 1000;

    const fadeTimer = window.setTimeout(() => setFadingOut(true), fadeDelayMs);
    const doneTimer = window.setTimeout(() => onFinish(), doneDelayMs);

    const handleKey = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' ||
        event.key === ' ' ||
        event.key === 'Enter'
      ) {
        event.preventDefault();
        setFadingOut(true);
        window.setTimeout(onFinish, 180);
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onFinish]);

  return (
    <div
      className={`${styles.overlay} ${fadingOut ? styles.fadingOut : ''}`}
      role="region"
      aria-label="Opening reveal — Game of Ariavis"
    >
      <div className={styles.center}>
        <div className={styles.sigilWrap}>
          <Sigil
            variant="full"
            showRibbon
            showTitle
            className={styles.sigilSvg}
            title="Game of Ariavis — Sigil of Ariavis"
          />
        </div>
        <p className={styles.credit}>Portfolio of Swapnil Arya</p>
      </div>

      <div className={styles.skipWrap}>
        <Button
          variant="tertiary"
          onClick={() => {
            setFadingOut(true);
            window.setTimeout(onFinish, 180);
          }}
        >
          Skip intro
        </Button>
      </div>
    </div>
  );
}
