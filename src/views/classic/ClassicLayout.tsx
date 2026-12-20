import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import manifest from '@/content/generated/manifest.json';
import { mapPathnameToWorld } from '@/core/routeToWorld';
import { useOverlayStore, useWorldStore } from '@/core/stores';
import { HelpDialog, SettingsDialog, Wayfinder } from '@/ui';
import styles from './ClassicLayout.module.css';

export function ClassicLayout() {
  const { pathname } = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const setLocation = useWorldStore((state) => state.setLocation);
  const openPrimary = useOverlayStore((state) => state.openPrimary);
  const closePrimary = useOverlayStore((state) => state.closePrimary);

  const mapped = mapPathnameToWorld(pathname);

  useEffect(() => {
    if (mapped.location) {
      setLocation(mapped.location);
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
    openPrimary,
    closePrimary,
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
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
  }, []);

  const links = manifest.site.links as { github?: string };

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
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
      />

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.ipLine}>
            GAME OF ARIAVIS is an original fantasy setting. It is not affiliated
            with or endorsed by HBO or the authors of A Song of Ice and Fire.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
            <Link to="/credits">Credits &amp; Licences</Link>
            {import.meta.env.DEV && <Link to="/style-guide">Style Guide</Link>}
          </div>
        </div>
      </footer>

      <SettingsDialog
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
      <HelpDialog isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
