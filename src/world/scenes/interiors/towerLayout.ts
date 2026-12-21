import type { AboutChapter } from '@/core/config';
import type { InteriorKind } from '@/world/engine/interiorPrefetch';

export const TOWER_CHAMBER_META: Record<
  AboutChapter,
  { readonly title: string; readonly floorLabel: string }
> = {
  story: { title: 'Story', floorLabel: 'Hearth & Origin' },
  education: { title: 'Education', floorLabel: 'Scholar Hall' },
  skills: { title: 'Skills', floorLabel: 'Armory of Craft' },
  experience: { title: 'Experience', floorLabel: 'Watch & Service' },
  journey: { title: 'Journey', floorLabel: 'High Stair' },
  resume: { title: 'Resume', floorLabel: 'The Lantern' },
};

export interface TowerChamberPlacement {
  readonly chapter: AboutChapter;
  readonly index: number;
  readonly label: string;
  readonly angle: number;
  readonly y: number;
  readonly x: number;
  readonly z: number;
}

export function getTowerPoseAtProgress(progress: number): {
  angle: number;
  y: number;
} {
  const clamped = Math.max(0, Math.min(1, progress));
  const angle = 0.6 + clamped * Math.PI * 2.5;
  const y = 10 + clamped * 44;
  return { angle, y };
}

export function buildTowerChamberPlacements(
  chapters: readonly AboutChapter[],
): readonly TowerChamberPlacement[] {
  const count = chapters.length;
  return chapters.map((chapter, index) => {
    const progress = count > 1 ? index / (count - 1) : 0;
    const { angle, y } = getTowerPoseAtProgress(progress);
    const meta = TOWER_CHAMBER_META[chapter];
    return {
      chapter,
      index,
      label: `Chamber ${index + 1} · ${meta.title}`,
      angle,
      y,
      x: Math.cos(angle) * 13.8,
      z: Math.sin(angle) * 13.8,
    };
  });
}

export function getTowerCameraPose(progress: number): {
  position: readonly [number, number, number];
  target: readonly [number, number, number];
} {
  const { angle, y } = getTowerPoseAtProgress(progress);
  const camAngle = angle - 1.45;
  return {
    position: [Math.cos(camAngle) * 23.5, y + 3.2, Math.sin(camAngle) * 23.5],
    target: [Math.cos(angle - 0.5) * 4.5, y - 0.5, Math.sin(angle - 0.5) * 4.5],
  };
}

export function getInteriorInitialVantage(
  interior: InteriorKind,
  railProgress: number,
): {
  position: readonly [number, number, number];
  target: readonly [number, number, number];
  fov: number;
} {
  switch (interior) {
    case 'tower':
      return { ...getTowerCameraPose(railProgress), fov: 56 };
    case 'rookery':
      return {
        position: [0, 7.2, 9.5],
        target: [0, 5.2, -6],
        fov: 46,
      };
    case 'archive':
    case 'banner-hall': {
      const zSpan = 34 - Math.max(0, Math.min(1, railProgress)) * 68;
      return {
        position: [0, 8.5, zSpan],
        target: [0, 8.0, zSpan - 18],
        fov: 46,
      };
    }
  }
}
