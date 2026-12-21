import { BREAKPOINTS, type QualityTier } from '@/core/config';
import { type DeviceCapabilities } from '@/core/stores';

export interface ExtendedCapabilities extends DeviceCapabilities {
  readonly narrowIntro: boolean;
  readonly recommendedTier: QualityTier;
}

let cachedWebgl2: boolean | null = null;

export function detectWebgl2Support(): boolean {
  if (cachedWebgl2 !== null) {
    return cachedWebgl2;
  }
  if (typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      cachedWebgl2 = false;
      return false;
    }
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
    cachedWebgl2 = true;
    return true;
  } catch {
    cachedWebgl2 = false;
    return false;
  }
}

export function resetWebgl2CacheForTest(): void {
  cachedWebgl2 = null;
}

export function recommendInitialQualityTier(params: {
  webgl2: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  hardwareConcurrency?: number;
  deviceMemory?: number;
}): QualityTier {
  if (!params.webgl2) {
    return 0;
  }
  if (params.saveData || params.reducedMotion) {
    return 1;
  }
  const cores = params.hardwareConcurrency ?? 4;
  const memory = params.deviceMemory ?? 8;
  if (cores >= 8 && memory >= 8) {
    return 3;
  }
  if (cores >= 4 && memory >= 4) {
    return 2;
  }
  return 1;
}

export function detectDeviceCapabilities(): ExtendedCapabilities {
  if (typeof window === 'undefined') {
    return {
      webgl2: false,
      narrowScreen: false,
      narrowIntro: false,
      reducedMotion: false,
      saveData: false,
      recommendedTier: 0,
    };
  }

  const width = window.innerWidth || BREAKPOINTS.worldViewMinWidth;
  const narrowScreen = width < BREAKPOINTS.worldViewMinWidth;
  const narrowIntro = width < BREAKPOINTS.intro3dMinWidth;
  const reducedMotion =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  const saveData = Boolean(nav.connection?.saveData);
  const webgl2 = detectWebgl2Support();
  const recommendedTier = recommendInitialQualityTier({
    webgl2,
    reducedMotion,
    saveData,
    hardwareConcurrency: navigator.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
  });

  return {
    webgl2,
    narrowScreen,
    narrowIntro,
    reducedMotion,
    saveData,
    recommendedTier,
  };
}
