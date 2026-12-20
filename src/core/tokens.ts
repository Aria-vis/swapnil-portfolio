/**
 * TypeScript mirror of CSS design tokens (Blueprint Section 5).
 * Shared between DOM modules and WebGL materials/scenes so palette,
 * motion, and sizing never drift or hardcode magic values.
 */
export const COLORS = {
  obsidian: '#0B0A09',
  basalt: '#1A1613',
  slateAsh: '#2A2622',
  iron: '#4A443D',
  ash: '#8F877B',
  bone: '#EDE6D6',
  gold: '#C9A24B',
  amber: '#E8B04A',
  bronze: '#8C5A2B',
  parchment: '#E6D9B8',
  vellum: '#F2E9D0',
  ink: '#2A2118',
  crimson: '#8E1B1F',
  verdigris: '#2F6F66',
  moss: '#5E7A3A',
  ember: '#C8442B',
  introFlashGold: '#F6E7B4',
} as const;

export const MOTION_MS = {
  micro: 120,
  ui: 240,
  panel: 320,
  reducedFade: 200,
  unfold: 400,
  flightMin: 1800,
  flightMax: 3500,
  briskMax: 900,
  interruptMax: 250,
} as const;

export const EASING = {
  standard: [0.22, 1, 0.36, 1] as const,
  cinematic: [0.65, 0, 0.35, 1] as const,
  settle: [0.16, 1, 0.3, 1] as const,
} as const;

export const SPACING = [4, 8, 12, 16, 24, 32, 48, 64, 96] as const;
