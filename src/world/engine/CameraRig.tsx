import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_CONFIG } from '@/core/config';
import {
  useOverlayStore,
  usePrefsStore,
  useQualityStore,
  useWorldStore,
  type WorldLocation,
} from '@/core/stores';
import {
  applyInstantCameraPose,
  buildFlightPlan,
  clampOrbitParameters,
  computeOrbitCameraPosition,
  computeStationedPose,
  getLocationVantage,
  lerpPerspectiveFov,
  sampleFlightPlanInto,
  type CameraVantage,
  type FlightPlan,
} from './flightPlanner';
import { mapLocationToInterior } from './interiorPrefetch';
import {
  getInteriorInitialVantage,
  getTowerCameraPose,
} from '@/world/scenes/interiors/towerLayout';
import { type WorldFrameSessionState } from './worldSessionState';

export interface CameraRigProps {
  readonly sessionRef: React.RefObject<WorldFrameSessionState>;
  readonly overrideVantage: CameraVantage | null;
  readonly onFadeMaskChange: (opacity: number) => void;
  readonly onInterruptFlight?: () => void;
  readonly onRailProgressChange?: (progress: number) => void;
}

const INTERIOR_LOCATIONS = new Set<WorldLocation>([
  'writing',
  'designs',
  'about',
  'contact',
]);

