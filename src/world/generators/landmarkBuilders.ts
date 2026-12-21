import * as THREE from 'three';
import { type LandmarkArchetype } from '@/content/schemas';
import { hashString, mulberry32 } from './seededRandom';

export interface LandmarkGeometryBundle {
  readonly stoneGeom: THREE.BufferGeometry;
  readonly roofGeom: THREE.BufferGeometry;
  readonly accentGeom: THREE.BufferGeometry;
  readonly pennantGeom: THREE.BufferGeometry;
  readonly totalTriangles: number;
  readonly hitRadius: number;
  readonly hitHeight: number;
}

interface BoxPart {
  type: 'box';
  w: number;
  h: number;
  d: number;
  x: number;
  y: number;
  z: number;
  ry?: number;
  rz?: number;
}

interface CylPart {
  type: 'cyl';
  rt: number;
  rb: number;
  h: number;
  radialSegments: number;
  x: number;
  y: number;
  z: number;
  rx?: number;
  rz?: number;
}

type ModulePart = BoxPart | CylPart;

function transformAndCollect(
  geom: THREE.BufferGeometry,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0,
): THREE.BufferGeometry {
  const mat = new THREE.Matrix4();
  const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  mat.compose(new THREE.Vector3(x, y, z), quat, new THREE.Vector3(1, 1, 1));
  geom.applyMatrix4(mat);
  return geom;
}

