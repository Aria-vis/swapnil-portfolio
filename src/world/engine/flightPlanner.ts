import * as THREE from 'three';
import { CAMERA_CONFIG, WORLD_CONFIG } from '@/core/config';
import { type TransitionStyle, type WorldLocation } from '@/core/stores';
import {
  WORLD_LANDMARKS_COORDS,
  sampleTerrainHeight,
} from '@/world/generators/terrain';

export interface CameraVantage {
  readonly position: readonly [number, number, number];
  readonly target: readonly [number, number, number];
  readonly fov: number;
}

export type FlightKind = 'cinematic' | 'brisk' | 'cut';

export interface FlightPlan {
  readonly kind: FlightKind;
  readonly durationSec: number;
  readonly positionCurve: THREE.CatmullRomCurve3;
  readonly targetCurve: THREE.CatmullRomCurve3;
  readonly endPosition: readonly [number, number, number];
  readonly endTarget: readonly [number, number, number];
  readonly targetFov: number;
}

export function getLocationVantage(location: WorldLocation): CameraVantage {
  switch (location) {
    case 'realm': {
      // Lower terrace road vantage aiming up toward Citadel sitting on right third (Section 9.3–9.4)
      const terraceY = sampleTerrainHeight(-95, 138);
      const citadelY = sampleTerrainHeight(0, 0);
      return {
        position: [-108, terraceY + 18, 152],
        target: [-14, citadelY + 26, -10],
        fov: CAMERA_CONFIG.heroFov,
      };
    }
    case 'map':
      return {
        position: [0, 760, 790],
        target: [0, 40, -20],
        fov: 46,
      };
    case 'writing': {
      const h = sampleTerrainHeight(
        WORLD_LANDMARKS_COORDS.archive.x,
        WORLD_LANDMARKS_COORDS.archive.z,
      );
      return {
        position: [
          WORLD_LANDMARKS_COORDS.archive.x + 76,
          h + 22,
          WORLD_LANDMARKS_COORDS.archive.z + 68,
        ],
        target: [
          WORLD_LANDMARKS_COORDS.archive.x,
          h + 18,
          WORLD_LANDMARKS_COORDS.archive.z,
        ],
        fov: 46,
      };
    }
    case 'designs': {
      const h = sampleTerrainHeight(
        WORLD_LANDMARKS_COORDS.bannerCourt.x,
        WORLD_LANDMARKS_COORDS.bannerCourt.z,
      );
      return {
        position: [
          WORLD_LANDMARKS_COORDS.bannerCourt.x - 84,
          h + 24,
          WORLD_LANDMARKS_COORDS.bannerCourt.z + 78,
        ],
        target: [
          WORLD_LANDMARKS_COORDS.bannerCourt.x,
          h + 16,
          WORLD_LANDMARKS_COORDS.bannerCourt.z,
        ],
        fov: 46,
      };
    }
    case 'about': {
      const h = sampleTerrainHeight(
        WORLD_LANDMARKS_COORDS.tower.x,
        WORLD_LANDMARKS_COORDS.tower.z,
      );
      return {
        position: [
          WORLD_LANDMARKS_COORDS.tower.x + 70,
          h + 22,
          WORLD_LANDMARKS_COORDS.tower.z + 68,
        ],
        target: [
          WORLD_LANDMARKS_COORDS.tower.x,
          h + 28,
          WORLD_LANDMARKS_COORDS.tower.z,
        ],
        fov: 46,
      };
    }
    case 'contact': {
      const h = sampleTerrainHeight(
        WORLD_LANDMARKS_COORDS.rookery.x,
        WORLD_LANDMARKS_COORDS.rookery.z,
      );
      return {
        position: [
          WORLD_LANDMARKS_COORDS.rookery.x + 72,
          h + 22,
          WORLD_LANDMARKS_COORDS.rookery.z + 78,
        ],
        target: [
          WORLD_LANDMARKS_COORDS.rookery.x,
          h + 24,
          WORLD_LANDMARKS_COORDS.rookery.z,
        ],
        fov: 46,
      };
    }
  }
}

