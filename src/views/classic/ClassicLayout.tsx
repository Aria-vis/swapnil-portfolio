import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import manifest from '@/content/generated/manifest.json';
import { mapPathnameToWorld } from '@/core/routeToWorld';
import { useOverlayStore, useViewStore, useWorldStore } from '@/core/stores';
import { HelpDialog, SettingsDialog, Wayfinder } from '@/ui';
import {
  mapRouteToInteriorKind,
  prefetchInteriorChunk,
} from '@/world/engine/interiorPrefetch';
import styles from './ClassicLayout.module.css';

const LazyWorldCanvasHost = lazy(async () => {
  const mod = await import('@/views/world/WorldCanvasHost');
  return { default: mod.WorldCanvasHost };
});

const LazyCouncilSearchDialog = lazy(
  () => import('@/features/search/CouncilSearchDialog'),
);

export function ClassicLayout() {
  const { pathname } = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const viewMode = useViewStore((s) => s.mode);
  const setLocation = useWorldStore((s) => s.setLocation);
  const setSelectedLandmark = useWorldStore((s) => s.setSelectedLandmark);
  const openPrimary = useOverlayStore((s) => s.openPrimary);
  const closePrimary = useOverlayStore((s) => s.closePrimary);
  const utilityOverlay = useOverlayStore((s) => s.utility);
  const openUtility = useOverlayStore((s) => s.openUtility);
  const closeUtility = useOverlayStore((s) => s.closeUtility);

  const mapped = mapPathnameToWorld(pathname);

  useEffect(() => {
    if (mapped.location) {
      setLocation(mapped.location);
    }
    if (mapped.overlay?.type === 'dossier') {
      setSelectedLandmark(mapped.overlay.slug);
    } else {
      setSelectedLandmark(null);
    }
    if (mapped.overlay) {
      openPrimary(mapped.overlay);
    } else {
      closePrimary();
    }
    document.title = `Swapnil Arya — ${mapped.title}`;
  }, [
    mapped.location,
    mapped.overlay,
    mapped.title,
    setLocation,
    setSelectedLandmark,
    openPrimary,
    closePrimary,
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (utilityOverlay === 'search') {
          closeUtility();
        } else {
          openUtility('search');
        }
        return;
      }
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (event.key === '?' && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        setHelpOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeUtility, openUtility, utilityOverlay]);

  const handleHoverRoute = useCallback(
    (route: string) => {
      if (viewMode !== 'world') {
        return;
      }
      const kind = mapRouteToInteriorKind(route);
      if (kind) {
        prefetchInteriorChunk(kind);
      }
    },
    [viewMode],
  );

  const links = manifest.site.links as { github?: string };
  const isUtilityRoute = pathname === '/credits' || pathname === '/style-guide';
  const isNotFound = mapped.plainLabel === 'Not Found';
  const showWorldStage = viewMode === 'world' && !isUtilityRoute && !isNotFound;

  return (
    <div className={styles.layout}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div role="status" aria-live="polite" className="sr-only">
        Now at: {mapped.plainLabel} — {mapped.title}.
      </div>

      <Wayfinder
        githubUrl={links.github}
        onHoverRoute={handleHoverRoute}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
        onOpenSearch={() => openUtility('search')}
      />

      <main id="main-content" tabIndex={-1} className={styles.main}>
        {showWorldStage ? (
          <Suspense fallback={<Outlet />}>
            <LazyWorldCanvasHost />
          </Suspense>
        ) : (
          <Outlet />
        )}
      </main>

      {!showWorldStage && (
        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <p className={styles.ipLine}>
              GAME OF ARIAVIS is an original fantasy setting. It is not
              affiliated with or endorsed by HBO or the authors of A Song of Ice
              and Fire.
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
              <Link to="/credits">Credits &amp; Licences</Link>
              {import.meta.env.DEV && (
                <Link to="/style-guide">Style Guide</Link>
              )}
            </div>
          </div>
        </footer>
      )}

      <SettingsDialog
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
      <HelpDialog isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
      {utilityOverlay === 'search' && (
        <Suspense fallback={null}>
          <LazyCouncilSearchDialog isOpen onClose={closeUtility} />
        </Suspense>
      )}
    </div>
  );
}
