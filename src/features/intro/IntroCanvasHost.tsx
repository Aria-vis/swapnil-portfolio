import { useCallback, useEffect, useRef, useState } from 'react';
import { type QualityTier } from '@/core/config';
import { INTRO_TIMING } from '@/three/intro/intro.timeline';
import { IntroScene } from '@/three/intro/IntroScene';
import { type IntroUiCue } from '@/three/intro/IntroSigilRig';
import { Button } from '@/ui';
import styles from './IntroCanvasHost.module.css';

export interface IntroCanvasHostProps {
  readonly tier: QualityTier;
  readonly onFinish: () => void;
  readonly onWebglError: () => void;
}

export function IntroCanvasHost({
  tier,
  onFinish,
  onWebglError,
}: IntroCanvasHostProps) {
  const [canSkip, setCanSkip] = useState(false);
  const [creditOpacity, setCreditOpacity] = useState(0);
  const [surgeOpacity, setSurgeOpacity] = useState(0);
  const [skipping, setSkipping] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const finishedRef = useRef(false);

  const finalize = useCallback(() => {
    if (finishedRef.current) {
      return;
    }
    finishedRef.current = true;
    setFadingOut(true);
    window.setTimeout(() => {
      onFinish();
    }, INTRO_TIMING.handoffDurationSec * 1000);
  }, [onFinish]);

  const triggerSkip = useCallback(() => {
    if (!canSkip || skipping || finishedRef.current) {
      return;
    }
    setSkipping(true);
    finalize();
  }, [canSkip, skipping, finalize]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!canSkip) {
        return;
      }
      if (
        event.key === 'Escape' ||
        event.key === ' ' ||
        event.key === 'Enter'
      ) {
        event.preventDefault();
        triggerSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canSkip, triggerSkip]);

  // Safety timeout fail-safe so weak/backgrounded tabs never trap visitors on the intro
  useEffect(() => {
    const hardStopMs =
      (INTRO_TIMING.totalDurationSec + INTRO_TIMING.maxExtendHoldSec + 2.0) *
      1000;
    const timer = window.setTimeout(finalize, hardStopMs);
    return () => window.clearTimeout(timer);
  }, [finalize]);

  const handleUiCue = useCallback((cue: IntroUiCue) => {
    setCanSkip(cue.canSkip);
    setCreditOpacity(cue.creditOpacity);
    setSurgeOpacity(cue.surgeOpacity);
  }, []);

  return (
    <div
      className={`${styles.overlay} ${fadingOut ? styles.fadingOut : ''}`}
      role="region"
      aria-label="Opening reveal — Game of Ariavis"
    >
      <div className={styles.canvasWrap}>
        <IntroScene
          tier={tier}
          skipping={skipping}
          onUiCue={handleUiCue}
          onComplete={finalize}
          onWebglError={onWebglError}
        />
      </div>

      <div className={styles.vignette} aria-hidden="true" />

      {surgeOpacity > 0 && (
        <div
          className={styles.surgeLayer}
          style={{ opacity: Math.min(0.92, surgeOpacity) }}
          aria-hidden="true"
        />
      )}

      <p
        className={styles.credit}
        style={{ opacity: creditOpacity * 0.8 }}
        aria-hidden={creditOpacity < 0.05}
      >
        Portfolio of Swapnil Arya
      </p>

      {canSkip && (
        <div className={styles.skipBar}>
          <Button variant="tertiary" onClick={triggerSkip}>
            Skip intro
          </Button>
        </div>
      )}
    </div>
  );
}