function mergeModuleParts(parts: readonly ModulePart[]): THREE.BufferGeometry {
  const nonIndexedParts: THREE.BufferGeometry[] = [];
  for (const p of parts) {
    let raw: THREE.BufferGeometry;
    if (p.type === 'box') {
      raw = new THREE.BoxGeometry(p.w, p.h, p.d);
      transformAndCollect(raw, p.x, p.y, p.z, 0, p.ry ?? 0, p.rz ?? 0);
    } else {
      raw = new THREE.CylinderGeometry(p.rt, p.rb, p.h, p.radialSegments, 1);
      transformAndCollect(raw, p.x, p.y, p.z, p.rx ?? 0, 0, p.rz ?? 0);
    }
    const g = raw.index ? raw.toNonIndexed() : raw;
    if (raw.index) {
      raw.dispose();
    }
    nonIndexedParts.push(g);
  }

  let totalVerts = 0;
  for (const g of nonIndexedParts) {
    totalVerts += g.getAttribute('position').count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  let offset = 0;

  for (const g of nonIndexedParts) {
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    const norm = g.getAttribute('normal') as THREE.BufferAttribute;
    positions.set(pos.array as Float32Array, offset * 3);
    normals.set(norm.array as Float32Array, offset * 3);
    offset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.computeBoundingSphere();
  return merged;
}

function countTriangles(geom: THREE.BufferGeometry): number {
  const idx = geom.getIndex();
  if (idx) {
    return idx.count / 3;
  }
  const pos = geom.getAttribute('position');
  return pos ? pos.count / 3 : 0;
}

/**
 * Parametric procedural builder for all 10 Ariaros landmark archetypes (Section 10.4).
 * Seeded deterministically by slug and bounded strictly under 3,000 (Low LOD) / 6,000 tris.
 */
export function buildLandmarkArchetype(
  archetype: LandmarkArchetype,
  slug: string,
  lowDetail: boolean,
): LandmarkGeometryBundle {
  const rand = mulberry32(hashString(`${archetype}:${slug}`));
  const segs = lowDetail ? 6 : 10;
  const heightScale = 0.92 + rand() * 0.22;

  const stone: ModulePart[] = [
    // Foundation plinth anchored deep enough (-3..+2) to handle gentle terrain slope cleanly
    {
      type: 'cyl',
      rt: 18,
      rb: 21,
      h: 6,
      radialSegments: segs,
      x: 0,
      y: 0,
      z: 0,
    },
  ];
  const roof: ModulePart[] = [];
  const accent: ModulePart[] = [];
  let flagX = 0;
  let flagY = 34 * heightScale;
  let flagZ = 0;

  switch (archetype) {
    case 'watchtower': {
      const h = 34 * heightScale;
      stone.push(
        { type: 'box', w: 12, h, d: 12, x: 0, y: h / 2 + 2, z: 0 },
        { type: 'box', w: 15, h: 4, d: 15, x: 0, y: h + 3, z: 0 },
        { type: 'box', w: 7, h: 12, d: 9, x: 9, y: 8, z: 2 },
      );
      roof.push({
        type: 'cyl',
        rt: 0.4,
        rb: 11,
        h: 11,
        radialSegments: 4,
        x: 0,
        y: h + 10.5,
        z: 0,
      });
      accent.push({
        type: 'cyl',
        rt: 0.5,
        rb: 0.8,
        h: 8,
        radialSegments: 5,
        x: 0,
        y: h + 19,
        z: 0,
      });
      flagX = 0;
      flagY = h + 21;
      break;
    }
    case 'observatory': {
      const h = 24 * heightScale;
      stone.push(
        {
          type: 'cyl',
          rt: 10,
          rb: 11.5,
          h,
          radialSegments: segs,
          x: 0,
          y: h / 2 + 2,
          z: 0,
        },
        { type: 'box', w: 10, h: 14, d: 12, x: -11, y: 9, z: 0 },
      );
      roof.push({
        type: 'cyl',
        rt: 5,
        rb: 10.8,
        h: 9,
        radialSegments: segs,
        x: 0,
        y: h + 6.5,
        z: 0,
      });
      accent.push(
        {
          type: 'cyl',
          rt: 1.4,
          rb: 2.0,
          h: 16,
          radialSegments: 6,
          x: 3,
          y: h + 10,
          z: 5,
          rx: 0.9,
          rz: -0.4,
        },
        {
          type: 'cyl',
          rt: 10.8,
          rb: 10.8,
          h: 1.4,
          radialSegments: segs,
          x: 0,
          y: h + 2.5,
          z: 0,
        },
      );
      flagX = -11;
      flagY = 22;
      break;
    }
    case 'forge': {
      const h = 15 * heightScale;
      stone.push(
        { type: 'box', w: 20, h, d: 15, x: 0, y: h / 2 + 2, z: 0 },
        {
          type: 'box',
          w: 7,
          h: 30 * heightScale,
          d: 7,
          x: -7,
          y: 15 * heightScale + 2,
          z: -4,
        },
      );
      roof.push({
        type: 'box',
        w: 22,
        h: 6,
        d: 17,
        x: 0,
        y: h + 4,
        z: 0,
        rz: 0.08,
      });
      accent.push(
        { type: 'box', w: 4, h: 4, d: 2, x: 4, y: 7, z: 7.8 },
        {
          type: 'cyl',
          rt: 1.6,
          rb: 2.2,
          h: 3,
          radialSegments: 6,
          x: -7,
          y: 30 * heightScale + 3,
          z: -4,
        },
      );
      flagX = 8;
      flagY = h + 11;
      break;
    }
    case 'waterwheel-mill': {
      const h = 18 * heightScale;
      stone.push(
        { type: 'box', w: 18, h, d: 13, x: -2, y: h / 2 + 2, z: 0 },
        { type: 'box', w: 8, h: 6, d: 16, x: 10, y: 4, z: 0 },
      );
      roof.push({
        type: 'cyl',
        rt: 1,
        rb: 12,
        h: 9,
        radialSegments: 4,
        x: -2,
        y: h + 6.5,
        z: 0,
      });
      accent.push({
        type: 'cyl',
        rt: 8.5,
        rb: 8.5,
        h: 2.4,
        radialSegments: 10,
        x: 8,
        y: 10,
        z: 0,
        rz: Math.PI / 2,
      });
      flagX = -2;
      flagY = h + 13;
      break;
    }
    case 'lighthouse-harbour': {
      const h = 38 * heightScale;
      stone.push(
        {
          type: 'cyl',
          rt: 5.5,
          rb: 9,
          h,
          radialSegments: segs,
          x: -4,
          y: h / 2 + 2,
          z: -3,
        },
        { type: 'box', w: 18, h: 4, d: 10, x: 6, y: 3.5, z: 5 },
      );
      roof.push({
        type: 'cyl',
        rt: 0.4,
        rb: 6.5,
        h: 7,
        radialSegments: segs,
        x: -4,
        y: h + 9,
        z: -3,
      });
      accent.push({
        type: 'cyl',
        rt: 4.2,
        rb: 4.2,
        h: 5.5,
        radialSegments: 8,
        x: -4,
        y: h + 4.5,
        z: -3,
      });
      flagX = 11;
      flagY = 12;
      flagZ = 5;
      break;
    }
    case 'bridge-fortress': {
      const h = 24 * heightScale;
      stone.push(
        { type: 'box', w: 9, h, d: 10, x: -11, y: h / 2 + 2, z: 0 },
        { type: 'box', w: 9, h, d: 10, x: 11, y: h / 2 + 2, z: 0 },
        { type: 'box', w: 28, h: 5, d: 9, x: 0, y: 12, z: 0 },
      );
      roof.push(
        {
          type: 'cyl',
          rt: 0.4,
          rb: 7.5,
          h: 8,
          radialSegments: 4,
          x: -11,
          y: h + 6,
          z: 0,
        },
        {
          type: 'cyl',
          rt: 0.4,
          rb: 7.5,
          h: 8,
          radialSegments: 4,
          x: 11,
          y: h + 6,
          z: 0,
        },
      );
      accent.push({ type: 'box', w: 8, h: 7, d: 1.5, x: 0, y: 6, z: 4.8 });
      flagX = -11;
      flagY = h + 13;
      break;
    }
    case 'walled-hamlet': {
      stone.push(
        { type: 'box', w: 26, h: 8, d: 2, x: 0, y: 6, z: 12 },
        { type: 'box', w: 26, h: 8, d: 2, x: 0, y: 6, z: -12 },
        { type: 'box', w: 2, h: 8, d: 26, x: -12, y: 6, z: 0 },
        { type: 'box', w: 2, h: 8, d: 26, x: 12, y: 6, z: 0 },
        { type: 'box', w: 10, h: 14, d: 10, x: -3, y: 9, z: -3 },
        { type: 'box', w: 8, h: 10, d: 8, x: 6, y: 7, z: 5 },
      );
      roof.push(
        {
          type: 'cyl',
          rt: 0.4,
          rb: 8,
          h: 7,
          radialSegments: 4,
          x: -3,
          y: 19,
          z: -3,
        },
        {
          type: 'cyl',
          rt: 0.4,
          rb: 6.5,
          h: 6,
          radialSegments: 4,
          x: 6,
          y: 15,
          z: 5,
        },
      );
      accent.push({ type: 'box', w: 6, h: 6, d: 3, x: 0, y: 6, z: 12.6 });
      flagX = -3;
      flagY = 26;
      flagZ = -3;
      break;
    }
    case 'ruined-abbey': {
      const h = 28 * heightScale;
      stone.push(
        { type: 'box', w: 5, h, d: 18, x: -8, y: h / 2 + 2, z: 0 },
        { type: 'box', w: 5, h: h * 0.72, d: 16, x: 8, y: h * 0.36 + 2, z: 1 },
        { type: 'box', w: 18, h: 7, d: 5, x: 0, y: 18, z: -6 },
      );
      roof.push({
        type: 'box',
        w: 6,
        h: 4,
        d: 9,
        x: -8,
        y: h + 3,
        z: -3,
        rz: 0.25,
      });
      accent.push({
        type: 'cyl',
        rt: 2.5,
        rb: 3,
        h: 4,
        radialSegments: 6,
        x: 0,
        y: 5,
        z: 3,
      });
      flagX = -8;
      flagY = h + 9;
      break;
    }
    case 'windmill-grange': {
      const h = 26 * heightScale;
      stone.push(
        {
          type: 'cyl',
          rt: 6,
          rb: 9.5,
          h,
          radialSegments: segs,
          x: 0,
          y: h / 2 + 2,
          z: 0,
        },
        { type: 'box', w: 14, h: 9, d: 12, x: -10, y: 6.5, z: 4 },
      );
      roof.push({
        type: 'cyl',
        rt: 0.4,
        rb: 7.5,
        h: 7,
        radialSegments: segs,
        x: 0,
        y: h + 5.5,
        z: 0,
      });
      // Cross sail blades in accent group
      accent.push(
        {
          type: 'box',
          w: 22,
          h: 2.4,
          d: 0.8,
          x: 0,
          y: h - 3,
          z: 7.5,
          rz: 0.45,
        },
        {
          type: 'box',
          w: 2.4,
          h: 22,
          d: 0.8,
          x: 0,
          y: h - 3,
          z: 7.5,
          rz: 0.45,
        },
      );
      flagX = -10;
      flagY = 18;
      flagZ = 4;
      break;
    }
    case 'shipyard': {
      stone.push(
        { type: 'box', w: 24, h: 4, d: 14, x: 0, y: 3.5, z: 0 },
        { type: 'box', w: 7, h: 20, d: 8, x: -9, y: 12, z: -4 },
      );
      // Timber drydock hull & gantry crane
      roof.push(
        { type: 'box', w: 16, h: 6, d: 7, x: 3, y: 7, z: 2, ry: 0.14 },
        { type: 'box', w: 14, h: 2, d: 2, x: -2, y: 24, z: 1, rz: 0.25 },
      );
      accent.push({
        type: 'cyl',
        rt: 0.6,
        rb: 0.8,
        h: 16,
        radialSegments: 6,
        x: 3,
        y: 16,
        z: 2,
      });
      flagX = 3;
      flagY = 26;
      flagZ = 2;
      break;
    }
  }

  const stoneGeom = mergeModuleParts(stone);
  const roofGeom =
    roof.length > 0
      ? mergeModuleParts(roof)
      : mergeModuleParts([{ type: 'box', w: 4, h: 2, d: 4, x: 0, y: 4, z: 0 }]);
  const accentGeom =
    accent.length > 0
      ? mergeModuleParts(accent)
      : mergeModuleParts([{ type: 'box', w: 2, h: 2, d: 2, x: 0, y: 5, z: 0 }]);

  // Triangular tapered banner pennant mounted above landmark
  const pennantGeom = new THREE.ConeGeometry(2.8, 9, 4, 1);
  pennantGeom.rotateZ(Math.PI / 2);
  pennantGeom.translate(flagX + 4.5, flagY, flagZ);

  const totalTriangles =
    countTriangles(stoneGeom) +
    countTriangles(roofGeom) +
    countTriangles(accentGeom) +
    countTriangles(pennantGeom);

  return {
    stoneGeom,
    roofGeom,
    accentGeom,
    pennantGeom,
    totalTriangles,
    hitRadius: 24,
    hitHeight: 46,
  };
}

export function disposeLandmarkBundle(bundle: LandmarkGeometryBundle): void {
  bundle.stoneGeom.dispose();
  bundle.roofGeom.dispose();
  bundle.accentGeom.dispose();
  bundle.pennantGeom.dispose();
}
