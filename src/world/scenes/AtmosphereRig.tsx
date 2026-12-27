import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QUALITY_TIERS, type QualityTier } from '@/core/config';
import { usePrefsStore, type WorldLocation } from '@/core/stores';

interface LightingPreset {
  readonly skyTop: string;
  readonly skyHorizon: string;
  readonly sunColor: string;
  readonly cloudTint: string;
  readonly cloudOpacity: number;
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
    skyTop: '#141B2B',
    skyHorizon: '#9C7E5E',
    sunColor: '#F6E7B4',
    cloudTint: '#E9CFA8',
    cloudOpacity: 0.22,
    fogColor: '#2B2825',
    fogDensity: 0.00055,
    sunPos: [260, 235, -360],
    sunIntensity: 2.75,
    hemiSky: '#B2C2D4',
    hemiGround: '#5C4834',
    hemiIntensity: 1.05,
  },
  map: {
    // Late afternoon clear coastal sky meeting ocean horizon
    skyTop: '#16253A',
    skyHorizon: '#638096',
    sunColor: '#F5DFAA',
    cloudTint: '#E3EAEF',
    cloudOpacity: 0.24,
    fogColor: '#273542',
    fogDensity: 0.00028,
    sunPos: [-480, 560, 420],
    sunIntensity: 2.35,
    hemiSky: '#9EB3C8',
    hemiGround: '#3A3126',
    hemiIntensity: 0.78,
  },
  writing: {
    // Soft bright midday coastal haze
    skyTop: '#1E2F42',
    skyHorizon: '#879BA8',
    sunColor: '#F6E7B4',
    cloudTint: '#ECF1F4',
    cloudOpacity: 0.22,
    fogColor: '#2E3438',
    fogDensity: 0.00045,
    sunPos: [-220, 480, 320],
    sunIntensity: 2.2,
    hemiSky: '#B8C8D4',
    hemiGround: '#352C22',
    hemiIntensity: 0.78,
  },
  designs: {
    // Overcast bright day at Banner Court
    skyTop: '#2B3844',
    skyHorizon: '#909AA0',
    sunColor: '#EDE6D6',
    cloudTint: '#E6ECEF',
    cloudOpacity: 0.26,
    fogColor: '#363A3D',
    fogDensity: 0.00048,
    sunPos: [360, 440, 260],
    sunIntensity: 1.85,
    hemiSky: '#C4C6C0',
    hemiGround: '#3D352B',
    hemiIntensity: 0.9,
  },
  about: {
    // Dusk deepening as you climb
    skyTop: '#111626',
    skyHorizon: '#7A5D52',
    sunColor: '#E8B04A',
    cloudTint: '#C8A89A',
    cloudOpacity: 0.18,
    fogColor: '#222126',
    fogDensity: 0.0006,
    sunPos: [-420, 140, -180],
    sunIntensity: 2.15,
    hemiSky: '#687594',
    hemiGround: '#241B16',
    hemiIntensity: 0.56,
  },
  contact: {
    // Blue-hour moonlit night at Ashcrag Point
    skyTop: '#070B14',
    skyHorizon: '#1C2D40',
    sunColor: '#B8CCE0',
    cloudTint: '#6B85A3',
    cloudOpacity: 0.16,
    fogColor: '#0E151E',
    fogDensity: 0.00065,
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
    const geometry = new THREE.SphereGeometry(5200, 32, 20);
    const material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uTop: { value: new THREE.Color(PRESETS.realm.skyTop) },
        uHorizon: { value: new THREE.Color(PRESETS.realm.skyHorizon) },
        uSunDir: { value: new THREE.Vector3(0.4, 0.3, -0.8).normalize() },
        uSunColor: { value: new THREE.Color(PRESETS.realm.sunColor) },
        uCloudTint: { value: new THREE.Color(PRESETS.realm.cloudTint) },
        uCloudOpacity: { value: PRESETS.realm.cloudOpacity },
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
        uniform float uTime;
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uCloudTint;
        uniform float uCloudOpacity;
        varying vec3 vWorldPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float valueNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
        }

        float cloudFbm(vec2 p) {
          float v = 0.0;
          float amp = 0.52;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 4; i++) {
            v += amp * valueNoise(p);
            p = rot * p * 2.04 + vec2(7.1, 13.4);
            amp *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y * 1.45 + 0.02, 0.0001, 1.0);
          vec3 col = mix(uHorizon, uTop, pow(h, 0.62));

          float sunAmt = max(0.0001, dot(dir, normalize(uSunDir)));
          col += uSunColor * pow(sunAmt, 28.0) * 0.42;
          col += uSunColor * pow(sunAmt, 5.0) * 0.12;

          // Subtle drifting high-altitude cloud wisps above the horizon
          if (dir.y > 0.02) {
            vec2 skyUv = dir.xz / (dir.y + 0.24);
            vec2 drift = vec2(uTime * 0.014, uTime * 0.006);
            float n = cloudFbm(skyUv * 0.9 + drift);
            float wispy = smoothstep(0.52, 0.86, n);
            float horizonFade = smoothstep(0.02, 0.28, dir.y);
            vec3 litCloud = mix(uCloudTint, uSunColor, pow(sunAmt, 3.0) * 0.35);
            col = mix(col, litCloud, wispy * horizonFade * uCloudOpacity);
          }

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
      cloudTint: new THREE.Color(PRESETS.realm.cloudTint),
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
    const dt = Math.min(delta, 0.05);
    const step = 1 - Math.exp(-3.2 * dt);
    const reduced = Boolean(usePrefsStore.getState().reduceMotion);

    targetColors.skyTop.set(preset.skyTop);
    targetColors.skyHorizon.set(preset.skyHorizon);
    targetColors.sunColor.set(preset.sunColor);
    targetColors.cloudTint.set(preset.cloudTint);
    targetColors.fogColor.set(preset.fogColor);
    targetColors.hemiSky.set(preset.hemiSky);
    targetColors.hemiGround.set(preset.hemiGround);
    targetColors.sunPos.set(...preset.sunPos);
    targetColors.sunDir.copy(targetColors.sunPos).normalize();

    const skyMat = skyDomeRef.current?.material as
      THREE.ShaderMaterial | undefined;
    if (skyMat) {
      if (!reduced) {
        skyMat.uniforms.uTime!.value =
          (skyMat.uniforms.uTime!.value as number) + dt;
      }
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
      (skyMat.uniforms.uCloudTint!.value as THREE.Color).lerp(
        targetColors.cloudTint,
        step,
      );
      skyMat.uniforms.uCloudOpacity!.value = THREE.MathUtils.lerp(
        skyMat.uniforms.uCloudOpacity!.value as number,
        preset.cloudOpacity,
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
