import { describe, expect, it } from 'vitest';
import {
  INTRO_BEATS,
  INTRO_TIMING,
  createMutableIntroFrameState,
  evaluateIntroFrame,
  evaluateIntroFrameInto,
  letterIgnitionAt,
  resolveBeatAt,
} from '@/three/intro/intro.timeline';
import { resolveBootIntroMode, resolvePostIntroView } from '@/core/introGate';

describe('intro storyboard timeline (Section 6)', () => {
  it('progresses monotonically across all named beats from B0 to B7', () => {
    expect(INTRO_BEATS).toHaveLength(8);
    expect(resolveBeatAt(0.0)).toBe('B0_DARKNESS');
    expect(resolveBeatAt(0.5)).toBe('B1_EMBERS');
    expect(resolveBeatAt(1.2)).toBe('B2_FIRST_LIGHT');
    expect(resolveBeatAt(2.4)).toBe('B3_SIGIL_AWAKENS');
    expect(resolveBeatAt(3.8)).toBe('B4_TITLE_FORGED');
    expect(resolveBeatAt(5.2)).toBe('B5_HELD_BREATH');
    expect(resolveBeatAt(6.4)).toBe('B6_THROUGH_GATE');
    expect(resolveBeatAt(7.2)).toBe('B7_ARRIVAL');
  });

  it('enforces skip timing after 0.8s and photosensitivity-safe surge ramp (>= 350ms)', () => {
    const preSkip = evaluateIntroFrame(0.4);
    expect(preSkip.canSkip).toBe(false);

    const atSkip = evaluateIntroFrame(INTRO_TIMING.skipVisibleSec);
    expect(atSkip.canSkip).toBe(true);

    const rampDuration = INTRO_TIMING.surgeEndSec - INTRO_TIMING.surgeStartSec;
    expect(rampDuration).toBeGreaterThanOrEqual(0.35);

    const beforeSurge = evaluateIntroFrame(5.5);
    const midSurge = evaluateIntroFrame(6.3);
    const peakSurge = evaluateIntroFrame(6.75);
    expect(beforeSurge.surgeGoldOpacity).toBe(0);
    expect(midSurge.surgeGoldOpacity).toBeGreaterThan(0);
    expect(peakSurge.surgeGoldOpacity).toBeGreaterThan(
      midSurge.surgeGoldOpacity,
    );
    expect(evaluateIntroFrame(7.2).completed).toBe(true);
  });

  it('mutates frame state in-place cleanly and ignites letters sequentially', () => {
    const mutable = createMutableIntroFrameState();
    const sameRef = evaluateIntroFrameInto(4.0, mutable);
    expect(sameRef).toBe(mutable);
    expect(sameRef.plaqueUnfurl).toBeGreaterThan(0.8);

    const firstLetter = letterIgnitionAt(0.3, 0, 15);
    const lastLetter = letterIgnitionAt(0.3, 14, 15);
    expect(firstLetter).toBeGreaterThan(lastLetter);
    expect(letterIgnitionAt(1.0, 14, 15)).toBe(1);
  });
});

describe('intro gating, persistence & fallback decisions (Section 6.4 & 7.2)', () => {
  it('plays 3D intro on capable first visit at root /, and skips on deep links', () => {
    expect(
      resolveBootIntroMode({
        pathname: '/',
        hasSeenIntro: false,
        savedPreference: null,
        webgl2: true,
        narrowIntro: false,
        effectiveReducedMotion: false,
        qualityTier: 3,
      }),
    ).toBe('3d');

    expect(
      resolveBootIntroMode({
        pathname: '/projects/sample',
        hasSeenIntro: false,
        savedPreference: null,
        webgl2: true,
        narrowIntro: false,
        effectiveReducedMotion: false,
        qualityTier: 3,
      }),
    ).toBe('skip');
  });

  it('falls back to 2D intro on reduced motion, Tier 0, narrow intro, or no WebGL', () => {
    expect(
      resolveBootIntroMode({
        pathname: '/',
        hasSeenIntro: false,
        savedPreference: null,
        webgl2: false,
        narrowIntro: false,
        effectiveReducedMotion: false,
        qualityTier: 2,
      }),
    ).toBe('2d');

    expect(
      resolveBootIntroMode({
        pathname: '/',
        hasSeenIntro: false,
        savedPreference: null,
        webgl2: true,
        narrowIntro: false,
        effectiveReducedMotion: true,
        qualityTier: 3,
      }),
    ).toBe('2d');

    expect(
      resolveBootIntroMode({
        pathname: '/',
        hasSeenIntro: false,
        savedPreference: null,
        webgl2: true,
        narrowIntro: true,
        effectiveReducedMotion: false,
        qualityTier: 2,
      }),
    ).toBe('2d');
  });

  it('skips when already seen or saved preference is classic, and resolves post-intro view', () => {
    expect(
      resolveBootIntroMode({
        pathname: '/',
        hasSeenIntro: true,
        savedPreference: null,
        webgl2: true,
        narrowIntro: false,
        effectiveReducedMotion: false,
        qualityTier: 3,
      }),
    ).toBe('skip');

    expect(
      resolvePostIntroView({
        webgl2: true,
        narrowScreen: false,
        savedPreference: null,
        qualityTier: 2,
      }),
    ).toBe('world');

    expect(
      resolvePostIntroView({
        webgl2: true,
        narrowScreen: true,
        savedPreference: null,
        qualityTier: 2,
      }),
    ).toBe('classic');
  });
});
