import { lazy, Suspense, useEffect, useState } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { ErrorBoundary } from '@/app/ErrorBoundary';
import { appRoutes } from '@/app/routes';
import { detectDeviceCapabilities } from '@/core/capabilities';
import {
  hasSeenIntroStorage,
  resolveBootIntroMode,
  resolvePostIntroView,
} from '@/core/introGate';
import { usePrefsStore, useQualityStore, useViewStore } from '@/core/stores';
import { IntroExperience } from '@/features/intro/IntroExperience';

const LazyWolfCursor = lazy(() => import('@/components/cursor/WolfCursor'));

const router = createBrowserRouter(appRoutes);

function initializeSessionSync(): { narrowIntro: boolean } {
  const caps = detectDeviceCapabilities();
  const viewState = useViewStore.getState();
  const qualityState = useQualityStore.getState();
  const prefsState = usePrefsStore.getState();

  viewState.setCapabilities({
    webgl2: caps.webgl2,
    narrowScreen: caps.narrowScreen,
    reducedMotion: caps.reducedMotion,
    saveData: caps.saveData,
  });

  if (qualityState.override === 'auto') {
    qualityState.setTier(caps.recommendedTier);
  }

  const effectiveTier =
    qualityState.override === 'auto'
      ? caps.recommendedTier
      : qualityState.override;

  const effectiveReducedMotion = prefsState.reduceMotion ?? caps.reducedMotion;

  const pathname =
    typeof window !== 'undefined' ? window.location.pathname : '/';

  const introMode = resolveBootIntroMode({
    pathname,
    hasSeenIntro: hasSeenIntroStorage(),
    savedPreference: viewState.savedPreference,
    webgl2: caps.webgl2,
    narrowIntro: caps.narrowIntro,
    effectiveReducedMotion,
    qualityTier: effectiveTier,
  });

  if (introMode === '3d' || introMode === '2d') {
    viewState.setMode('intro');
  } else {
    viewState.setMode(
      resolvePostIntroView({
        webgl2: caps.webgl2,
        narrowScreen: caps.narrowScreen,
        savedPreference: viewState.savedPreference,
        qualityTier: effectiveTier,
      }),
    );
  }

  return { narrowIntro: caps.narrowIntro };
}

export function App() {
  const [bootInfo, setBootInfo] = useState(() => initializeSessionSync());
  const mode = useViewStore((s) => s.mode);

  useEffect(() => {
    const syncCapabilities = () => {
      const caps = detectDeviceCapabilities();
      useViewStore.getState().setCapabilities({
        webgl2: caps.webgl2,
        narrowScreen: caps.narrowScreen,
        reducedMotion: caps.reducedMotion,
        saveData: caps.saveData,
      });
      setBootInfo({ narrowIntro: caps.narrowIntro });
    };

    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    window.addEventListener('resize', syncCapabilities);
    mql?.addEventListener('change', syncCapabilities);

    const unsubscribeRouter = router.subscribe((state) => {
      if (
        state.navigation.state === 'idle' &&
        state.location.pathname !== '/' &&
        useViewStore.getState().mode === 'intro'
      ) {
        const view = useViewStore.getState();
        const quality = useQualityStore.getState();
        view.setMode(
          resolvePostIntroView({
            webgl2: view.capabilities.webgl2,
            narrowScreen: view.capabilities.narrowScreen,
            savedPreference: view.savedPreference,
            qualityTier: quality.tier,
          }),
        );
      }
    });

    return () => {
      window.removeEventListener('resize', syncCapabilities);
      mql?.removeEventListener('change', syncCapabilities);
      unsubscribeRouter();
    };
  }, []);

  const inIntro = mode === 'intro';

  return (
    <ErrorBoundary>
      {inIntro && <IntroExperience narrowIntro={bootInfo.narrowIntro} />}
      <div inert={inIntro ? true : undefined}>
        <RouterProvider router={router} />
      </div>
      <Suspense fallback={null}>
        <LazyWolfCursor />
      </Suspense>
    </ErrorBoundary>
  );
}
