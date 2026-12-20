export type QualityTier = 0 | 1 | 2 | 3;

export interface QualityTierConfig {
  readonly tier: QualityTier;
  readonly label: 'Classic' | 'Low' | 'Medium' | 'High';
  readonly dprCap: number;
  readonly directionalShadow: boolean;
  readonly introBloom: boolean;
  readonly terrainSegments: number;
  readonly maxInstances: number;
  readonly introParticles: number;
  readonly interiorParticles: number;
  readonly waterMode: 'none' | 'static' | 'simple' | 'fresnel';
  readonly bannerSway: boolean;
  readonly msaa: boolean;
  readonly idleFpsCap: number;
}

export const ROUTES = {
  home: '/',
  projects: '/projects',
  projectDetail: '/projects/:slug',
  writing: '/writing',
  writingDetail: '/writing/:slug',
  designs: '/designs',
  designsDetail: '/designs/:slug',
  about: '/about',
  aboutChapter: '/about/:chapter',
  contact: '/contact',
  credits: '/credits',
} as const;

export const ABOUT_CHAPTERS = [
  'story',
  'education',
  'skills',
  'experience',
  'journey',
  'resume',
] as const;

export type AboutChapter = (typeof ABOUT_CHAPTERS)[number];

export const BREAKPOINTS = {
  worldViewMinWidth: 1024,
  intro3dMinWidth: 768,
} as const;

export const STORAGE_KEYS = {
  introSeen: 'ariavis.intro.v1',
  viewMode: 'ariavis.view.v1',
  prefs: 'ariavis.prefs.v1',
  compassCollapsed: 'ariavis.compassCollapsed.v1',
} as const;

export const WORLD_CONFIG = {
  seed: 20261220,
  size: 2400,
  halfSize: 1200,
  panBound: 1100,
  heightMin: -20,
  heightMax: 260,
  crownTorPlateauHeight: 140,
  maxLandmarks: 24,
  maxLandmarksPerRegion: 8,
  maxResidentBannerTextures: 24,
  maxResidentInteriors: 1,
} as const;

export const CAMERA_CONFIG = {
  introFov: 40,
  exteriorFovRange: [35, 50] as const,
  heroFov: 42,
  interiorFovRange: [55, 65] as const,
  interiorFov: 60,
  orbit: {
    polarMinDeg: 28,
    polarMaxDeg: 72,
    distanceMin: 90,
    distanceMax: 1600,
    panBound: 1100,
    damping: 0.09,
  },
  stationed: {
    yawMaxDeg: 35,
    pitchMaxDeg: 15,
    dollyMax: 3,
  },
  flight: {
    baseSeconds: 1.2,
    distanceDivisor: 500,
    minSeconds: 1.8,
    maxSeconds: 3.5,
  },
} as const;

export const QUALITY_TIERS: Record<QualityTier, QualityTierConfig> = {
  0: {
    tier: 0,
    label: 'Classic',
    dprCap: 1,
    directionalShadow: false,
    introBloom: false,
    terrainSegments: 0,
    maxInstances: 0,
    introParticles: 0,
    interiorParticles: 0,
    waterMode: 'none',
    bannerSway: false,
    msaa: false,
    idleFpsCap: 0,
  },
  1: {
    tier: 1,
    label: 'Low',
    dprCap: 1.0,
    directionalShadow: false,
    introBloom: false,
    terrainSegments: 128,
    maxInstances: 1500,
    introParticles: 60,
    interiorParticles: 0,
    waterMode: 'static',
    bannerSway: false,
    msaa: false,
    idleFpsCap: 30,
  },
  2: {
    tier: 2,
    label: 'Medium',
    dprCap: 1.25,
    directionalShadow: false,
    introBloom: false,
    terrainSegments: 192,
    maxInstances: 4000,
    introParticles: 120,
    interiorParticles: 80,
    waterMode: 'simple',
    bannerSway: true,
    msaa: true,
    idleFpsCap: 30,
  },
  3: {
    tier: 3,
    label: 'High',
    dprCap: 1.75,
    directionalShadow: true,
    introBloom: true,
    terrainSegments: 256,
    maxInstances: 8000,
    introParticles: 200,
    interiorParticles: 150,
    waterMode: 'fresnel',
    bannerSway: true,
    msaa: true,
    idleFpsCap: 60,
  },
};

export const PERFORMANCE_THRESHOLDS = {
  upgradeMinFps: 58,
  downgradeBelowFps: 40,
  suggestClassicBelowFps: 30,
  measurementWindowMs: 3000,
  sustainedLowMs: 5000,
  idleThrottleDelayMs: 3000,
  overlayFpsCap: 15,
} as const;

export const BUDGETS = {
  preIntroGzipBytes: 700 * 1024,
  singleChunkGzipBytes: 500 * 1024,
  realmSceneBytes: 6 * 1024 * 1024,
  interiorSceneBytes: 4 * 1024 * 1024,
  sessionBytes: 15 * 1024 * 1024,
  sigilTriangles: 40_000,
  landmarkTrianglesHigh: 6_000,
  landmarkTrianglesLow: 3_000,
  overworldDrawCalls: 150,
  interiorDrawCalls: 100,
  overworldTriangles: {
    1: 100_000,
    2: 200_000,
    3: 300_000,
  },
  interiorTriangles: {
    1: 60_000,
    2: 100_000,
    3: 150_000,
  },
} as const;
