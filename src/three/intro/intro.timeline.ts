/**
 * Pure storyboard clock & animation curve evaluator for the Phase 3 opening reveal
 * (Blueprint Section 6.3 + Owner D-26 concentric astrolabe sunburst direction).
 * Zero Three.js dependencies so timeline logic runs cleanly in unit tests and 2D fallback.
 */

export type IntroBeatId =
  | 'B0_DARKNESS'
  | 'B1_EMBERS'
  | 'B2_FIRST_LIGHT'
  | 'B3_SIGIL_AWAKENS'
  | 'B4_TITLE_FORGED'
  | 'B5_HELD_BREATH'
  | 'B6_THROUGH_GATE'
  | 'B7_ARRIVAL';

export interface IntroBeatSpec {
  readonly id: IntroBeatId;
  readonly name: string;
  readonly startSec: number;
  readonly endSec: number;
}

export const INTRO_BEATS: readonly IntroBeatSpec[] = [
  { id: 'B0_DARKNESS', name: 'Darkness', startSec: 0.0, endSec: 0.6 },
  { id: 'B1_EMBERS', name: 'Embers', startSec: 0.0, endSec: 1.0 },
  { id: 'B2_FIRST_LIGHT', name: 'First Light', startSec: 0.8, endSec: 2.2 },
  {
    id: 'B3_SIGIL_AWAKENS',
    name: 'The Sigil Awakens',
    startSec: 1.8,
    endSec: 3.4,
  },
  {
    id: 'B4_TITLE_FORGED',
    name: 'The Title Is Forged',
    startSec: 3.2,
    endSec: 4.9,
  },
  { id: 'B5_HELD_BREATH', name: 'The Held Breath', startSec: 4.9, endSec: 5.7 },
  {
    id: 'B6_THROUGH_GATE',
    name: 'Through the Gate',
    startSec: 5.7,
    endSec: 7.2,
  },
  { id: 'B7_ARRIVAL', name: 'Arrival', startSec: 7.2, endSec: 8.0 },
];

export const INTRO_TIMING = {
  totalDurationSec: 7.2,
  handoffDurationSec: 0.4,
  uiReadySec: 8.0,
  skipVisibleSec: 0.8,
  creditVisibleSec: 5.0,
  surgeStartSec: 5.85,
  surgeEndSec: 6.75,
  crossfadeStartSec: 6.8,
  crossfadeEndSec: 7.2,
  maxExtendHoldSec: 2.0,
  reducedMotionDurationSec: 1.9,
} as const;

export const INTRO_TITLE_TEXT = 'GAME OF ARIAVIS';

export interface IntroFrameState {
  elapsedSec: number;
  beat: IntroBeatId;
  canSkip: boolean;
  emberOpacity: number;
  cameraZ: number;
  cameraYawRad: number;
  cameraTiltRad: number;
  keyLightIntensity: number;
  keySweepX: number;
  sunburstIntensity: number;
  outerRingAngle: number;
  midRingAngle: number;
  innerRingAngle: number;
  sigilRiseY: number;
  notchSweepProgress: number;
  starIgnition: number;
  plaqueUnfurl: number;
  letterForgedProgress: number;
  letterCooling: number;
  creditOpacity: number;
  surgeGoldOpacity: number;
  crossfadeToRealm: number;
  completed: boolean;
}

