import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { markIntroSeenStorage, resolvePostIntroView } from '@/core/introGate';
import { usePrefsStore, useQualityStore, useViewStore } from '@/core/stores';
import { Intro2DFallback } from './Intro2DFallback';

const LazyIntroCanvasHost = lazy(async () => {
  const mod = await import('./IntroCanvasHost');
  return { default: mod.IntroCanvasHost };
});

interface IntroErrorBoundaryProps {
  readonly onError: () => void;
  readonly children: ReactNode;
}

interface IntroErrorBoundaryState {
  hasError: boolean;
}

class IntroErrorBoundary extends Component<
  IntroErrorBoundaryProps,
  IntroErrorBoundaryState
> {
  state: IntroErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): IntroErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export interface IntroExperienceProps {
  readonly narrowIntro: boolean;
}

/**
 * Coordinates 3D R3F intro vs 2D reduced-motion/no-WebGL fallback cleanly
 * without pulling Three.js into the main Classic bundle.
 */
export function IntroExperience({ narrowIntro }: IntroExperienceProps) {
  const [webglFailed, setWebglFailed] = useState(false);

  const capabilities = useViewStore((s) => s.capabilities);
  const savedPreference = useViewStore((s) => s.savedPreference);
  const setMode = useViewStore((s) => s.setMode);
  const qualityTier = useQualityStore((s) => s.tier);
  const reduceMotionPref = usePrefsStore((s) => s.reduceMotion);

  const effectiveReducedMotion = reduceMotionPref ?? capabilities.reducedMotion;

  const canPlay3d =
    !webglFailed &&
    capabilities.webgl2 &&
    !narrowIntro &&
    !effectiveReducedMotion &&
    qualityTier > 0;

  const handleFinish = useCallback(() => {
    markIntroSeenStorage();
    const targetView = resolvePostIntroView({
      webgl2: capabilities.webgl2 && !webglFailed,
      narrowScreen: capabilities.narrowScreen,
      savedPreference,
      qualityTier,
    });
    setMode(targetView);
  }, [
    capabilities.webgl2,
    capabilities.narrowScreen,
    webglFailed,
    savedPreference,
    qualityTier,
    setMode,
  ]);

  if (!canPlay3d) {
    return <Intro2DFallback onFinish={handleFinish} />;
  }

  return (
    <IntroErrorBoundary onError={() => setWebglFailed(true)}>
      <Suspense
        fallback={
          <div
            role="status"
            aria-label="Preparing opening reveal"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              backgroundColor: 'var(--c-obsidian)',
            }}
          />
        }
      >
        <LazyIntroCanvasHost
          tier={qualityTier}
          onFinish={handleFinish}
          onWebglError={() => setWebglFailed(true)}
        />
      </Suspense>
    </IntroErrorBoundary>
  );
}