export function getRegionOverviewVantage(regionId: string): CameraVantage {
  switch (regionId) {
    case 'aurelian-highlands':
      return { position: [20, 460, -140], target: [0, 120, -610], fov: 46 };
    case 'saltglass-coast':
      return { position: [-160, 400, 1180], target: [-200, 20, 700], fov: 46 };
    case 'ironwood':
      return { position: [-980, 420, 240], target: [-640, 60, 0], fov: 46 };
    case 'gilt-plains':
      return { position: [1020, 400, 260], target: [610, 45, 20], fov: 46 };
    case 'tinkers-reach':
      return { position: [860, 410, 960], target: [510, 65, 550], fov: 46 };
    default:
      return getLocationVantage('map');
  }
}

/**
 * Computes a framed camera vantage placing the landmark inside the left ~55% of viewport
 * so the right 42% dossier Drawer stays clear (Section 10.6).
 */
export function buildLandmarkFocusVantage(x: number, z: number): CameraVantage {
  const groundY = sampleTerrainHeight(x, z);
  const posX = x + 48;
  const posZ = z + 96;
  const posY = Math.max(groundY + 58, sampleTerrainHeight(posX, posZ) + 42);

  // Shift look target rightward along camera X axis so landmark lands in left viewport half
  const dirX = x - posX;
  const dirZ = z - posZ;
  const len = Math.hypot(dirX, dirZ) || 1;
  const rightX = -dirZ / len;
  const rightZ = dirX / len;

  return {
    position: [posX, posY, posZ],
    target: [x + rightX * 16, groundY + 14, z + rightZ * 16],
    fov: 44,
  };
}

export function clampOrbitParameters(params: {
  targetX: number;
  targetZ: number;
  distance: number;
  polarDeg: number;
  azimuthRad: number;
}): {
  targetX: number;
  targetY: number;
  targetZ: number;
  distance: number;
  polarDeg: number;
  azimuthRad: number;
} {
  const targetX = Math.max(
    -CAMERA_CONFIG.orbit.panBound,
    Math.min(CAMERA_CONFIG.orbit.panBound, params.targetX),
  );
  const targetZ = Math.max(
    -CAMERA_CONFIG.orbit.panBound,
    Math.min(CAMERA_CONFIG.orbit.panBound, params.targetZ),
  );
  const distance = Math.max(
    CAMERA_CONFIG.orbit.distanceMin,
    Math.min(CAMERA_CONFIG.orbit.distanceMax, params.distance),
  );
  const polarDeg = Math.max(
    CAMERA_CONFIG.orbit.polarMinDeg,
    Math.min(CAMERA_CONFIG.orbit.polarMaxDeg, params.polarDeg),
  );
  const targetY = Math.max(0, sampleTerrainHeight(targetX, targetZ) + 12);

  return {
    targetX,
    targetY,
    targetZ,
    distance,
    polarDeg,
    azimuthRad: params.azimuthRad,
  };
}

export function computeOrbitCameraPosition(
  targetX: number,
  targetY: number,
  targetZ: number,
  distance: number,
  polarDeg: number,
  azimuthRad: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(polarDeg);
  const sinPhi = Math.sin(phi);
  out.set(
    targetX + distance * sinPhi * Math.sin(azimuthRad),
    targetY + distance * Math.cos(phi),
    targetZ + distance * sinPhi * Math.cos(azimuthRad),
  );
  const minClearance = sampleTerrainHeight(out.x, out.z) + 14;
  if (out.y < minClearance) {
    out.y = minClearance;
  }
  return out;
}

export function computeStationedPose(
  home: CameraVantage,
  yawDeg: number,
  pitchDeg: number,
  dollyUnits: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3,
): void {
  const clampedYaw = THREE.MathUtils.clamp(
    yawDeg,
    -CAMERA_CONFIG.stationed.yawMaxDeg,
    CAMERA_CONFIG.stationed.yawMaxDeg,
  );
  const clampedPitch = THREE.MathUtils.clamp(
    pitchDeg,
    -CAMERA_CONFIG.stationed.pitchMaxDeg,
    CAMERA_CONFIG.stationed.pitchMaxDeg,
  );
  const clampedDolly = THREE.MathUtils.clamp(
    dollyUnits,
    -CAMERA_CONFIG.stationed.dollyMax,
    CAMERA_CONFIG.stationed.dollyMax,
  );

  const hx = home.position[0];
  const hy = home.position[1];
  const hz = home.position[2];
  const tx = home.target[0];
  const ty = home.target[1];
  const tz = home.target[2];

  const dx = tx - hx;
  const dy = ty - hy;
  const dz = tz - hz;
  const len = Math.hypot(dx, dy, dz) || 1;
  const baseYaw = Math.atan2(dx, dz);
  const basePitch = Math.asin(THREE.MathUtils.clamp(dy / len, -0.95, 0.95));

  const nextYaw = baseYaw + THREE.MathUtils.degToRad(clampedYaw);
  const nextPitch = THREE.MathUtils.clamp(
    basePitch + THREE.MathUtils.degToRad(clampedPitch),
    -1.2,
    1.2,
  );

  const fx = Math.cos(nextPitch) * Math.sin(nextYaw);
  const fy = Math.sin(nextPitch);
  const fz = Math.cos(nextPitch) * Math.cos(nextYaw);

  outPos.set(
    hx + (dx / len) * clampedDolly,
    hy + (dy / len) * clampedDolly,
    hz + (dz / len) * clampedDolly,
  );
  outTarget.set(outPos.x + fx * len, outPos.y + fy * len, outPos.z + fz * len);
}