export function clamp01(value: number): number {
  if (value <= 0) {
    return 0;
  }
  if (value >= 1) {
    return 1;
  }
  return value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutSettle(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function resolveBeatAt(elapsedSec: number): IntroBeatId {
  if (elapsedSec >= 7.2) {
    return 'B7_ARRIVAL';
  }
  if (elapsedSec >= 5.7) {
    return 'B6_THROUGH_GATE';
  }
  if (elapsedSec >= 4.9) {
    return 'B5_HELD_BREATH';
  }
  if (elapsedSec >= 3.2) {
    return 'B4_TITLE_FORGED';
  }
  if (elapsedSec >= 1.8) {
    return 'B3_SIGIL_AWAKENS';
  }
  if (elapsedSec >= 0.8) {
    return 'B2_FIRST_LIGHT';
  }
  if (elapsedSec >= 0.2) {
    return 'B1_EMBERS';
  }
  return 'B0_DARKNESS';
}

export function createMutableIntroFrameState(): IntroFrameState {
  return {
    elapsedSec: 0,
    beat: 'B0_DARKNESS',
    canSkip: false,
    emberOpacity: 0,
    cameraZ: 12,
    cameraYawRad: 0,
    cameraTiltRad: 0,
    keyLightIntensity: 0,
    keySweepX: -8,
    sunburstIntensity: 0,
    outerRingAngle: 0,
    midRingAngle: 0,
    innerRingAngle: 0,
    sigilRiseY: -0.6,
    notchSweepProgress: 0,
    starIgnition: 0,
    plaqueUnfurl: 0,
    letterForgedProgress: 0,
    letterCooling: 0,
    creditOpacity: 0,
    surgeGoldOpacity: 0,
    crossfadeToRealm: 0,
    completed: false,
  };
}

/**
 * Mutates `out` in-place with zero heap allocations per frame (Blueprint Section 6.9).
 */
export function evaluateIntroFrameInto(
  elapsedSec: number,
  out: IntroFrameState,
): IntroFrameState {
  const t = Math.max(0, elapsedSec);

  out.elapsedSec = t;
  out.beat = resolveBeatAt(t);
  out.canSkip = t >= INTRO_TIMING.skipVisibleSec;
  out.emberOpacity = smoothstep(0.08, 0.95, t);

  // Camera dolly trajectory: 12 -> 9 (B2) -> 8 (B3/B4) -> 7.6 (B5) -> 1.8 (B6 through arched gate)
  if (t <= 0.8) {
    out.cameraZ = 12;
  } else if (t <= 3.4) {
    const p = easeInOutCubic((t - 0.8) / 2.6);
    out.cameraZ = 12 - p * 4.0;
  } else if (t <= 5.7) {
    const p = smoothstep(3.4, 5.7, t);
    out.cameraZ = 8.0 - p * 0.45;
  } else {
    const p = easeInOutCubic((t - 5.7) / 1.5);
    out.cameraZ = 7.55 - p * 6.0;
  }

  // Gentle orbital yaw drift during medallion awakening, settling cleanly for the title lockup
  const driftEnvelope = smoothstep(1.2, 2.5, t) * (1 - smoothstep(4.2, 5.2, t));
  out.cameraYawRad = Math.sin(t * 0.85) * 0.085 * driftEnvelope;
  out.cameraTiltRad = (1 - smoothstep(0.8, 3.6, t)) * 0.06;

  // Counter-rotating concentric hammered-brass rings
  const spinTime = t;
  out.outerRingAngle = spinTime * 0.16;
  out.midRingAngle = -spinTime * 0.24 + 0.35;
  out.innerRingAngle = spinTime * 0.32 - 0.2;

  // Backlit volumetric golden sunburst glow + key light sweep
  const preForgeGlow = smoothstep(0.45, 1.85, t) * 0.55;
  const forgeFlare = smoothstep(2.2, 3.6, t) * 0.52;
  const gateBlaze = smoothstep(5.4, 6.7, t) * 0.65;
  out.sunburstIntensity = preForgeGlow + forgeFlare + gateBlaze;

  out.keyLightIntensity = smoothstep(0.55, 2.2, t) * 0.95;
  out.keySweepX = -9 + smoothstep(1.2, 3.6, t) * 18;

  // Sigil rise & sequential ring notches + star ignition
  out.sigilRiseY = -0.6 + easeOutSettle((t - 0.6) / 2.2) * 0.6;
  out.notchSweepProgress = smoothstep(1.2, 2.7, t);
  out.starIgnition = smoothstep(2.0, 2.95, t);

  // Center horizontal carved plaque unfurls and letters ignite sequentially
  out.plaqueUnfurl = easeOutSettle((t - 2.15) / 0.72);
  out.letterForgedProgress = clamp01((t - 2.55) / 1.35);
  out.letterCooling = smoothstep(4.2, 5.1, t);

  // Owner attribution cue at 5.0 s
  out.creditOpacity = smoothstep(5.0, 5.45, t) * (1 - smoothstep(6.1, 6.6, t));

  // WCAG 2.3.1 safe monotonic luminance swell >= 350ms peaking in pale gold (#F6E7B4)
  const surgeUp = smoothstep(
    INTRO_TIMING.surgeStartSec,
    INTRO_TIMING.surgeEndSec,
    t,
  );
  const crossfade = smoothstep(
    INTRO_TIMING.crossfadeStartSec,
    INTRO_TIMING.crossfadeEndSec,
    t,
  );
  out.surgeGoldOpacity = surgeUp * (1 - crossfade * 0.25);
  out.crossfadeToRealm = crossfade;
  out.completed = t >= INTRO_TIMING.totalDurationSec;

  return out;
}

export function evaluateIntroFrame(elapsedSec: number): IntroFrameState {
  return evaluateIntroFrameInto(elapsedSec, createMutableIntroFrameState());
}

/**
 * Per-letter normalized ignition scalar for "GAME OF ARIAVIS" in Beat B4.
 */
export function letterIgnitionAt(
  letterProgress: number,
  index: number,
  total: number,
): number {
  if (total <= 1) {
    return clamp01(letterProgress);
  }
  const slotStart = (index / total) * 0.72;
  const span = 0.28;
  return clamp01((letterProgress - slotStart) / span);
}
