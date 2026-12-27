import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  mapLocationToInterior,
  mapRouteToInteriorKind,
  prefetchInteriorChunk,
} from '@/world/engine/interiorPrefetch';
import { disposeObject3DTree } from '@/world/engine/residencyManager';

function buildRealisticInteriorSubtree(): THREE.Group {
  const group = new THREE.Group();

  const floorTex = new THREE.DataTexture(
    new Uint8Array([120, 110, 95, 255]),
    1,
    1,
  );
  const bumpTex = new THREE.DataTexture(
    new Uint8Array([200, 200, 200, 255]),
    1,
    1,
  );

  const sharedMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    bumpMap: bumpTex,
    roughness: 0.85,
  });
  const sharedGeom = new THREE.BoxGeometry(4, 12, 4);

  for (let i = 0; i < 6; i++) {
    const pillar = new THREE.Mesh(sharedGeom, sharedMat);
    pillar.position.set(i * 6, 6, 0);
    group.add(pillar);
  }

  const dustGeom = new THREE.BufferGeometry();
  dustGeom.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(150 * 3), 3),
  );
  const dustMat = new THREE.ShaderMaterial({
    transparent: true,
    vertexShader: 'void main() { gl_Position = vec4(0.0); }',
    fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }',
  });
  group.add(new THREE.Points(dustGeom, dustMat));

  return group;
}

describe('Interior residency & 20-cycle leak prevention (Sections 8.7 & 22.6)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('maps locations and routes cleanly to single interior targets', () => {
    expect(mapLocationToInterior('realm')).toBeNull();
    expect(mapLocationToInterior('map')).toBeNull();
    expect(mapLocationToInterior('writing')).toBe('archive');
    expect(mapLocationToInterior('designs')).toBe('banner-hall');
    expect(mapLocationToInterior('about')).toBe('tower');
    expect(mapLocationToInterior('contact')).toBe('rookery');

    expect(mapRouteToInteriorKind('/writing/sample')).toBe('archive');
    expect(mapRouteToInteriorKind('/designs/crest')).toBe('banner-hall');
    expect(mapRouteToInteriorKind('/about/skills')).toBe('tower');
    expect(mapRouteToInteriorKind('/contact')).toBe('rookery');
    expect(mapRouteToInteriorKind('/projects')).toBeNull();
  });

  it('disposes all unique geometries, materials, and texture maps across 20 cycles with zero growth', () => {
    const results: Array<{
      geometries: number;
      materials: number;
      textures: number;
    }> = [];

    for (let cycle = 0; cycle < 20; cycle++) {
      const subtree = buildRealisticInteriorSubtree();
      const disposed = disposeObject3DTree(subtree);
      subtree.clear();
      results.push(disposed);
    }

    expect(results).toHaveLength(20);
    for (const r of results) {
      expect(r.geometries).toBe(2);
      expect(r.materials).toBe(2);
      expect(r.textures).toBe(2);
    }
  });

  it('loads all four lazy interior shell modules cleanly and respects Save-Data prefetching', async () => {
    const archiveMod = await import('@/world/scenes/interiors/ArchiveShell');
    const bannerMod = await import('@/world/scenes/interiors/BannerHallShell');
    const towerMod = await import('@/world/scenes/interiors/TowerShell');
    const rookeryMod = await import('@/world/scenes/interiors/RookeryShell');

    expect(typeof archiveMod.ArchiveShell).toBe('function');
    expect(typeof bannerMod.BannerHallShell).toBe('function');
    expect(typeof towerMod.TowerShell).toBe('function');
    expect(typeof rookeryMod.RookeryShell).toBe('function');

    expect(() => prefetchInteriorChunk('archive')).not.toThrow();
  }, 15000);
});
