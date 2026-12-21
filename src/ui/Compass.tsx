import { useNavigate } from 'react-router';
import {
  usePrefsStore,
  useWorldStore,
  type WorldLocation,
} from '@/core/stores';
import { Button } from './Button';
import { Icon } from './Icon';
import styles from './Compass.module.css';

interface CompassNodeSpec {
  readonly location: WorldLocation;
  readonly to: string;
  readonly label: string;
  readonly fantasy: string;
}

const COMPASS_NODES: readonly CompassNodeSpec[] = [
  {
    location: 'map',
    to: '/projects',
    label: 'Projects',
    fantasy: 'North · Map',
  },
  {
    location: 'contact',
    to: '/contact',
    label: 'Contact',
    fantasy: 'Ashcrag',
  },
  {
    location: 'about',
    to: '/about',
    label: 'About',
    fantasy: 'Tower',
  },
  {
    location: 'writing',
    to: '/writing',
    label: 'Writing',
    fantasy: 'Archive',
  },
  {
    location: 'realm',
    to: '/',
    label: 'Home',
    fantasy: 'Citadel',
  },
  {
    location: 'designs',
    to: '/designs',
    label: 'Designs',
    fantasy: 'Calderwick',
  },
];

export interface CompassProps {
  readonly onResetNorth?: () => void;
  readonly onReplayIntro?: () => void;
}

/**
 * Collapsible World View orientation & quick-travel widget (Section 8.9).
 * Persistence uses usePrefsStore -> localStorage['ariavis.prefs.v1'].
 */
export function Compass({ onResetNorth, onReplayIntro }: CompassProps) {
  const navigate = useNavigate();
  const activeLocation = useWorldStore((s) => s.location);
  const collapsed = usePrefsStore((s) => s.compassCollapsed);
  const setCollapsed = usePrefsStore((s) => s.setCompassCollapsed);

  return (
    <aside className={styles.compass} aria-label="Ariaros Compass">
      <div className={styles.header}>
        <span className={styles.title}>
          <Icon name="compass" size={16} />
          Compass
        </span>
        <Button
          variant="ghost"
          iconOnly
          iconLeft="chevron-down"
          aria-label={collapsed ? 'Expand Compass' : 'Collapse Compass'}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
        />
      </div>

      {!collapsed && (
        <>
          <div className={styles.dialGrid}>
            {COMPASS_NODES.map((node) => {
              const isActive = activeLocation === node.location;
              return (
                <button
                  key={node.location}
                  type="button"
                  aria-current={isActive ? 'location' : undefined}
                  className={`${styles.node} ${isActive ? styles.nodeActive : ''}`}
                  onClick={() => void navigate(node.to)}
                >
                  <span>{node.label}</span>
                  <span className={styles.nodeSub}>{node.fantasy}</span>
                </button>
              );
            })}
          </div>

          {(onResetNorth || onReplayIntro) && (
            <div className={styles.footerRow}>
              {onResetNorth && activeLocation === 'map' && (
                <Button variant="tertiary" onClick={onResetNorth}>
                  Reset north
                </Button>
              )}
              {onReplayIntro && (
                <Button variant="tertiary" onClick={onReplayIntro}>
                  Replay Intro
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </aside>
  );
}
