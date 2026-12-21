import { STORAGE_KEYS, type QualityTier } from '@/core/config';
import { readStorage, removeStorage, writeStorage } from '@/core/storage';
import { type ViewPreference } from '@/core/stores';

export type IntroMode = '3d' | '2d' | 'skip';

export interface IntroDecisionInput {
  readonly pathname: string;
  readonly hasSeenIntro: boolean;
  readonly savedPreference: ViewPreference | null;
  readonly webgl2: boolean;
  readonly narrowIntro: boolean;
  readonly effectiveReducedMotion: boolean;
  readonly qualityTier: QualityTier;
}

export function hasSeenIntroStorage(): boolean {
  return readStorage(STORAGE_KEYS.introSeen) === '1';
}

export function markIntroSeenStorage(): void {
  writeStorage(STORAGE_KEYS.introSeen, '1');
}

export function clearIntroSeenStorage(): void {
  removeStorage(STORAGE_KEYS.introSeen);
}

/**
 * Pure entry decision for `/` vs deep links (Blueprint Sections 6.4, 6.6, 6.7, 7.2).
 * Deep links bypass the intro without marking `ariavis.intro.v1`.
 */
export function resolveBootIntroMode(input: IntroDecisionInput): IntroMode {
  const cleanPath =
    input.pathname.length > 1
      ? input.pathname.replace(/\/+$/, '')
      : input.pathname;

  if (cleanPath !== '/') {
    return 'skip';
  }
  if (input.hasSeenIntro) {
    return 'skip';
  }
  if (input.savedPreference === 'classic') {
    return 'skip';
  }
  if (
    input.effectiveReducedMotion ||
    !input.webgl2 ||
    input.narrowIntro ||
    input.qualityTier === 0
  ) {
    return '2d';
  }
  return '3d';
}

/**
 * Determines which target view mode the app should enter once the intro exits.
 */
export function resolvePostIntroView(params: {
  webgl2: boolean;
  narrowScreen: boolean;
  savedPreference: ViewPreference | null;
  qualityTier: QualityTier;
}): 'world' | 'classic' {
  if (params.savedPreference === 'classic') {
    return 'classic';
  }
  if (params.webgl2 && !params.narrowScreen && params.qualityTier > 0) {
    return 'world';
  }
  return 'classic';
}
