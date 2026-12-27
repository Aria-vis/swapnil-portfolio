import * as THREE from 'three';
export {
  mapLocationToInterior,
  mapRouteToInteriorKind,
  prefetchInteriorChunk,
  type InteriorKind,
} from './interiorPrefetch';

export interface ResidencyTelemetry {
  activeInterior: string | null;
  mountCount: number;
  disposeCount: number;
  lastDisposedTextures: number;
  lastDisposedGeometries: number;
}

function disposeMaterialAndOwnedMaps(
  mat: THREE.Material,
  disposedTextures: Set<THREE.Texture>,
): void {
  const rec = mat as unknown as Record<string, unknown>;
  for (const key of [
    'map',
    'bumpMap',
    'roughnessMap',
    'metalnessMap',
    'normalMap',
    'emissiveMap',
    'alphaMap',
  ]) {
    const tex = rec[key];
    if (tex instanceof THREE.Texture && !disposedTextures.has(tex)) {
      disposedTextures.add(tex);
      tex.dispose();
    }
  }
  mat.dispose();
}

/**
 * Deeply disposes all geometries, materials, and texture maps inside an Object3D subtree
 * so repeated interior mount/unmount cycles leak 0 GPU resources (Section 22.6).
 */
export function disposeObject3DTree(root: THREE.Object3D): {
  geometries: number;
  materials: number;
  textures: number;
} {
  if (
    !root ||
    typeof (root as { traverse?: unknown }).traverse !== 'function'
  ) {
    return { geometries: 0, materials: 0, textures: 0 };
  }
  const disposedGeoms = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();
  const disposedTex = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const renderable = obj as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (
      renderable.geometry instanceof THREE.BufferGeometry &&
      !disposedGeoms.has(renderable.geometry)
    ) {
      disposedGeoms.add(renderable.geometry);
      renderable.geometry.dispose();
    }
    if (Array.isArray(renderable.material)) {
      for (const m of renderable.material) {
        if (!disposedMats.has(m)) {
          disposedMats.add(m);
          disposeMaterialAndOwnedMaps(m, disposedTex);
        }
      }
    } else if (
      renderable.material instanceof THREE.Material &&
      !disposedMats.has(renderable.material)
    ) {
      disposedMats.add(renderable.material);
      disposeMaterialAndOwnedMaps(renderable.material, disposedTex);
    }
  });

  return {
    geometries: disposedGeoms.size,
    materials: disposedMats.size,
    textures: disposedTex.size,
  };
}
