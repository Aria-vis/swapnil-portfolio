import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useViewStore } from '@/core/stores';
import { Button, ButtonLink } from './Button';
import { Icon } from './Icon';
import { Sigil } from './sigil/Sigil';
import { Tooltip } from './Tooltip';
import { useFocusTrap } from './useFocusTrap';
import { WAYFINDER_ITEMS } from './wayfinderItems';
import styles from './Wayfinder.module.css';

export interface WayfinderProps {
  readonly githubUrl?: string;
  readonly resumeHref?: string;
  readonly resumeIsExternal?: boolean;
  readonly onOpenSettings: () => void;
  readonly onOpenHelp: () => void;
  readonly onOpenSearch?: () => void;
  readonly onHoverRoute?: (route: string) => void;
  readonly hidden?: boolean;
}

function isRouteActive(pathname: string, target: string): boolean {
  if (target === '/') {
    return pathname === '/';
  }
  return pathname === target || pathname.startsWith(`${target}/`);
}

export function Wayfinder({
  githubUrl,
  resumeHref = '/about/resume',
  resumeIsExternal = false,
  onOpenSettings,
  onOpenHelp,
  onOpenSearch,
  onHoverRoute,
  hidden = false,
}: WayfinderProps) {
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const mode = useViewStore((s) => s.mode);
  const capabilities = useViewStore((s) => s.capabilities);
  const toggleView = useViewStore((s) => s.toggleView);

  useFocusTrap(mobileMenuRef, mobileMenuOpen, () => setMobileMenuOpen(false));

  const canUseWorld = capabilities.webgl2 && !capabilities.narrowScreen;
  const viewLabel = mode === 'world' ? 'Classic' : 'World';
  const viewTitle = canUseWorld
    ? `Switch to ${viewLabel} View`
    : 'World View requires desktop width (1024px+) and WebGL2';

  return (
    <>
      <header className={`${styles.bar} ${hidden ? styles.hidden : ''}`}>
        <div className={styles.inner}>
          <Link
            to="/"
            className={styles.brand}
            aria-label="Swapnil Arya — Home"
          >
            <Sigil
              variant="full"
              showRibbon={false}
              showTitle={false}
              size={34}
            />
            <span className={styles.wordmark}>Swapnil Arya</span>
          </Link>

          <nav aria-label="Primary navigation (Wayfinder)">
            <ul className={styles.desktopNav}>
              {WAYFINDER_ITEMS.map((item) => {
                const active = isRouteActive(pathname, item.to);
                return (
                  <li key={item.to}>
                    <Tooltip label={item.fantasy} detail={item.description}>
                      {(triggerProps) => (
                        <Link
                          to={item.to}
                          {...triggerProps}
                          onMouseEnter={() => onHoverRoute?.(item.to)}
                          onFocus={() => onHoverRoute?.(item.to)}
                          aria-current={active ? 'page' : undefined}
                          aria-label={`${item.label} (${item.fantasy})`}
                          className={`${styles.navLink} ${
                            active ? styles.navLinkActive : ''
                          }`}
                        >
                          <Icon name={item.icon} size={18} filled={active} />
                          <span className={styles.navLabels}>
                            <span className={styles.plainLabel}>
                              {item.label}
                            </span>
                            <span className={styles.fantasyLabel}>
                              {item.fantasy}
                            </span>
                          </span>
                        </Link>
                      )}
                    </Tooltip>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={styles.actions}>
            {resumeIsExternal ? (
              <ButtonLink
                external
                href={resumeHref}
                variant="primary"
                iconLeft="resume"
              >
                Resume
              </ButtonLink>
            ) : (
              <ButtonLink to={resumeHref} variant="primary" iconLeft="resume">
                Resume
              </ButtonLink>
            )}

            <ButtonLink
              to="/contact"
              variant="secondary"
              className={styles.mobileContact}
            >
              Contact
            </ButtonLink>

            {githubUrl && (
              <ButtonLink
                external
                href={githubUrl}
                variant="ghost"
                iconLeft="github"
                iconOnly
                aria-label="GitHub profile"
                className={styles.desktopOnlyControl}
              />
            )}

            <Tooltip label="View Mode" detail={viewTitle}>
              {(triggerProps) => (
                <Button
                  {...triggerProps}
                  variant="ghost"
                  iconLeft="view-mode"
                  disabled={!canUseWorld && mode !== 'world'}
                  aria-label={viewTitle}
                  className={styles.desktopOnlyControl}
                  onClick={toggleView}
                >
                  {mode === 'world' ? 'Classic' : 'World'}
                </Button>
              )}
            </Tooltip>

            {onOpenSearch && (
              <Button
                variant="ghost"
                iconLeft="search"
                iconOnly
                aria-label="Search portfolio (Ctrl+K)"
                className={styles.desktopOnlyControl}
                onClick={onOpenSearch}
              />
            )}

            <Button
              variant="ghost"
              iconLeft="help"
              iconOnly
              aria-label="Keyboard shortcuts and help"
              className={styles.desktopOnlyControl}
              onClick={onOpenHelp}
            />

            <Button
              variant="ghost"
              iconLeft="settings"
              iconOnly
              aria-label="Settings"
              className={styles.desktopOnlyControl}
              onClick={onOpenSettings}
            />

            <Button
              variant="ghost"
              iconLeft="menu"
              iconOnly
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className={styles.mobileMenuBtn}
              onClick={() => setMobileMenuOpen(true)}
            />
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className={styles.mobileDrawerBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setMobileMenuOpen(false);
            }
          }}
        >
          <div
            ref={mobileMenuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            tabIndex={-1}
            className={styles.mobileDrawer}
          >
            <div className={styles.mobileHeader}>
              <h2 className={styles.mobileTitle}>Wayfinder</h2>
              <Button
                variant="ghost"
                iconLeft="close"
                iconOnly
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
              />
            </div>

            <ul className={styles.mobileList}>
              {WAYFINDER_ITEMS.map((item) => {
                const active = isRouteActive(pathname, item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      aria-current={active ? 'page' : undefined}
                      className={`${styles.mobileLink} ${
                        active ? styles.mobileLinkActive : ''
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Icon name={item.icon} size={20} filled={active} />
                      <span className={styles.mobileLinkText}>
                        <span className={styles.plainLabel}>{item.label}</span>
                        <span className={styles.mobileFantasyLabel}>
                          {item.fantasy}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className={styles.mobileActions}>
              {onOpenSearch && (
                <Button
                  variant="secondary"
                  iconLeft="search"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSearch();
                  }}
                >
                  Search
                </Button>
              )}
              {githubUrl && (
                <ButtonLink
                  external
                  href={githubUrl}
                  variant="secondary"
                  iconLeft="github"
                >
                  GitHub
                </ButtonLink>
              )}
              <Button
                variant="secondary"
                iconLeft="settings"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSettings();
                }}
              >
                Settings
              </Button>
              <Button
                variant="ghost"
                iconLeft="help"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenHelp();
                }}
              >
                Help &amp; Shortcuts
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
