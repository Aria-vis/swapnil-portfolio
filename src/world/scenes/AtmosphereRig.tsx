import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QUALITY_TIERS, type QualityTier } from '@/core/config';
import { type WorldLocation } from '@/core/stores';

interface LightingPreset {
  readonly skyTop: string;
  readonly skyHorizon: string;
  readonly sunColor: string;
  readonly fogColor: string;
  readonly fogDensity: number;
  readonly sunPos: readonly [number, number, number];
  readonly sunIntensity: number;
  readonly hemiSky: string;
  readonly hemiGround: string;
  readonly hemiIntensity: number;
}

const PRESETS: Record<WorldLocation, LightingPreset> = {
  realm: {
    // Dawn golden rim behind Citadel (Section 8.4 & 9.4)
    skyTop: '#161B28',
    skyHorizon: '#D4984A',
    sunColor: '#F6E7B4',
    fogColor: '#2B241E',
    fogDensity: 0.00085,
    sunPos: [260, 235, -360],
    sunIntensity: 2.75,
    hemiSky: '#B2C2D4',
    hemiGround: '#5C4834',
    hemiIntensity: 1.05,
  },
  map: {
    // Late afternoon, high clear light (Section 8.4)
    skyTop: '#1C2636',
    skyHorizon: '#C8A369',
    sunColor: '#F5DFAA',
    fogColor: '#252627',
    fogDensity: 0.00048,
    sunPos: [-480, 560, 420],
    sunIntensity: 2.3,
    hemiSky: '#9EB3C8',
    hemiGround: '#3A3126',
    hemiIntensity: 0.72,
  },
  writing: {
    // Warm midday, soft shade
    skyTop: '#24313F',
    skyHorizon: '#D9C298',
    sunColor: '#F6E7B4',
    fogColor: '#2E2B24',
    fogDensity: 0.00068,
    sunPos: [-220, 480, 320],
    sunIntensity: 2.2,
    hemiSky: '#B8C8D4',
    hemiGround: '#352C22',
    hemiIntensity: 0.78,
  },
  designs: {
    // Bright overcast day at Banner Court
    skyTop: '#313B44',
    skyHorizon: '#B8B0A0',
    sunColor: '#EDE6D6',
    fogColor: '#353430',
    fogDensity: 0.0007,
    sunPos: [360, 440, 260],
    sunIntensity: 1.85,
    hemiSky: '#C4C6C0',
    hemiGround: '#3D352B',
    hemiIntensity: 0.9,
  },
  about: {
    // Dusk deepening as you climb
    skyTop: '#121322',
    skyHorizon: '#B9783E',
    sunColor: '#E8B04A',
    fogColor: '#211B1D',
    fogDensity: 0.0009,
    sunPos: [-420, 140, -180],
    sunIntensity: 2.15,
    hemiSky: '#687594',
    hemiGround: '#241B16',
    hemiIntensity: 0.56,
  },
  contact: {
    // Blue-hour night with moon at Ashcrag Point
    skyTop: '#080B12',
    skyHorizon: '#1E2D3D',
    sunColor: '#B8CCE0',
    fogColor: '#0E141C',
    fogDensity: 0.00105,
    sunPos: [-280, 360, -680],
    sunIntensity: 1.45,
    hemiSky: '#4B6380',
    hemiGround: '#111317',
    hemiIntensity: 0.45,
  },
};

export interface AtmosphereRigProps {
  readonly location: WorldLocation;
  readonly tier: QualityTier;
}

