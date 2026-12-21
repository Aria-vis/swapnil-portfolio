import { useViewStore } from '@/core/stores';
import { Button, ButtonLink, Chip, Divider, Panel, Sigil } from '@/ui';
import styles from './RealmPlaceholder.module.css';

export interface RealmPlaceholderProps {
  readonly onReplayIntro: () => void;
}

/**
 * Phase 3 handoff surface (Section 26.6): stands in cleanly for the dawn Citadel
 * landing vista until the Phase 4 WebGL overworld is mounted.
 */
export function RealmPlaceholder({ onReplayIntro }: RealmPlaceholderProps) {
  const toggleView = useViewStore((s) => s.toggleView);
  const mode = useViewStore((s) => s.mode);

  return (
    <div className={styles.backdrop}>
      <Panel surface="basalt" className={styles.card}>
        <section aria-labelledby="realm-placeholder-heading">
          <div className={styles.headerRow}>
            <Sigil
              variant="full"
              showRibbon
              showTitle
              size={140}
              title="Game of Ariavis — Sigil of Ariavis"
            />
            <div>
              <p className={styles.eyebrow}>
                Swapnil Arya · Dawn Citadel Arrival
              </p>
              <h1 id="realm-placeholder-heading" className={styles.title}>
                The Realm of Ariavis
              </h1>
              <p className={styles.subtitle}>Home — Swapnil Arya</p>
            </div>
          </div>

          <Divider />

          <p className={styles.copy}>
            Intro handoff verified. This calm dawn clearing is the Phase 3 Realm
            placeholder ahead of the interactive 3D terrain, Citadel, and
            landmark flights built in Phase 4.
          </p>

          <div
            className={styles.actions}
            style={{
              marginTop: 'var(--space-4)',
              marginBottom: 'var(--space-4)',
            }}
          >
            <Chip active>Phase 3 Intro Complete</Chip>
            <Chip>
              Mode: {mode === 'world' ? 'World View' : 'Classic View'}
            </Chip>
          </div>

          <div className={styles.actions}>
            <ButtonLink
              to="/projects"
              variant="primary"
              iconRight="arrow-right"
            >
              Explore Projects
            </ButtonLink>
            <Button
              variant="secondary"
              iconLeft="compass"
              onClick={onReplayIntro}
            >
              Replay the Reveal
            </Button>
            {mode === 'world' && (
              <Button variant="tertiary" onClick={toggleView}>
                Switch to Classic View
              </Button>
            )}
          </div>
        </section>
      </Panel>
    </div>
  );
}
