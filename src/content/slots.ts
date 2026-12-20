import { WORLD_CONFIG } from '../core/config';
import {
  type LandmarkArchetype,
  type RegionData,
  type SlotData,
} from './schemas';

export interface LandmarkInput {
  readonly slug: string;
  readonly region: string;
  readonly archetype: LandmarkArchetype;
  readonly slot?: string;
  readonly accent?: string;
}

export interface PlacedLandmark {
  readonly slug: string;
  readonly region: string;
  readonly archetype: LandmarkArchetype;
  readonly slotId: string;
  readonly position: { readonly x: number; readonly z: number };
  readonly accent: string;
  readonly placementSource: 'pinned' | 'region-slot' | 'frontier';
  readonly clusterId?: string;
}

export interface SlotResolutionResult {
  readonly placements: PlacedLandmark[];
  readonly settlements: Array<{
    readonly id: string;
    readonly region: string;
    readonly position: { readonly x: number; readonly z: number };
    readonly projectSlugs: string[];
  }>;
  readonly errors: string[];
}

function hashSlug(slug: string): number {
  let hash = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    hash ^= slug.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function regionCenter(direction: string): { x: number; z: number } {
  const normalized = direction.toLowerCase();
  if (normalized.includes('south-east') || normalized.includes('southeast')) {
    return { x: 520, z: 540 };
  }
  if (normalized.includes('north')) {
    return { x: 0, z: -640 };
  }
  if (normalized.includes('south')) {
    return { x: -240, z: 720 };
  }
  if (normalized.includes('west')) {
    return { x: -680, z: 0 };
  }
  if (normalized.includes('east')) {
    return { x: 640, z: 0 };
  }
  return { x: 300, z: 300 };
}

function frontierPositionFor(
  slug: string,
  region: RegionData,
  occupied: Array<{ x: number; z: number }>,
): { x: number; z: number } {
  const center = regionCenter(region.direction);
  let seed = hashSlug(`${region.id}:${slug}`);

  for (let attempt = 0; attempt < 48; attempt++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const angle = ((seed & 0xffff) / 0xffff) * Math.PI * 2;
    const radius = 140 + ((seed >>> 16) / 0xffff) * 240;
    const x = Math.max(
      -WORLD_CONFIG.panBound,
      Math.min(
        WORLD_CONFIG.panBound,
        Math.round(center.x + Math.cos(angle) * radius),
      ),
    );
    const z = Math.max(
      -WORLD_CONFIG.panBound,
      Math.min(
        WORLD_CONFIG.panBound,
        Math.round(center.z + Math.sin(angle) * radius),
      ),
    );

    const tooClose = occupied.some(
      (pt) => Math.hypot(pt.x - x, pt.z - z) < 120,
    );
    if (!tooClose) {
      return { x, z };
    }
  }

  return {
    x: Math.max(
      -WORLD_CONFIG.panBound,
      Math.min(WORLD_CONFIG.panBound, center.x),
    ),
    z: Math.max(
      -WORLD_CONFIG.panBound,
      Math.min(WORLD_CONFIG.panBound, center.z),
    ),
  };
}

/**
 * Resolves landmark slots deterministically at build time (Blueprint Section 10.4).
 * 1. Pinned slot if declared and unused.
 * 2. Next free pre-authored slot in the region.
 * 3. Deterministic seeded frontier position within the region bounds.
 * Regions exceeding maxLandmarksPerRegion (8) group excess entries into a settlement.
 */
export function resolveProjectSlots(
  projects: readonly LandmarkInput[],
  regions: readonly RegionData[],
  slots: readonly SlotData[],
): SlotResolutionResult {
  const errors: string[] = [];
  const regionMap = new Map<string, RegionData>();
  for (const region of regions) {
    if (regionMap.has(region.id)) {
      errors.push(`Duplicate region id "${region.id}" in world/regions.yaml.`);
      continue;
    }
    regionMap.set(region.id, region);
  }
  const slotMap = new Map<string, SlotData>();

  for (const slot of slots) {
    if (slotMap.has(slot.id)) {
      errors.push(`Duplicate slot id "${slot.id}" in world/slots.yaml.`);
      continue;
    }
    if (!regionMap.has(slot.region)) {
      errors.push(
        `Slot "${slot.id}" references unknown region "${slot.region}".`,
      );
      continue;
    }
    slotMap.set(slot.id, slot);
  }

  const usedSlots = new Set<string>();
  const occupiedPositions: Array<{ x: number; z: number }> = [];
  const placements: PlacedLandmark[] = [];

  for (const project of projects) {
    const region = regionMap.get(project.region);
    if (!region) {
      errors.push(
        `Project "${project.slug}" references unknown region "${project.region}".`,
      );
      continue;
    }

    if (project.slot) {
      const targetSlot = slotMap.get(project.slot);
      if (!targetSlot) {
        errors.push(
          `Project "${project.slug}" references unknown slot "${project.slot}".`,
        );
        continue;
      }
      if (targetSlot.region !== project.region) {
        errors.push(
          `Project "${project.slug}" requests slot "${project.slot}" in region "${targetSlot.region}", not "${project.region}".`,
        );
        continue;
      }
      if (usedSlots.has(targetSlot.id)) {
        errors.push(
          `Duplicate slot assignment: "${targetSlot.id}" is assigned to multiple projects (including "${project.slug}").`,
        );
        continue;
      }

      usedSlots.add(targetSlot.id);
      occupiedPositions.push(targetSlot.position);
      placements.push({
        slug: project.slug,
        region: project.region,
        archetype: project.archetype,
        slotId: targetSlot.id,
        position: targetSlot.position,
        accent: project.accent ?? region.colour,
        placementSource: 'pinned',
      });
    }
  }

  for (const project of projects) {
    if (project.slot) {
      continue;
    }
    const region = regionMap.get(project.region);
    if (!region) {
      continue;
    }

    const nextSlot = slots.find(
      (s) => s.region === project.region && !usedSlots.has(s.id),
    );

    if (nextSlot) {
      usedSlots.add(nextSlot.id);
      occupiedPositions.push(nextSlot.position);
      placements.push({
        slug: project.slug,
        region: project.region,
        archetype: project.archetype,
        slotId: nextSlot.id,
        position: nextSlot.position,
        accent: project.accent ?? region.colour,
        placementSource: 'region-slot',
      });
    } else {
      const frontierPos = frontierPositionFor(
        project.slug,
        region,
        occupiedPositions,
      );
      occupiedPositions.push(frontierPos);
      placements.push({
        slug: project.slug,
        region: project.region,
        archetype: project.archetype,
        slotId: `${project.region}-frontier-${project.slug}`,
        position: frontierPos,
        accent: project.accent ?? region.colour,
        placementSource: 'frontier',
      });
    }
  }

  // Group excess landmarks (> 8 per region) into a settlement cluster.
  const perRegion = new Map<string, PlacedLandmark[]>();
  for (const placed of placements) {
    const bucket = perRegion.get(placed.region) ?? [];
    bucket.push(placed);
    perRegion.set(placed.region, bucket);
  }

  const finalPlacements: PlacedLandmark[] = [];
  const settlements: SlotResolutionResult['settlements'] = [];

  for (const [regionId, list] of perRegion) {
    if (list.length <= WORLD_CONFIG.maxLandmarksPerRegion) {
      finalPlacements.push(...list);
      continue;
    }

    const primary = list.slice(0, WORLD_CONFIG.maxLandmarksPerRegion - 1);
    const overflow = list.slice(WORLD_CONFIG.maxLandmarksPerRegion - 1);
    const anchor = overflow[0]!;
    const settlementId = `${regionId}-settlement`;

    finalPlacements.push(...primary);
    for (const item of overflow) {
      finalPlacements.push({
        ...item,
        position: anchor.position,
        clusterId: settlementId,
      });
    }
    settlements.push({
      id: settlementId,
      region: regionId,
      position: anchor.position,
      projectSlugs: overflow.map((item) => item.slug),
    });
  }

  return { placements: finalPlacements, settlements, errors };
}