function easeCinematic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Computes Catmull-Rom flight curve + duration capped by Section 17.3 formula.
 */
export function buildFlightPlan(params: {
  readonly fromPos: readonly [number, number, number];
  readonly fromTarget: readonly [number, number, number];
  readonly toPos: readonly [number, number, number];
  readonly toTarget: readonly [number, number, number];
  readonly targetFov: number;
  readonly transitionStyle: TransitionStyle;
  readonly reducedMotion: boolean;
  readonly isRepeatVisit?: boolean;
}): FlightPlan {
  const startPos = new THREE.Vector3(...params.fromPos);
  const endPos = new THREE.Vector3(...params.toPos);
  const startTgt = new THREE.Vector3(...params.fromTarget);
  const endTgt = new THREE.Vector3(...params.toTarget);

  const distance = startPos.distanceTo(endPos);

  let kind: FlightKind = 'cinematic';
  let durationSec = Math.max(
    CAMERA_CONFIG.flight.minSeconds,
    Math.min(
      CAMERA_CONFIG.flight.maxSeconds,
      CAMERA_CONFIG.flight.baseSeconds +
        distance / CAMERA_CONFIG.flight.distanceDivisor,
    ),
  );

  if (params.reducedMotion || params.transitionStyle === 'off') {
    kind = 'cut';
    durationSec = 0.2;
  } else if (
    params.transitionStyle === 'brisk' ||
    (params.isRepeatVisit && params.transitionStyle === 'full')
  ) {
    kind = 'brisk';
    durationSec = 0.65;
  }

  // Arc midpoint above terrain between start and destination
  const midPos = startPos.clone().lerp(endPos, 0.5);
  const midTerrainY = sampleTerrainHeight(midPos.x, midPos.z);
  const clearanceY =
    Math.max(startPos.y, endPos.y, midTerrainY + 65) +
    Math.min(260, distance * 0.14);
  midPos.y = Math.min(WORLD_CONFIG.heightMax + 720, clearanceY);

  const midTgt = startTgt.clone().lerp(endTgt, 0.5);
  midTgt.y += Math.min(80, distance * 0.04);

  const positionCurve = new THREE.CatmullRomCurve3([startPos, midPos, endPos]);
  const targetCurve = new THREE.CatmullRomCurve3([startTgt, midTgt, endTgt]);

  return {
    kind,
    durationSec,
    positionCurve,
    targetCurve,
    endPosition: params.toPos,
    endTarget: params.toTarget,
    targetFov: params.targetFov,
  };
}

export function sampleFlightPlanInto(
  plan: FlightPlan,
  rawProgress: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3,
): void {
  const t = easeCinematic(rawProgress);
  plan.positionCurve.getPoint(t, outPos);
  plan.targetCurve.getPoint(t, outTarget);
}

export function applyInstantCameraPose(
  camera: THREE.Camera,
  position: readonly [number, number, number],
  targetVec: THREE.Vector3,
  targetCoords: readonly [number, number, number],
  fov?: number,
): void {
  camera.position.set(position[0], position[1], position[2]);
  targetVec.set(targetCoords[0], targetCoords[1], targetCoords[2]);
  camera.lookAt(targetVec);
  if (fov !== undefined && camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}

export function lerpPerspectiveFov(
  camera: THREE.Camera,
  targetFov: number,
  alpha: number,
): void {
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, alpha);
    camera.updateProjectionMatrix();
  }
}
