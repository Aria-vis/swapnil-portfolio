import { type InteriorKind } from './residencyManager';
import { type CameraVantage } from './flightPlanner';

export interface OrbitSnapshot {
  targetX: number;
  targetZ: number;
  distance: number;
  polarDeg: number;
  azimuthRad: number;
}

export interface WorldFrameSessionState {
  orbit: OrbitSnapshot;
  savedMapOrbit: OrbitSnapshot | null;
  stationedYawDeg: number;
  stationedPitchDeg: number;
  stationedDolly: number;
  railProgress: number;
  lastInputTimestampMs: number;
  visitedLocations: Set<string>;
  activeInterior: InteriorKind | null;
  lastVantage: CameraVantage | null;
}

export function createWorldFrameSession(): WorldFrameSessionState {
  return {
    orbit: {
      targetX: 0,
      targetZ: -20,
      distance: 1080,
      polarDeg: 46,
      azimuthRad: 0,
    },
    savedMapOrbit: null,
    stationedYawDeg: 0,
    stationedPitchDeg: 0,
    stationedDolly: 0,
    railProgress: 0,
    lastInputTimestampMs:
      typeof performance !== 'undefined' ? performance.now() : 0,
    visitedLocations: new Set<string>(['realm']),
    activeInterior: null,
    lastVantage: null,
  };
}
