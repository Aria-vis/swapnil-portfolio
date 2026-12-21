import * as THREE from 'three';
import { QUALITY_TIERS, WORLD_CONFIG, type QualityTier } from '@/core/config';
import { fbm2d, lerp, mulberry32, smoothstep } from './seededRandom';

export interface WorldPoint2D {
  readonly x: number;
  readonly z: number;
}

export interface RoadPathSpec {
  readonly id: string;
  readonly name: string;
  readonly width: number;
  readonly points: readonly WorldPoint2D[];
}

export const WORLD_LANDMARKS_COORDS = {
  citadel: { x: 0, z: 0 },
  tower: { x: 110, z: -60 },
  rookery: { x: -150, z: -330 },
  archive: { x: -620, z: 160 },
  bannerCourt: { x: 640, z: 120 },
  inkwaterLake: { x: -510, z: 230 },
} as const;

const ROADS: readonly RoadPathSpec[] = [
  {
    id: 'scribes-road',
    name: "Scribe's Road",
    width: 14,
    points: [
      { x: -75, z: 35 },
      { x: -210, z: 85 },
      { x: -395, z: 108 },
      { x: -545, z: 132 },
      { x: -620, z: 160 },
    ],
  },
  {
    id: 'heraldic-way',
    name: 'Heraldic Way',
    width: 16,
    points: [
      { x: 75, z: 25 },
      { x: 240, z: 58 },
      { x: 430, z: 90 },
      { x: 560, z: 112 },
      { x: 640, z: 120 },
    ],
  },
  {
    id: 'messengers-path',
    name: "Messenger's Path",
    width: 11,
    points: [
      { x: -25, z: -80 },
      { x: -68, z: -175 },
      { x: -115, z: -260 },
      { x: -150, z: -330 },
    ],
  },
  {
    id: 'chroniclers-stair',
    name: "Chronicler's Stair",
    width: 10,
    points: [
      { x: 55, z: -22 },
      { x: 85, z: -42 },
      { x: 110, z: -60 },
    ],
  },
];

export function getRoadDefinitions(): readonly RoadPathSpec[] {
  return ROADS;
}

function distanceToSegment2d(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const c1 = vx * wx + vz * wz;
  if (c1 <= 0) {
    return Math.hypot(px - ax, pz - az);
  }
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) {
    return Math.hypot(px - bx, pz - bz);
  }
  const b = c1 / c2;
  return Math.hypot(px - (ax + b * vx), pz - (az + b * vz));
}

export function distanceToNearestRoad(x: number, z: number): number {
  let minD = Infinity;
  for (const road of ROADS) {
    for (let i = 0; i < road.points.length - 1; i++) {
      const a = road.points[i]!;
      const b = road.points[i + 1]!;
      const d = distanceToSegment2d(x, z, a.x, a.z, b.x, b.z);
      if (d < minD) {
        minD = d;
      }
    }
  }
  return minD;
}

/**
 * Deterministic continent height function (Section 8.2 & 8.8).
 * Y up, playable area 2400x2400 centered on Crown Tor (0,0) at y=140.
 */