export function AtmosphereRig({ location, tier }: AtmosphereRigProps) {
  const dirLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const skyDomeRef = useRef<THREE.Mesh | null>(null);
  const fogRef = useRef<THREE.FogExp2 | null>(null);

  const tierCfg = QUALITY_TIERS[tier];

  const skyResources = useMemo(() => {
    const geometry = new THREE.SphereGeometry(3650, 24, 16);
    const material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(PRESETS.realm.skyTop) },
        uHorizon: { value: new THREE.Color(PRESETS.realm.skyHorizon) },
        uSunDir: { value: new THREE.Vector3(0.4, 0.3, -0.8).normalize() },
        uSunColor: { value: new THREE.Color(PRESETS.realm.sunColor) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        varying vec3 vWorldPos;

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y * 1.35 + 0.08, 0.0001, 1.0);
          vec3 col = mix(uHorizon, uTop, pow(h, 0.65));
          float sunAmt = max(0.0001, dot(dir, normalize(uSunDir)));
          col += uSunColor * pow(sunAmt, 24.0) * 0.55;
          col += uSunColor * pow(sunAmt, 4.0) * 0.14;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    return { geometry, material };
  }, []);

  const targetColors = useMemo(
    () => ({
      skyTop: new THREE.Color(PRESETS.realm.skyTop),
      skyHorizon: new THREE.Color(PRESETS.realm.skyHorizon),
      sunColor: new THREE.Color(PRESETS.realm.sunColor),
      fogColor: new THREE.Color(PRESETS.realm.fogColor),
      hemiSky: new THREE.Color(PRESETS.realm.hemiSky),
      hemiGround: new THREE.Color(PRESETS.realm.hemiGround),
      sunDir: new THREE.Vector3(),
      sunPos: new THREE.Vector3(),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      skyResources.geometry.dispose();
      skyResources.material.dispose();
    };
  }, [skyResources]);

  useFrame((_state, delta) => {
    const preset = PRESETS[location];
    const step = 1 - Math.exp(-3.2 * Math.min(delta, 0.05));

    targetColors.skyTop.set(preset.skyTop);
    targetColors.skyHorizon.set(preset.skyHorizon);
    targetColors.sunColor.set(preset.sunColor);
    targetColors.fogColor.set(preset.fogColor);
    targetColors.hemiSky.set(preset.hemiSky);
    targetColors.hemiGround.set(preset.hemiGround);
    targetColors.sunPos.set(...preset.sunPos);
    targetColors.sunDir.copy(targetColors.sunPos).normalize();

    const skyMat = skyDomeRef.current?.material as
      THREE.ShaderMaterial | undefined;
    if (skyMat) {
      (skyMat.uniforms.uTop!.value as THREE.Color).lerp(
        targetColors.skyTop,
        step,
      );
      (skyMat.uniforms.uHorizon!.value as THREE.Color).lerp(
        targetColors.skyHorizon,
        step,
      );
      (skyMat.uniforms.uSunColor!.value as THREE.Color).lerp(
        targetColors.sunColor,
        step,
      );
      (skyMat.uniforms.uSunDir!.value as THREE.Vector3).lerp(
        targetColors.sunDir,
        step,
      );
    }

    if (dirLightRef.current) {
      dirLightRef.current.color.lerp(targetColors.sunColor, step);
      dirLightRef.current.position.lerp(targetColors.sunPos, step);
      dirLightRef.current.intensity = THREE.MathUtils.lerp(
        dirLightRef.current.intensity,
        preset.sunIntensity,
        step,
      );
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerp(targetColors.hemiSky, step);
      hemiLightRef.current.groundColor.lerp(targetColors.hemiGround, step);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        hemiLightRef.current.intensity,
        preset.hemiIntensity,
        step,
      );
    }

    if (fogRef.current) {
      fogRef.current.color.lerp(targetColors.fogColor, step);
      fogRef.current.density = THREE.MathUtils.lerp(
        fogRef.current.density,
        preset.fogDensity,
        step,
      );
    }
  });

  return (
    <>
      <fogExp2
        ref={fogRef}
        attach="fog"
        args={[PRESETS.realm.fogColor, PRESETS.realm.fogDensity]}
      />
      <mesh
        ref={skyDomeRef}
        geometry={skyResources.geometry}
        material={skyResources.material}
        renderOrder={-2}
      />
      <hemisphereLight
        ref={hemiLightRef}
        args={[
          PRESETS.realm.hemiSky,
          PRESETS.realm.hemiGround,
          PRESETS.realm.hemiIntensity,
        ]}
      />
      <directionalLight
        ref={dirLightRef}
        position={[...PRESETS.realm.sunPos]}
        intensity={PRESETS.realm.sunIntensity}
        color={PRESETS.realm.sunColor}
        castShadow={tierCfg.directionalShadow}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={50}
        shadow-camera-far={2400}
        shadow-camera-left={-950}
        shadow-camera-right={950}
        shadow-camera-top={950}
        shadow-camera-bottom={-950}
        shadow-bias={-0.0005}
      />
    </>
  );
}
