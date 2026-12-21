import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CAMERA_CONFIG } from '@/core/config';
import {
  buildFlightPlan,
  buildLandmarkFocusVantage,
  clampOrbitParameters,
  computeStationedPose,
  getLocationVantage,
  sampleFlightPlanInto,
} from '@/world/engine/flightPlanner';

describe('CameraRig, FlightPlanner, and Orbit bounds (Sections 10.2 & 17.3)', () => {
  it('calculates bounded flight duration and samples smooth Catmull-Rom arcs', () => {
    const realm = getLocationVantage('realm');
    const archive = getLocationVantage('writing');

    const cinematic = buildFlightPlan({
      fromPos: realm.position,
      fromTarget: realm.target,
      toPos: archive.position,
      toTarget: archive.target,
      targetFov: archive.fov,
      transitionStyle: 'full',
      reducedMotion: false,
    });

    expect(cinematic.kind).toBe('cinematic');
    expect(cinematic.durationSec).toBeGreaterThanOrEqual(
      CAMERA_CONFIG.flight.minSeconds,
    );
    expect(cinematic.durationSec).toBeLessThanOrEqual(
      CAMERA_CONFIG.flight.maxSeconds,
    );

    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    sampleFlightPlanInto(cinematic, 0.5, pos, tgt);
    expect(pos.y).toBeGreaterThan(realm.position[1]);

    const cut = buildFlightPlan({
      fromPos: realm.position,
      fromTarget: realm.target,
      toPos: archive.position,
      toTarget: archive.target,
      targetFov: archive.fov,
      transitionStyle: 'off',
      reducedMotion: false,
    });
    expect(cut.kind).toBe('cut');
    expect(cut.durationSec).toBe(0.2);
  });

  it('enforces Orbit bounds (polar 28-72, distance 90-1600, pan +-1100)', () => {
    const clamped = clampOrbitParameters({
      targetX: 2500,
      targetZ: -2500,
      distance: 10,
      polarDeg: 95,
      azimuthRad: 1.2,
    });

    expect(clamped.targetX).toBe(CAMERA_CONFIG.orbit.panBound);
    expect(clamped.targetZ).toBe(-CAMERA_CONFIG.orbit.panBound);
    expect(clamped.distance).toBe(CAMERA_CONFIG.orbit.distanceMin);
    expect(clamped.polarDeg).toBe(CAMERA_CONFIG.orbit.polarMaxDeg);
  });

  it('clamps Stationed yaw/pitch/dolly limits and offsets focused landmark framing cleanly', () => {
    const home = getLocationVantage('realm');
    const p1 = new THREE.Vector3();
    const t1 = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    const t2 = new THREE.Vector3();

    computeStationedPose(home, 35, 15, 3, p1, t1);
    computeStationedPose(home, 180, 90, 50, p2, t2);
    expect(p1.distanceTo(p2)).toBeCloseTo(0, 4);
    expect(t1.distanceTo(t2)).toBeCloseTo(0, 4);

    const landmark = buildLandmarkFocusVantage(-340, -640);
    expect(landmark.target[0]).not.toBe(-340);
  });
});
