import { describe, expect, it } from 'vitest';
import { BUDGETS } from '@/core/config';
import { ARCHETYPES } from '@/content/schemas';
import {
  buildLandmarkArchetype,
  disposeLandmarkBundle,
} from '@/world/generators/landmarkBuilders';

describe('Parametric landmark builders & LOD budgets (Section 10.4 & 22.2)', () => {
  it('constructs all 10 archetypes within 3,000 (Low LOD) and 6,000 triangle budgets', () => {
    for (const archetype of ARCHETYPES) {
      const low = buildLandmarkArchetype(
        archetype,
        `sample-${archetype}`,
        true,
      );
      expect(low.totalTriangles).toBeGreaterThan(20);
      expect(low.totalTriangles).toBeLessThanOrEqual(
        BUDGETS.landmarkTrianglesLow,
      );
      disposeLandmarkBundle(low);

      const high = buildLandmarkArchetype(
        archetype,
        `sample-${archetype}`,
        false,
      );
      expect(high.totalTriangles).toBeGreaterThan(20);
      expect(high.totalTriangles).toBeLessThanOrEqual(
        BUDGETS.landmarkTrianglesHigh,
      );
      disposeLandmarkBundle(high);
    }
  });

  it('produces identical geometry metrics for identical archetype + slug seeds', () => {
    const a = buildLandmarkArchetype('observatory', 'alpha-project', false);
    const b = buildLandmarkArchetype('observatory', 'alpha-project', false);
    expect(a.totalTriangles).toBe(b.totalTriangles);
    disposeLandmarkBundle(a);
    disposeLandmarkBundle(b);
  });
});