export function sampleTerrainHeight(x: number, z: number): number {
  const seed = WORLD_CONFIG.seed;
  const baseNoise = fbm2d(x * 0.0022 + 11.3, z * 0.0022 - 7.1, seed, 4);
  const detailNoise = fbm2d(x * 0.008 - 3.7, z * 0.008 + 5.9, seed + 41, 3);
  const ridgeRaw =
    1 - Math.abs(fbm2d(x * 0.0032, z * 0.0032, seed + 83, 3) * 2 - 1);

  // Base rolling continent elevation
  let h = 24 + baseNoise * 58 + detailNoise * 16;

  // Northern Aurelian Highlands (z < -260): alpine mountain peaks up to ~250
  const northWeight = smoothstep(-200, -780, z);
  const northCenterFalloff = 1 - smoothstep(750, 1080, Math.abs(x));
  h += northWeight * northCenterFalloff * (92 + ridgeRaw * 118);

  // Ashcrag Point coastal cliff (-150, -330): elevated plateau cliff
  const distRookery = Math.hypot(x + 150, z + 330);
  const rookeryCliff = 1 - smoothstep(55, 175, distRookery);
  h = lerp(h, 106, rookeryCliff * 0.85);

  // Ironwood (x < -250): undulating wooded hills
  const westWeight =
    smoothstep(-220, -820, x) * (1 - smoothstep(380, 680, Math.abs(z - 40)));
  h += westWeight * (18 + baseNoise * 32);

  // Gilt Plains (x > 260, z in [-380, 380]): gentle golden plains & Calderwick clearing
  const eastWeight = smoothstep(260, 720, x) * (1 - smoothstep(260, 560, z));
  h = lerp(h, 36 + baseNoise * 24 + detailNoise * 6, eastWeight * 0.72);

  // Tinker's Reach (x > 180, z > 280): rocky quarry ridges
  const seWeight = smoothstep(180, 520, x) * smoothstep(260, 580, z);
  h += seWeight * (26 + ridgeRaw * 46);

  // Saltglass Coast (z > 480): smooth slope toward sea level (y = 0)
  const southCoastWeight = smoothstep(420, 840, z);
  h = lerp(h, 7 + detailNoise * 8, southCoastWeight);

  // Outer continent island coastline shelving smoothly below sea level (y = 0)
  const radial = Math.hypot(x * 0.94, z * 0.98);
  const coastDrop = smoothstep(920, 1140, radial);
  h = lerp(h, -18, coastDrop);

  // Inkwater Lake carved basin around (-510, 230)
  const distLake = Math.hypot((x + 505) * 0.88, z - 235);
  const lakeMask = 1 - smoothstep(75, 165, distLake);
  h = lerp(h, -10, lakeMask);

  // Gentle terraced shelf for Archive of Inkwater at (-620, 160) overlooking lake
  const distArchive = Math.hypot(x + 620, z - 160);
  const archiveShelf = 1 - smoothstep(44, 110, distArchive);
  h = lerp(h, 30, archiveShelf);

  // Smooth flat market clearing for Banner Court at (640, 120)
  const distBanner = Math.hypot(x - 640, z - 120);
  const bannerShelf = 1 - smoothstep(55, 125, distBanner);
  h = lerp(h, 38, bannerShelf);

  // Crown Tor central plateau (y = 140) and Tower shoulder at (110, -60)
  const distOrigin = Math.hypot(x, z);
  const crownTorMask = 1 - smoothstep(82, 235, distOrigin);
  h = lerp(h, WORLD_CONFIG.crownTorPlateauHeight, crownTorMask);

  const distTower = Math.hypot(x - 110, z + 60);
  const towerShelf = 1 - smoothstep(32, 82, distTower);
  h = lerp(h, WORLD_CONFIG.crownTorPlateauHeight, towerShelf);

  // Subtle hero road terrace vantage around (-95, 138) so Realm foreground aligns naturally
  const distHeroTerrace = Math.hypot(x + 95, z - 138);
  const heroShelf = 1 - smoothstep(28, 72, distHeroTerrace);
  h = lerp(h, 132, heroShelf);

  return Math.max(WORLD_CONFIG.heightMin, Math.min(WORLD_CONFIG.heightMax, h));
}

const C_SNOW = new THREE.Color('#EDE6D6');
const C_ROCK = new THREE.Color('#564F47');
const C_BASALT = new THREE.Color('#35302A');
const C_FOREST = new THREE.Color('#3B4D2B');
const C_PLAINS = new THREE.Color('#A6833A');
const C_MOSS = new THREE.Color('#5E7A3A');
const C_SAND = new THREE.Color('#D4C198');
const C_ROAD_TINT = new THREE.Color('#6F5D48');

