import { describe, expect, it } from 'vitest';
import { BUDGETS } from '@/core/config';
import {
  buildAllSigilGeometries,
  disposeSigilGeometries,
} from '@/three/intro/svgToShapes';
import {
  createEmberParticles,
  createSunburstMaterial,
  createTitlePlaqueMaterial,
} from '@/three/intro/sunburstShader';

describe('3D Intro Sigil geometry & shader assets (Sections 5.5 & 22)', () => {
  it('extrudes all Sigil layers cleanly under the 40,000 triangle budget', () => {
    const geoms = buildAllSigilGeometries();

    expect(geoms.totalTriangles).toBeGreaterThan(500);
    expect(geoms.totalTriangles).toBeLessThanOrEqual(BUDGETS.sigilTriangles);

    geoms.mountainGate.computeBoundingBox();
    const box = geoms.mountainGate.boundingBox;
    expect(box).not.toBeNull();
    expect(box?.isEmpty()).toBe(false);

    disposeSigilGeometries(geoms);
  });

  it('constructs volumetric sunburst, title forge, and ember buffers cleanly', () => {
    const sunburst = createSunburstMaterial();
    expect(sunburst.uniforms.uIntensity?.value).toBe(0);
    sunburst.dispose();

    const plaqueMat = createTitlePlaqueMaterial(null, null);
    expect(plaqueMat.uniforms.uForgeProgress?.value).toBe(0);
    plaqueMat.dispose();

    const embers = createEmberParticles(60);
    expect(embers.geometry.getAttribute('position').count).toBe(60);
    embers.geometry.dispose();
    embers.material.dispose();
  });
});
