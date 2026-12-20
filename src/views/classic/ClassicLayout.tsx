import { Link, Outlet, useLocation } from 'react-router';
import { useEffect } from 'react';
import { mapPathnameToWorld } from '@/core/routeToWorld';
import { useOverlayStore, useWorldStore } from '@/core/stores';

const NAV_ITEMS = [
  { to: '/', label: 'Home', fantasy: 'The Realm of Ariavis' },
  { to: '/projects', label: 'Projects', fantasy: 'The Map of Ariaros' },
  { to: '/writing', label: 'Writing', fantasy: 'Scripts & Scrolls' },
  { to: '/designs', label: 'Designs', fantasy: 'Banners' },
  { to: '/about', label: 'About', fantasy: 'The Chronicles of Ariavis' },
  { to: '/contact', label: 'Contact', fantasy: 'Send a Raven' },
] as const;

export function ClassicLayout() {
  const { pathname } = useLocation();
  const setLocation = useWorldStore((state) => state.setLocation);
  const openPrimary = useOverlayStore((state) => state.openPrimary);
  const closePrimary = useOverlayStore((state) => state.closePrimary);

  useEffect(() => {
    const mapped = mapPathnameToWorld(pathname);
    if (mapped.location) {
      setLocation(mapped.location);
    }
    if (mapped.overlay) {
      openPrimary(mapped.overlay);
    } else {
      closePrimary();
    }
    document.title = `Swapnil Arya — ${mapped.title}`;
  }, [pathname, setLocation, openPrimary, closePrimary]);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--c-bg-page)',
        color: 'var(--c-text-primary)',
      }}
    >
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header
        style={{
          borderBottom: '1px solid var(--c-border-gold)',
          backgroundColor: 'var(--c-bg-panel)',
          padding: 'var(--space-3) var(--space-6)',
        }}
      >
        <nav
          aria-label="Primary navigation (Wayfinder)"
          style={{
            maxWidth: 'var(--width-dossier)',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
          }}
        >
          <Link
            to="/"
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textDecoration: 'none',
              textTransform: 'uppercase',
            }}
          >
            Swapnil Arya
          </Link>

          <ul
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--space-4)',
              listStyle: 'none',
              margin: 0,
              padding: 0,
            }}
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.to === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.to);
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    title={`${item.label} — ${item.fantasy}`}
                    aria-current={active ? 'page' : undefined}
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'var(--text-small)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      textDecoration: active ? 'underline' : 'none',
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        style={{
          flex: 1,
          width: '100%',
          maxWidth: 'var(--width-dossier)',
          margin: '0 auto',
          padding: 'var(--space-8) var(--space-6)',
        }}
      >
        <Outlet />
      </main>

      <footer
        style={{
          borderTop: '1px solid var(--c-border-subtle)',
          backgroundColor: 'var(--c-bg-panel)',
          padding: 'var(--space-6)',
          fontSize: 'var(--text-small)',
          color: 'var(--c-text-muted)',
        }}
      >
        <div
          style={{
            maxWidth: 'var(--width-dossier)',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
          }}
        >
          <p style={{ margin: 0 }}>
            GAME OF ARIAVIS is an original fantasy setting. It is not affiliated
            with or endorsed by HBO or the authors of A Song of Ice and Fire.
          </p>
          <Link to="/credits">Credits &amp; Licences</Link>
        </div>
      </footer>
    </div>
  );
}