export function CameraRig({
  sessionRef,
  overrideVantage,
  onFadeMaskChange,
  onInterruptFlight,
  onRailProgressChange,
}: CameraRigProps) {
  const getThree = useThree((s) => s.get);
  const location = useWorldStore((s) => s.location);
  const selectedLandmarkSlug = useWorldStore((s) => s.selectedLandmarkSlug);

  const activeFlightRef = useRef<{
    plan: FlightPlan;
    elapsed: number;
    endMode: 'stationed' | 'orbit' | 'rail';
  } | null>(null);

  const dragStateRef = useRef<{
    active: boolean;
    button: number;
    shiftKey: boolean;
    lastX: number;
    lastY: number;
  }>({
    active: false,
    button: 0,
    shiftKey: false,
    lastX: 0,
    lastY: 0,
  });

  const keysHeldRef = useRef<Set<string>>(new Set());
  const tmpPosRef = useRef(new THREE.Vector3());
  const tmpTgtRef = useRef(new THREE.Vector3());
  const currentLookAtRef = useRef(new THREE.Vector3(-14, 166, -10));
  const initializedRef = useRef(false);
  const lastFadeBucketRef = useRef(-1);

  // Trigger camera flight when destination or override vantage changes
  useEffect(() => {
    const sess = sessionRef.current;
    if (!sess) {
      return;
    }

    const targetInterior = mapLocationToInterior(location);
    sess.activeInterior = targetInterior;

    const baseVantage =
      overrideVantage ??
      (targetInterior
        ? getInteriorInitialVantage(targetInterior, sess.railProgress)
        : getLocationVantage(location));
    const prefs = usePrefsStore.getState();
    const qualityTier = useQualityStore.getState().tier;
    const worldStore = useWorldStore.getState();
    const reducedMotion = Boolean(prefs.reduceMotion);

    const endMode: 'stationed' | 'orbit' | 'rail' =
      location === 'map'
        ? 'orbit'
        : INTERIOR_LOCATIONS.has(location) && targetInterior !== null
          ? location === 'contact'
            ? 'stationed'
            : 'rail'
          : 'stationed';

    if (
      !initializedRef.current ||
      (targetInterior !== null && !overrideVantage)
    ) {
      initializedRef.current = true;
      activeFlightRef.current = null;
      applyInstantCameraPose(
        getThree().camera,
        baseVantage.position,
        currentLookAtRef.current,
        baseVantage.target,
        baseVantage.fov,
      );
      sess.lastVantage = baseVantage;
      worldStore.setCameraMode(endMode);
      worldStore.setTransitioning(false);
      onFadeMaskChange(0);
      return;
    }

    const isRepeat = sess.visitedLocations.has(location);
    sess.visitedLocations.add(location);
    sess.stationedYawDeg = 0;
    sess.stationedPitchDeg = 0;
    sess.stationedDolly = 0;

    // Preserve previous Map orbit pose before flying to a landmark, restore when returning
    let destVantage = baseVantage;
    if (
      location === 'map' &&
      selectedLandmarkSlug === null &&
      !overrideVantage &&
      sess.savedMapOrbit
    ) {
      const clamped = clampOrbitParameters(sess.savedMapOrbit);
      sess.orbit = {
        targetX: clamped.targetX,
        targetZ: clamped.targetZ,
        distance: clamped.distance,
        polarDeg: clamped.polarDeg,
        azimuthRad: clamped.azimuthRad,
      };
      const posVec = computeOrbitCameraPosition(
        clamped.targetX,
        clamped.targetY,
        clamped.targetZ,
        clamped.distance,
        clamped.polarDeg,
        clamped.azimuthRad,
        new THREE.Vector3(),
      );
      destVantage = {
        position: [posVec.x, posVec.y, posVec.z],
        target: [clamped.targetX, clamped.targetY, clamped.targetZ],
        fov: 46,
      };
      sess.savedMapOrbit = null;
    }

    const currentCam = getThree().camera;
    const plan = buildFlightPlan({
      fromPos: [
        currentCam.position.x,
        currentCam.position.y,
        currentCam.position.z,
      ],
      fromTarget: [
        currentLookAtRef.current.x,
        currentLookAtRef.current.y,
        currentLookAtRef.current.z,
      ],
      toPos: destVantage.position,
      toTarget: destVantage.target,
      targetFov: destVantage.fov,
      transitionStyle: prefs.transitions,
      reducedMotion: reducedMotion || qualityTier === 0,
      isRepeatVisit: isRepeat && !overrideVantage,
    });

    activeFlightRef.current = {
      plan,
      elapsed: 0,
      endMode,
    };
    onFadeMaskChange(0);
    lastFadeBucketRef.current = -1;
    sess.lastVantage = destVantage;
    worldStore.setCameraMode('flight');
    worldStore.setTransitioning(true);
  }, [
    getThree,
    location,
    onFadeMaskChange,
    overrideVantage,
    selectedLandmarkSlug,
    sessionRef,
  ]);

  // Pointer, wheel & keyboard handlers on canvas with overlay input arbitration (Section 17.6)
  useEffect(() => {
    const dom = getThree().gl.domElement;
    const overlayOpen = () => {
      const { primary, utility } = useOverlayStore.getState();
      return (
        primary !== null ||
        utility !== null ||
        (typeof document !== 'undefined' &&
          document.querySelector('[role="dialog"]') !== null)
      );
    };

    const bumpInput = () => {
      if (sessionRef.current) {
        sessionRef.current.lastInputTimestampMs = performance.now();
      }
    };

    const finishFlightImmediately = () => {
      const flight = activeFlightRef.current;
      if (!flight) {
        return;
      }
      applyInstantCameraPose(
        getThree().camera,
        flight.plan.endPosition,
        currentLookAtRef.current,
        flight.plan.endTarget,
      );
      activeFlightRef.current = null;
      useWorldStore.getState().setCameraMode(flight.endMode);
      useWorldStore.getState().setTransitioning(false);
      onFadeMaskChange(0);
      onInterruptFlight?.();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (overlayOpen()) {
        return;
      }
      bumpInput();
      if (activeFlightRef.current) {
        finishFlightImmediately();
        return;
      }
      dragStateRef.current = {
        active: true,
        button: e.button,
        shiftKey: e.shiftKey,
        lastX: e.clientX,
        lastY: e.clientY,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const sess = sessionRef.current;
      if (!sess || overlayOpen()) {
        return;
      }
      const mode = useWorldStore.getState().cameraMode;
      const dx = e.clientX - dragStateRef.current.lastX;
      const dy = e.clientY - dragStateRef.current.lastY;

      if (!dragStateRef.current.active) {
        // Gentle hero pointer parallax only on Realm terrace
        if (
          mode === 'stationed' &&
          useWorldStore.getState().location === 'realm'
        ) {
          const reduced = Boolean(usePrefsStore.getState().reduceMotion);
          if (!reduced) {
            const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 4;
            const ny =
              (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2.5;
            sess.stationedYawDeg = THREE.MathUtils.clamp(nx, -2, 2);
            sess.stationedPitchDeg = THREE.MathUtils.clamp(-ny, -2, 2);
          }
        }
        return;
      }

      bumpInput();
      dragStateRef.current.lastX = e.clientX;
      dragStateRef.current.lastY = e.clientY;

      if (mode === 'orbit') {
        const isPan =
          dragStateRef.current.button === 2 || dragStateRef.current.shiftKey;
        if (isPan) {
          const panScale = sess.orbit.distance * 0.0014;
          const cosA = Math.cos(sess.orbit.azimuthRad);
          const sinA = Math.sin(sess.orbit.azimuthRad);
          sess.orbit.targetX -= (dx * cosA + dy * sinA) * panScale;
          sess.orbit.targetZ -= (-dx * sinA + dy * cosA) * panScale;
        } else {
          sess.orbit.azimuthRad -= dx * 0.0055;
          sess.orbit.polarDeg -= dy * 0.18;
        }
        const clamped = clampOrbitParameters(sess.orbit);
        sess.orbit = {
          targetX: clamped.targetX,
          targetZ: clamped.targetZ,
          distance: clamped.distance,
          polarDeg: clamped.polarDeg,
          azimuthRad: clamped.azimuthRad,
        };
      } else if (mode === 'stationed') {
        sess.stationedYawDeg = THREE.MathUtils.clamp(
          sess.stationedYawDeg - dx * 0.14,
          -CAMERA_CONFIG.stationed.yawMaxDeg,
          CAMERA_CONFIG.stationed.yawMaxDeg,
        );
        sess.stationedPitchDeg = THREE.MathUtils.clamp(
          sess.stationedPitchDeg - dy * 0.1,
          -CAMERA_CONFIG.stationed.pitchMaxDeg,
          CAMERA_CONFIG.stationed.pitchMaxDeg,
        );
      }
    };

    const onPointerUp = () => {
      dragStateRef.current.active = false;
    };

    const onWheel = (e: WheelEvent) => {
      const sess = sessionRef.current;
      if (!sess || overlayOpen()) {
        return;
      }
      e.preventDefault();
      bumpInput();
      const mode = useWorldStore.getState().cameraMode;
      if (mode === 'orbit') {
        sess.orbit.distance = clampOrbitParameters({
          ...sess.orbit,
          distance: sess.orbit.distance * (1 + Math.sign(e.deltaY) * 0.09),
        }).distance;
      } else if (mode === 'stationed') {
        sess.stationedDolly = THREE.MathUtils.clamp(
          sess.stationedDolly - Math.sign(e.deltaY) * 0.45,
          -CAMERA_CONFIG.stationed.dollyMax,
          CAMERA_CONFIG.stationed.dollyMax,
        );
      } else if (mode === 'rail') {
        const nextProgress = THREE.MathUtils.clamp(
          sess.railProgress + Math.sign(e.deltaY) * 0.08,
          0,
          1,
        );
        sess.railProgress = nextProgress;
        onRailProgressChange?.(nextProgress);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        overlayOpen() ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      bumpInput();
      if (activeFlightRef.current && (e.key === 'Escape' || e.key === ' ')) {
        e.preventDefault();
        finishFlightImmediately();
        return;
      }
      keysHeldRef.current.add(e.key.toLowerCase());
      if (
        e.key.toLowerCase() === 'r' &&
        useWorldStore.getState().cameraMode === 'orbit' &&
        sessionRef.current
      ) {
        sessionRef.current.orbit = {
          targetX: 0,
          targetZ: -20,
          distance: 1080,
          polarDeg: 46,
          azimuthRad: 0,
        };
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current.delete(e.key.toLowerCase());
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    getThree,
    onFadeMaskChange,
    onInterruptFlight,
    onRailProgressChange,
    sessionRef,
  ]);

  useFrame((state, rawDelta) => {
    const cam = state.camera;
    const sess = sessionRef.current;
    if (!sess) {
      return;
    }
    const delta = Math.min(rawDelta, 0.05);
    const mode = useWorldStore.getState().cameraMode;
    const damp = 1 - Math.exp(-10 * delta);

    // 1. Continuous Orbit keyboard input
    if (mode === 'orbit' && keysHeldRef.current.size > 0) {
      const held = keysHeldRef.current;
      const speed = 260 * delta;
      if (held.has('arrowleft')) sess.orbit.targetX -= speed;
      if (held.has('arrowright')) sess.orbit.targetX += speed;
      if (held.has('arrowup')) sess.orbit.targetZ -= speed;
      if (held.has('arrowdown')) sess.orbit.targetZ += speed;
      if (held.has('q')) sess.orbit.azimuthRad += 1.2 * delta;
      if (held.has('e')) sess.orbit.azimuthRad -= 1.2 * delta;
      if (held.has('+') || held.has('=')) sess.orbit.distance -= 420 * delta;
      if (held.has('-')) sess.orbit.distance += 420 * delta;

      const clamped = clampOrbitParameters(sess.orbit);
      sess.orbit = {
        targetX: clamped.targetX,
        targetZ: clamped.targetZ,
        distance: clamped.distance,
        polarDeg: clamped.polarDeg,
        azimuthRad: clamped.azimuthRad,
      };
    }

    // 2. Active flight interpolation
    if (activeFlightRef.current) {
      const flight = activeFlightRef.current;
      flight.elapsed += delta;
      const progress = Math.min(1, flight.elapsed / flight.plan.durationSec);

      if (flight.plan.kind === 'cinematic') {
        sampleFlightPlanInto(
          flight.plan,
          progress,
          tmpPosRef.current,
          tmpTgtRef.current,
        );
        cam.position.copy(tmpPosRef.current);
        currentLookAtRef.current.copy(tmpTgtRef.current);
        cam.lookAt(currentLookAtRef.current);
      } else {
        // Brisk or off cut: crossfade through obsidian curtain, snap camera at midpoint
        const fade = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
        const bucket = Math.round(fade * 25);
        if (bucket !== lastFadeBucketRef.current) {
          lastFadeBucketRef.current = bucket;
          onFadeMaskChange(fade);
        }
        if (progress >= 0.5) {
          applyInstantCameraPose(
            cam,
            flight.plan.endPosition,
            currentLookAtRef.current,
            flight.plan.endTarget,
          );
        }
      }

      lerpPerspectiveFov(cam, flight.plan.targetFov, damp);

      if (progress >= 1) {
        applyInstantCameraPose(
          cam,
          flight.plan.endPosition,
          currentLookAtRef.current,
          flight.plan.endTarget,
        );
        activeFlightRef.current = null;
        useWorldStore.getState().setCameraMode(flight.endMode);
        useWorldStore.getState().setTransitioning(false);
        onFadeMaskChange(0);
        lastFadeBucketRef.current = -1;
      }
      return;
    }

    // 3. Steady-state Orbit or Stationed damping
    if (mode === 'orbit') {
      const clamped = clampOrbitParameters(sess.orbit);
      computeOrbitCameraPosition(
        clamped.targetX,
        clamped.targetY,
        clamped.targetZ,
        clamped.distance,
        clamped.polarDeg,
        clamped.azimuthRad,
        tmpPosRef.current,
      );
      tmpTgtRef.current.set(clamped.targetX, clamped.targetY, clamped.targetZ);
      cam.position.lerp(tmpPosRef.current, damp);
      currentLookAtRef.current.lerp(tmpTgtRef.current, damp);
      cam.lookAt(currentLookAtRef.current);
    } else if (mode === 'stationed') {
      const home = sess.lastVantage ?? getLocationVantage(location);
      computeStationedPose(
        home,
        sess.stationedYawDeg,
        sess.stationedPitchDeg,
        sess.stationedDolly,
        tmpPosRef.current,
        tmpTgtRef.current,
      );
      cam.position.lerp(tmpPosRef.current, damp);
      currentLookAtRef.current.lerp(tmpTgtRef.current, damp);
      cam.lookAt(currentLookAtRef.current);
    } else if (mode === 'rail') {
      // Smooth interior rail advance along active chamber axis
      if (location === 'about') {
        const { position, target } = getTowerCameraPose(sess.railProgress);
        tmpPosRef.current.set(position[0], position[1], position[2]);
        tmpTgtRef.current.set(target[0], target[1], target[2]);
      } else {
        const zSpan = 34 - sess.railProgress * 68;
        tmpPosRef.current.set(0, 8.5, zSpan);
        tmpTgtRef.current.set(0, 8.0, zSpan - 18);
      }
      cam.position.lerp(tmpPosRef.current, damp);
      currentLookAtRef.current.lerp(tmpTgtRef.current, damp);
      cam.lookAt(currentLookAtRef.current);
    }
  });

  return null;
}
