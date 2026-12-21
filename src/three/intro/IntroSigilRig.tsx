import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QUALITY_TIERS, type QualityTier } from '@/core/config';
import {
  createMutableIntroFrameState,
  evaluateIntroFrameInto,
  type IntroBeatId,
} from './intro.timeline';
import {
  createEmberParticles,
  createSunburstMaterial,
  createTitlePlaqueMaterial,
} from './sunburstShader';
import {
  buildAllSigilGeometries,
  createHammeredMetalMaps,
  createPlaqueTitleTextures,
  disposeSigilGeometries,
} from './svgToShapes';

export interface IntroUiCue {
  readonly canSkip: boolean;
  readonly creditOpacity: number;
  readonly beat: IntroBeatId;
  readonly surgeOpacity: number;
}

export interface IntroSigilRigProps {
  readonly tier: QualityTier;
  readonly fontsReady: boolean;
  readonly skipping: boolean;
  readonly onUiCue: (cue: IntroUiCue) => void;
  readonly onComplete: () => void;
}

function buildAnnulusBandGeometry(
  outerR: number,
  innerR: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 56,
  });
  geom.translate(0, 0, -depth / 2);
  geom.computeVertexNormals();
  return geom;
}

function buildCompassCoronaGeometry(
  innerR: number,
  outerMajorR: number,
  outerMinorR: number,
  pointsCount = 24,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const totalSteps = pointsCount * 2;
  for (let i = 0; i < totalSteps; i++) {
    const angle = (i / totalSteps) * Math.PI * 2;
    const isPeak = i % 2 === 0;
    const r = isPeak ? (i % 4 === 0 ? outerMajorR : outerMinorR) : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }
  shape.closePath();

  const innerHole = new THREE.Path();
  innerHole.absarc(0, 0, innerR * 0.62, 0, Math.PI * 2, true);
  shape.holes.push(innerHole);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  geom.translate(0, 0, -0.04);
  geom.computeVertexNormals();
  return geom;
}

