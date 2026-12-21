import { describe, expect, it } from 'vitest';
import { BUDGETS, QUALITY_TIERS, WORLD_CONFIG } from '@/core/config';
import {
  buildRoadNetworkGeometry,
  buildTerrainGeometry,
  buildVegetationTransforms,
  sampleTerrainHeight,
} from '@/world/generators/terrain';

describe('Overworld deterministic terrain, roads, and vegetation (Section 8.8 & 22.2)', () => {
  it('produces identical heights for identical coordinates and anchors Crown Tor around 140', () => {
    expect(sampleTerrainHeight(0, 0)).toBeCloseTo(
      WORLD_CONFIG.crownTorPlateauHeight,
      0,
    );
    expect(sampleTerrainHeight(-340, -640)).toBe(
      sampleTerrainHeight(-340, -640),
    );
    expect(sampleTerrainHeight(110, -60)).toBeGreaterThanOrEqual(135);
    expect(sampleTerrainHeight(-505, 235)).toBeLessThan(0);
    expect(sampleTerrainHeight(1150, 1150)).toBeLessThan(0);
  });

  it('builds terrain geometry within Overworld triangle budgets for Tiers 1, 2, and 3', () => {
    for (const tier of [1, 2, 3] as const) {
      const geom = buildTerrainGeometry(tier);
      const index = geom.getIndex();
      expect(index).not.toBeNull();
      const triangles = (index?.count ?? 0) / 3;
      expect(triangles).toBeGreaterThan(0);
      expect(triangles).toBeLessThanOrEqual(BUDGETS.overworldTriangles[tier]);
      geom.dispose();
    }
  });

  it('builds continuous draped roads and tier-capped instanced vegetation', () => {
    const roadGeom = buildRoadNetworkGeometry();
    expect(roadGeom.getAttribute('position').count).toBeGreaterThan(100);
    roadGeom.dispose();

    for (const tier of [1, 2, 3] as const) {
      const veg = buildVegetationTransforms(tier);
      expect(veg.treeCount + veg.rockCount).toBeLessThanOrEqual(
        QUALITY_TIERS[tier].maxInstances,
      );
      expect(veg.treeCount).toBeGreaterThan(0);
    }
  });
});