function vertexBiomeColor(
  x: number,
  z: number,
  h: number,
  slope: number,
  target: THREE.Color,
): void {
  // Start with regional blend
  const giltWeight =
    smoothstep(140, 540, x) * (1 - smoothstep(220, 520, Math.abs(z)));
  const quarryWeight = smoothstep(160, 480, x) * smoothstep(260, 560, z);
  const northWeight = smoothstep(-180, -680, z);

  target.copy(C_FOREST);
  target.lerp(C_MOSS, 0.35);
  target.lerp(C_PLAINS, giltWeight * 0.85);
  target.lerp(C_ROCK, quarryWeight * 0.55);

  if (h < 5.5) {
    target.lerp(C_SAND, 0.92);
  } else if (h < 14) {
    target.lerp(C_SAND, 1 - smoothstep(5.5, 14, h));
  }

  // Steep slopes show weathered basalt/granite
  const rockMask = smoothstep(0.32, 0.68, slope);
  target.lerp(C_ROCK, rockMask * 0.82);

  // High northern peaks get snow cap
  const snowMask = smoothstep(168, 225, h) * (0.35 + 0.65 * northWeight);
  target.lerp(C_SNOW, snowMask * (1 - rockMask * 0.5));

  // Subtle dark granite rim around Crown Tor
  const crownRim =
    smoothstep(75, 145, Math.hypot(x, z)) *
    (1 - smoothstep(145, 220, Math.hypot(x, z)));
  target.lerp(C_BASALT, crownRim * 0.45);

  // Slight path wear near roads
  const roadDist = distanceToNearestRoad(x, z);
  if (roadDist < 16) {
    target.lerp(C_ROAD_TINT, (1 - smoothstep(6, 16, roadDist)) * 0.55);
  }

  // Simple baked AO darkening in low coastal/valley troughs
  const ao = 0.72 + smoothstep(0, 140, h) * 0.28;
  target.multiplyScalar(ao);
}

/**
 * Builds deterministic Overworld height-field BufferGeometry with baked vertex colours
 * and biome ambient occlusion (Section 8.8 & 22.3).
 */