export function IntroSigilRig({
  tier,
  fontsReady,
  skipping,
  onUiCue,
  onComplete,
}: IntroSigilRigProps) {
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const sigilGroupRef = useRef<THREE.Group | null>(null);
  const plaqueGroupRef = useRef<THREE.Group | null>(null);
  const outerAstrolabeRef = useRef<THREE.Mesh | null>(null);
  const midAstrolabeRef = useRef<THREE.Mesh | null>(null);
  const innerAstrolabeRef = useRef<THREE.Mesh | null>(null);
  const coronaWheelRef = useRef<THREE.Mesh | null>(null);
  const embersPointsRef = useRef<THREE.Points | null>(null);
  const sunburstBackRef = useRef<THREE.Mesh | null>(null);
  const sunburstFrontRef = useRef<THREE.Mesh | null>(null);
  const outerRingMeshRef = useRef<THREE.Mesh | null>(null);
  const notchMeshRef = useRef<THREE.Mesh | null>(null);
  const starMeshRef = useRef<THREE.Mesh | null>(null);
  const titleMeshRef = useRef<THREE.Mesh | null>(null);
  const keyLightRef = useRef<THREE.SpotLight | null>(null);
  const backLightRef = useRef<THREE.PointLight | null>(null);

  const elapsedRef = useRef(0);
  const frameStateRef = useRef(createMutableIntroFrameState());
  const completedRef = useRef(false);
  const lastCanSkipRef = useRef(false);
  const lastBeatRef = useRef<IntroBeatId>('B0_DARKNESS');
  const lastCreditBucketRef = useRef(-1);
  const lastSurgeBucketRef = useRef(-1);

  const tierCfg = QUALITY_TIERS[tier];

  const assets = useMemo(() => {
    const sigilGeoms = buildAllSigilGeometries();
    const metalMaps = createHammeredMetalMaps();

    const outerAstrolabeGeom = buildAnnulusBandGeometry(4.55, 4.22, 0.2);
    const midAstrolabeGeom = buildAnnulusBandGeometry(3.85, 3.55, 0.18);
    const innerAstrolabeGeom = buildAnnulusBandGeometry(3.15, 2.9, 0.14);
    const coronaWheelGeom = buildCompassCoronaGeometry(1.45, 2.78, 2.15, 24);
    const sunburstBackGeom = new THREE.PlaneGeometry(24, 18);
    const sunburstFrontGeom = new THREE.PlaneGeometry(16, 11);
    const titlePlaneGeom = new THREE.PlaneGeometry(6.24, 0.56);

    const goldMat = new THREE.MeshStandardMaterial({
      color: '#C9A24B',
      metalness: 1.0,
      roughness: 0.34,
      bumpMap: metalMaps.bumpMap,
      bumpScale: 0.018,
      roughnessMap: metalMaps.roughnessMap,
      emissive: '#5C3A1A',
      emissiveIntensity: 0.08,
    });

    const bronzeMat = new THREE.MeshStandardMaterial({
      color: '#8C5A2B',
      metalness: 0.92,
      roughness: 0.44,
      bumpMap: metalMaps.bumpMap,
      bumpScale: 0.022,
      roughnessMap: metalMaps.roughnessMap,
      emissive: '#3D220D',
      emissiveIntensity: 0.05,
    });

    const obsidianPlateMat = new THREE.MeshStandardMaterial({
      color: '#14110E',
      metalness: 0.45,
      roughness: 0.62,
      bumpMap: metalMaps.bumpMap,
      bumpScale: 0.012,
    });

    const starMat = new THREE.MeshStandardMaterial({
      color: '#E8B04A',
      metalness: 1.0,
      roughness: 0.26,
      emissive: '#F6E7B4',
      emissiveIntensity: 0.05,
    });

    const notchMat = new THREE.MeshStandardMaterial({
      color: '#C9A24B',
      metalness: 1.0,
      roughness: 0.28,
      emissive: '#E8B04A',
      emissiveIntensity: 0.02,
    });

    const sunburstBackMat = createSunburstMaterial();
    const sunburstFrontMat = createSunburstMaterial();
    const embers = createEmberParticles(tierCfg.introParticles);

    return {
      sigilGeoms,
      metalMaps,
      outerAstrolabeGeom,
      midAstrolabeGeom,
      innerAstrolabeGeom,
      coronaWheelGeom,
      sunburstBackGeom,
      sunburstFrontGeom,
      titlePlaneGeom,
      goldMat,
      bronzeMat,
      obsidianPlateMat,
      starMat,
      notchMat,
      sunburstBackMat,
      sunburstFrontMat,
      embers,
    };
  }, [tierCfg.introParticles]);

  const titleTextures = useMemo(() => {
    void fontsReady;
    return createPlaqueTitleTextures();
  }, [fontsReady]);

  const titlePlaqueMat = useMemo(
    () =>
      createTitlePlaqueMaterial(
        titleTextures.filigreeMap,
        titleTextures.titleMaskMap,
      ),
    [titleTextures.filigreeMap, titleTextures.titleMaskMap],
  );

  // Dispose title textures & shader when refreshed or unmounted
  useEffect(() => {
    return () => {
      titleTextures.filigreeMap?.dispose();
      titleTextures.titleMaskMap?.dispose();
      titlePlaqueMat.dispose();
    };
  }, [titleTextures, titlePlaqueMat]);

  // Dispose all geometries, metal maps, materials, and particle buffers on unmount (Section 6.9)
  useEffect(() => {
    return () => {
      disposeSigilGeometries(assets.sigilGeoms);
      assets.outerAstrolabeGeom.dispose();
      assets.midAstrolabeGeom.dispose();
      assets.innerAstrolabeGeom.dispose();
      assets.coronaWheelGeom.dispose();
      assets.sunburstBackGeom.dispose();
      assets.sunburstFrontGeom.dispose();
      assets.titlePlaneGeom.dispose();
      assets.embers.geometry.dispose();
      assets.embers.material.dispose();

      assets.metalMaps.bumpMap?.dispose();
      assets.metalMaps.roughnessMap?.dispose();

      assets.goldMat.dispose();
      assets.bronzeMat.dispose();
      assets.obsidianPlateMat.dispose();
      assets.starMat.dispose();
      assets.notchMat.dispose();
      assets.sunburstBackMat.dispose();
      assets.sunburstFrontMat.dispose();
    };
  }, [assets]);

  useFrame((state, rawDelta) => {
    if (completedRef.current) {
      return;
    }

    const delta = Math.min(rawDelta, 0.05);
    if (!skipping) {
      elapsedRef.current += delta;
    }

    const t = elapsedRef.current;
    const f = evaluateIntroFrameInto(t, frameStateRef.current);

    // Camera trajectory & smooth yaw/tilt drift
    const cam = state.camera;
    cam.position.set(
      Math.sin(f.cameraYawRad) * f.cameraZ,
      f.cameraTiltRad * 1.6,
      Math.cos(f.cameraYawRad) * f.cameraZ,
    );
    cam.lookAt(0, 0, 0);

    // Counter-rotating concentric hammered-bronze astrolabe rings behind medallion
    if (outerAstrolabeRef.current) {
      outerAstrolabeRef.current.rotation.set(
        0.46 + Math.sin(t * 0.22) * 0.08,
        -0.32 + f.outerRingAngle * 0.35,
        f.outerRingAngle,
      );
    }
    if (midAstrolabeRef.current) {
      midAstrolabeRef.current.rotation.set(
        -0.52 + Math.cos(t * 0.25) * 0.07,
        0.38 + f.midRingAngle * 0.45,
        f.midRingAngle,
      );
    }
    if (innerAstrolabeRef.current) {
      innerAstrolabeRef.current.rotation.set(
        0.22,
        -0.18 + f.innerRingAngle * 0.4,
        f.innerRingAngle,
      );
    }
    if (coronaWheelRef.current) {
      coronaWheelRef.current.rotation.z = -t * 0.09;
    }

    // Sigil rise + subtle metallic emissive awakening
    if (sigilGroupRef.current) {
      sigilGroupRef.current.position.y = f.sigilRiseY;
    }

    // Center-crossed carved horizontal plaque unfurling
    if (plaqueGroupRef.current) {
      const sx = Math.max(0.001, f.plaqueUnfurl);
      plaqueGroupRef.current.scale.set(sx, 1, 1);
      plaqueGroupRef.current.visible = f.plaqueUnfurl > 0.01;
    }

    // Forged title illumination & star/notch catches via scene-graph refs
    const notchMat = notchMeshRef.current?.material as
      THREE.MeshStandardMaterial | undefined;
    if (notchMat) {
      notchMat.emissiveIntensity = 0.04 + f.notchSweepProgress * 0.65;
    }
    const starMat = starMeshRef.current?.material as
      THREE.MeshStandardMaterial | undefined;
    if (starMat) {
      starMat.emissiveIntensity = 0.08 + f.starIgnition * 1.45;
    }
    const goldMat = outerRingMeshRef.current?.material as
      THREE.MeshStandardMaterial | undefined;
    if (goldMat) {
      goldMat.emissiveIntensity = 0.08 + f.starIgnition * 0.14;
    }

    const titleMat = titleMeshRef.current?.material as
      THREE.ShaderMaterial | undefined;
    if (titleMat) {
      titleMat.uniforms.uForgeProgress!.value = f.letterForgedProgress;
      titleMat.uniforms.uCooling!.value = f.letterCooling;
      titleMat.uniforms.uFlare!.value =
        f.plaqueUnfurl * (1 - f.letterCooling * 0.5);
    }

    // Volumetric sunburst god-rays
    const sunburstBackMat = sunburstBackRef.current?.material as
      THREE.ShaderMaterial | undefined;
    if (sunburstBackMat) {
      sunburstBackMat.uniforms.uTime!.value = t;
      sunburstBackMat.uniforms.uIntensity!.value = f.sunburstIntensity;
      sunburstBackMat.uniforms.uSurge!.value = f.surgeGoldOpacity;
    }

    const sunburstFrontMat = sunburstFrontRef.current?.material as
      THREE.ShaderMaterial | undefined;
    if (sunburstFrontMat) {
      sunburstFrontMat.uniforms.uTime!.value = t * 1.15;
      sunburstFrontMat.uniforms.uIntensity!.value = f.sunburstIntensity * 0.36;
      sunburstFrontMat.uniforms.uSurge!.value = f.surgeGoldOpacity * 0.45;
    }

    // Travelling specular key light + central warm solar backlight
    if (keyLightRef.current) {
      keyLightRef.current.intensity = f.keyLightIntensity * 4.2;
      keyLightRef.current.position.set(f.keySweepX, 4.2, 8.5);
    }
    if (backLightRef.current) {
      backLightRef.current.intensity = 1.6 + f.sunburstIntensity * 3.8;
    }

    // Embers shader clock
    const embersMat = embersPointsRef.current?.material as
      THREE.ShaderMaterial | undefined;
    if (embersMat) {
      embersMat.uniforms.uTime!.value = t;
      embersMat.uniforms.uOpacity!.value = f.emberOpacity * 0.9;
    }

    // Dispatch imperative DOM cues only when quantized UI state changes (zero wasted React renders)
    const creditBucket = Math.round(f.creditOpacity * 25);
    const surgeBucket = Math.round(f.surgeGoldOpacity * 40);
    if (
      f.canSkip !== lastCanSkipRef.current ||
      f.beat !== lastBeatRef.current ||
      creditBucket !== lastCreditBucketRef.current ||
      surgeBucket !== lastSurgeBucketRef.current
    ) {
      lastCanSkipRef.current = f.canSkip;
      lastBeatRef.current = f.beat;
      lastCreditBucketRef.current = creditBucket;
      lastSurgeBucketRef.current = surgeBucket;
      onUiCue({
        canSkip: f.canSkip,
        creditOpacity: f.creditOpacity,
        beat: f.beat,
        surgeOpacity: f.surgeGoldOpacity,
      });
    }

    if (f.completed && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  });

  return (
    <group ref={rootGroupRef}>
      {/* Travelling warm directional/spot key + cool blue-slate fill + solar core backlight */}
      <ambientLight intensity={0.28} color="#8C5A2B" />
      <spotLight
        ref={keyLightRef}
        position={[-9, 4.2, 8.5]}
        angle={0.7}
        penumbra={0.85}
        decay={0}
        intensity={0}
        color="#F6E7B4"
      />
      <directionalLight
        position={[6, -4, 5]}
        intensity={0.55}
        color="#7C8EA1"
      />
      <pointLight
        ref={backLightRef}
        position={[0, 0, -2.2]}
        distance={24}
        decay={0}
        intensity={1.6}
        color="#E8B04A"
      />

      {/* Upward-drifting ember particles */}
      {tierCfg.introParticles > 0 && (
        <points
          ref={embersPointsRef}
          geometry={assets.embers.geometry}
          material={assets.embers.material}
        />
      )}

      {/* Volumetric golden radial sunburst core behind rings */}
      <mesh
        ref={sunburstBackRef}
        position={[0, 0, -1.95]}
        geometry={assets.sunburstBackGeom}
        material={assets.sunburstBackMat}
      />

      {/* Concentric counter-rotating astrolabe rings & sunburst corona wheel */}
      <group position={[0, 0, -0.55]}>
        <mesh
          ref={outerAstrolabeRef}
          position={[0, 0, -1.05]}
          geometry={assets.outerAstrolabeGeom}
          material={assets.bronzeMat}
        />
        <mesh
          ref={midAstrolabeRef}
          position={[0, 0, -0.68]}
          geometry={assets.midAstrolabeGeom}
          material={assets.goldMat}
        />
        <mesh
          ref={innerAstrolabeRef}
          position={[0, 0, -0.35]}
          geometry={assets.innerAstrolabeGeom}
          material={assets.bronzeMat}
        />
        <mesh
          ref={coronaWheelRef}
          position={[0, 0, -0.85]}
          geometry={assets.coronaWheelGeom}
          material={assets.bronzeMat}
        />
      </group>

      {/* Subtle volumetric light beam veil cutting across medallion outer edges */}
      <mesh
        ref={sunburstFrontRef}
        position={[0, 0, -0.18]}
        geometry={assets.sunburstFrontGeom}
        material={assets.sunburstFrontMat}
      />

      {/* Central Extruded Sigil of Ariavis & Center Carved Plaque */}
      <group ref={sigilGroupRef}>
        <mesh
          ref={outerRingMeshRef}
          geometry={assets.sigilGeoms.outerRing}
          material={assets.goldMat}
        />
        <mesh
          ref={notchMeshRef}
          geometry={assets.sigilGeoms.dialNotches}
          material={assets.notchMat}
          position={[0, 0, 0.04]}
        />
        <mesh
          geometry={assets.sigilGeoms.innerRing}
          material={assets.bronzeMat}
          position={[0, 0, 0.03]}
        />
        <mesh
          geometry={assets.sigilGeoms.compassStuds}
          material={assets.starMat}
          position={[0, 0, 0.06]}
        />
        <mesh
          geometry={assets.sigilGeoms.wingBlades}
          material={assets.goldMat}
          position={[0, 0, 0.02]}
        />
        <mesh
          geometry={assets.sigilGeoms.mountainGate}
          material={assets.goldMat}
          position={[0, 0, 0.06]}
        />
        <mesh
          ref={starMeshRef}
          geometry={assets.sigilGeoms.star}
          material={assets.starMat}
          position={[0, 0, 0.08]}
        />

        {/* Horizontal obsidian-and-brass title plaque bisecting center */}
        <group ref={plaqueGroupRef} position={[0, 0, 0.24]}>
          <mesh
            geometry={assets.sigilGeoms.plaqueFolds}
            material={assets.bronzeMat}
            position={[0, 0, -0.04]}
          />
          <mesh
            geometry={assets.sigilGeoms.plaqueBody}
            material={assets.obsidianPlateMat}
          />
          <mesh
            geometry={assets.sigilGeoms.plaqueTrimRim}
            material={assets.goldMat}
            position={[0, 0, 0.02]}
          />
          <mesh
            ref={titleMeshRef}
            position={[0, 0, 0.174]}
            geometry={assets.titlePlaneGeom}
            material={titlePlaqueMat}
          />
        </group>
      </group>
    </group>
  );
}
