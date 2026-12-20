import { Link, useNavigate } from 'react-router';
import { STORAGE_KEYS, type QualityTier } from '@/core/config';
import { removeStorage } from '@/core/storage';
import {
  usePrefsStore,
  useQualityStore,
  useViewStore,
  type QualityOverride,
  type TransitionStyle,
} from '@/core/stores';
import { Button } from './Button';
import { Chip } from './Chip';
import { Dialog } from './Dialog';
import { Divider } from './Divider';
import styles from './SettingsDialog.module.css';

export interface SettingsDialogProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

const QUALITY_OPTIONS: ReadonlyArray<{
  value: QualityOverride;
  label: string;
}> = [
  { value: 'auto', label: 'Auto' },
  { value: 3, label: 'High' },
  { value: 2, label: 'Medium' },
  { value: 1, label: 'Low' },
];

const TRANSITION_OPTIONS: ReadonlyArray<{
  value: TransitionStyle;
  label: string;
}> = [
  { value: 'full', label: 'Cinematic' },
  { value: 'brisk', label: 'Brisk' },
  { value: 'off', label: 'Off' },
];

export function SettingsDialog({ isOpen, onClose }: SettingsDialogProps) {
  const navigate = useNavigate();

  const qualityOverride = useQualityStore((s) => s.override);
  const currentTier = useQualityStore((s) => s.tier);
  const setOverride = useQualityStore((s) => s.setOverride);
  const resetQuality = useQualityStore((s) => s.reset);

  const transitions = usePrefsStore((s) => s.transitions);
  const reduceMotion = usePrefsStore((s) => s.reduceMotion);
  const setTransitions = usePrefsStore((s) => s.setTransitions);
  const setReduceMotion = usePrefsStore((s) => s.setReduceMotion);
  const resetPrefs = usePrefsStore((s) => s.resetPrefs);

  const viewMode = useViewStore((s) => s.mode);
  const capabilities = useViewStore((s) => s.capabilities);
  const toggleView = useViewStore((s) => s.toggleView);
  const setViewMode = useViewStore((s) => s.setMode);

  const canUseWorld = capabilities.webgl2 && !capabilities.narrowScreen;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Settings"
      subtitle="Visual quality, motion, and viewing preferences"
    >
      <div className={styles.group}>
        <span className={styles.groupLabel}>View Mode</span>
        <div className={styles.options}>
          <Chip
            active={viewMode === 'classic'}
            onClick={() => {
              if (viewMode === 'world') {
                toggleView();
              }
            }}
          >
            Classic View (DOM)
          </Chip>
          <Chip
            active={viewMode === 'world'}
            onClick={() => {
              if (canUseWorld && viewMode !== 'world') {
                toggleView();
              }
            }}
          >
            World View (3D)
          </Chip>
        </div>
        {!canUseWorld && (
          <p className={styles.hint}>
            World View requires a desktop screen (1024px+) and WebGL2 support.
          </p>
        )}
      </div>

      <div className={styles.group}>
        <span className={styles.groupLabel}>
          3D Quality Tier (Active: Tier {currentTier as QualityTier})
        </span>
        <div className={styles.options}>
          {QUALITY_OPTIONS.map((option) => (
            <Chip
              key={String(option.value)}
              active={qualityOverride === option.value}
              onClick={() => setOverride(option.value)}
            >
              {option.label}
            </Chip>
          ))}
        </div>
      </div>

      <div className={styles.group}>
        <span className={styles.groupLabel}>Location Transitions</span>
        <div className={styles.options}>
          {TRANSITION_OPTIONS.map((option) => (
            <Chip
              key={option.value}
              active={transitions === option.value}
              onClick={() => setTransitions(option.value)}
            >
              {option.label}
            </Chip>
          ))}
        </div>
      </div>

      <div className={styles.group}>
        <span className={styles.groupLabel}>Motion Preference</span>
        <div className={styles.options}>
          <Chip
            active={reduceMotion === null}
            onClick={() => setReduceMotion(null)}
          >
            Follow System
          </Chip>
          <Chip
            active={reduceMotion === true}
            onClick={() => setReduceMotion(true)}
          >
            Reduce Motion
          </Chip>
          <Chip
            active={reduceMotion === false}
            onClick={() => setReduceMotion(false)}
          >
            Full Motion
          </Chip>
        </div>
      </div>

      <Divider />

      <div className={styles.footerActions}>
        <div className={styles.options}>
          <Button
            variant="secondary"
            onClick={() => {
              removeStorage(STORAGE_KEYS.introSeen);
              if (canUseWorld) {
                setViewMode('intro');
              }
              onClose();
              void navigate('/');
            }}
          >
            Replay the Reveal
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              resetPrefs();
              resetQuality();
            }}
          >
            Reset Preferences
          </Button>
        </div>

        <Link to="/credits" onClick={onClose}>
          Credits &amp; Licences
        </Link>
      </div>
    </Dialog>
  );
}