export function buildTerrainGeometry(tier: QualityTier): THREE.BufferGeometry {
  const segments = Math.max(64, QUALITY_TIERS[tier].terrainSegments);
  const geom = new THREE.PlaneGeometry(
    WORLD_CONFIG.size,
    WORLD_CONFIG.size,
    segments,
    segments,
  );
  geom.rotateX(-Math.PI / 2);

  const posAttr = geom.getAttribute('position') as THREE.BufferAttribute;
  const count = posAttr.count;
  const stride = segments + 1;
  const cellSpan = (WORLD_CONFIG.size / segments) * 2.2;
  const colors = new Float32Array(count * 3);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, sampleTerrainHeight(x, z));
  }

  for (let row = 0; row <= segments; row++) {
    const rPrev = Math.max(0, row - 1);
    const rNext = Math.min(segments, row + 1);
    for (let col = 0; col <= segments; col++) {
      const cPrev = Math.max(0, col - 1);
      const cNext = Math.min(segments, col + 1);
      const i = row * stride + col;
      const h = posAttr.getY(i);
      const hx =
        posAttr.getY(row * stride + cNext) - posAttr.getY(row * stride + cPrev);
      const hz =
        posAttr.getY(rNext * stride + col) - posAttr.getY(rPrev * stride + col);
      const slope = Math.min(1, Math.hypot(hx, hz) / cellSpan);

      vertexBiomeColor(posAttr.getX(i), posAttr.getZ(i), h, slope, tmpColor);
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Merges all road spine ribbons into one draped BufferGeometry (1 draw call).
 */
export function buildRoadNetworkGeometry(): THREE.BufferGeometry {
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let vertexOffset = 0;

  for (const road of ROADS) {
    const curvePts = road.points.map(
      (p) => new THREE.Vector3(p.x, sampleTerrainHeight(p.x, p.z), p.z),
    );
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const steps = 42;
    const halfW = road.width * 0.5;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const sideX = -tan.z;
      const sideZ = tan.x;
      const len = Math.hypot(sideX, sideZ) || 1;
      const nx = (sideX / len) * halfW;
      const nz = (sideZ / len) * halfW;

      const lx = pt.x - nx;
      const lz = pt.z - nz;
      const rx = pt.x + nx;
      const rz = pt.z + nz;

      vertices.push(
        lx,
        sampleTerrainHeight(lx, lz) + 0.55,
        lz,
        rx,
        sampleTerrainHeight(rx, rz) + 0.55,
        rz,
      );
      uvs.push(0, t * 12, 1, t * 12);

      if (i < steps) {
        const a = vertexOffset + i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }
    vertexOffset += (steps + 1) * 2;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export interface InstancedTransforms {
  readonly trees: Float32Array;
  readonly rocks: Float32Array;
  readonly treeCount: number;
  readonly rockCount: number;
}

/**
 * Generates deterministic seeded transforms for instanced conifers and rocks,
 * strictly within tier counts and excluded from roads, Crown Tor, water, and slots.
 */
export function buildVegetationTransforms(
  tier: QualityTier,
  excludeCenters: readonly WorldPoint2D[] = [],
): InstancedTransforms {
  const maxInstances = QUALITY_TIERS[tier].maxInstances;
  if (maxInstances === 0) {
    return {
      trees: new Float32Array(0),
      rocks: new Float32Array(0),
      treeCount: 0,
      rockCount: 0,
    };
  }

  const targetTrees = Math.min(2200, Math.floor(maxInstances * 0.65));
  const targetRocks = Math.min(1100, maxInstances - targetTrees);

  const rand = mulberry32(WORLD_CONFIG.seed ^ 0x9e3779b9);
  const treeMatrices = new Float32Array(targetTrees * 16);
  const rockMatrices = new Float32Array(targetRocks * 16);

  const dummy = new THREE.Object3D();
  const excluded: WorldPoint2D[] = [
    WORLD_LANDMARKS_COORDS.citadel,
    WORLD_LANDMARKS_COORDS.tower,
    WORLD_LANDMARKS_COORDS.rookery,
    WORLD_LANDMARKS_COORDS.archive,
    WORLD_LANDMARKS_COORDS.bannerCourt,
    WORLD_LANDMARKS_COORDS.inkwaterLake,
    ...excludeCenters,
  ];

  let treeCount = 0;
  let rockCount = 0;
  const maxAttempts = (targetTrees + targetRocks) * 6;

  for (
    let attempt = 0;
    attempt < maxAttempts &&
    (treeCount < targetTrees || rockCount < targetRocks);
    attempt++
  ) {
    const x = (rand() - 0.5) * 2040;
    const z = (rand() - 0.5) * 2040;

    if (distanceToNearestRoad(x, z) < 22) {
      continue;
    }
    if (Math.hypot(x, z) < 125) {
      continue;
    }
    if (excluded.some((p) => Math.hypot(p.x - x, p.z - z) < 42)) {
      continue;
    }

    const y = sampleTerrainHeight(x, z);
    if (y < 7) {
      continue;
    }

    // Prefer conifers in Ironwood (x < -120) and mid highlands; boulders higher or in Tinker's Reach
    const isIronwood = x < -140 && z > -420 && z < 520;
    const isQuarryOrHigh = y > 135 || (x > 160 && z > 240);

    if (treeCount < targetTrees && y < 155 && (isIronwood || rand() < 0.58)) {
      const scale = 0.85 + rand() * 0.95;
      dummy.position.set(x, y - 0.4, z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(scale, scale * (0.9 + rand() * 0.4), scale);
      dummy.updateMatrix();
      dummy.matrix.toArray(treeMatrices, treeCount * 16);
      treeCount++;
    } else if (rockCount < targetRocks && (isQuarryOrHigh || rand() < 0.55)) {
      const sx = 1.1 + rand() * 2.1;
      const sy = 0.7 + rand() * 1.4;
      const sz = 1.1 + rand() * 2.1;
      dummy.position.set(x, y - 0.35, z);
      dummy.rotation.set(rand() * 0.35, rand() * Math.PI * 2, rand() * 0.35);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      dummy.matrix.toArray(rockMatrices, rockCount * 16);
      rockCount++;
    }
  }

  return {
    trees: treeMatrices.slice(0, treeCount * 16),
    rocks: rockMatrices.slice(0, rockCount * 16),
    treeCount,
    rockCount,
  };
}

/**
 * Low-poly stylised conifer geometry (16 triangles/tree -> renders 2,000 trees in 1 draw call).
 */
export function createConiferGeometry(): THREE.BufferGeometry {
  const geom = new THREE.ConeGeometry(4.5, 16, 6, 1);
  geom.translate(0, 8, 0);
  geom.computeVertexNormals();
  return geom;
}

export function createBoulderGeometry(): THREE.BufferGeometry {
  const geom = new THREE.DodecahedronGeometry(2.4, 0);
  geom.computeVertexNormals();
  return geom;
}
