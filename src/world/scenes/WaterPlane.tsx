import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QUALITY_TIERS, type QualityTier } from '@/core/config';
import { type WorldLocation } from '@/core/stores';

export interface WaterPlaneProps {
  readonly tier: QualityTier;
  readonly location?: WorldLocation;
}

const SEA_THEMES: Record<
  WorldLocation,
  {
    readonly deep: string;
    readonly mid: string;
    readonly shallow: string;
    readonly glint: string;
    readonly mist: string;
    readonly sunDir: readonly [number, number, number];
  }
> = {
  realm: {
    deep: '#0C2838',
    mid: '#184A60',
    shallow: '#2F767B',
    glint: '#F6E2AC',
    mist: '#20323D',
    sunDir: [260, 235, -360],
  },
  map: {
    deep: '#0B2738',
    mid: '#174B61',
    shallow: '#2D757B',
    glint: '#F5DFAA',
    mist: '#192E3C',
    sunDir: [-480, 560, 420],
  },
  writing: {
    deep: '#0C293A',
    mid: '#1A4E63',
    shallow: '#327A80',
    glint: '#F6E7B4',
    mist: '#1F3440',
    sunDir: [-220, 480, 320],
  },
  designs: {
    deep: '#102E3F',
    mid: '#205164',
    shallow: '#37797E',
    glint: '#EDE6D6',
    mist: '#293944',
    sunDir: [360, 440, 260],
  },
  about: {
    deep: '#091E2D',
    mid: '#143B50',
    shallow: '#27616B',
    glint: '#E8B04A',
    mist: '#172531',
    sunDir: [-420, 140, -180],
  },
  contact: {
    deep: '#061420',
    mid: '#0F2C3F',
    shallow: '#1E4C58',
    glint: '#B8CCE0',
    mist: '#0D1924',
    sunDir: [-280, 360, -680],
  },
};

export function WaterPlane({ tier, location = 'map' }: WaterPlaneProps) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const waterMode = QUALITY_TIERS[tier].waterMode;

  const targetColors = useMemo(
    () => ({
      deep: new THREE.Color(SEA_THEMES.map.deep),
      mid: new THREE.Color(SEA_THEMES.map.mid),
      shallow: new THREE.Color(SEA_THEMES.map.shallow),
      glint: new THREE.Color(SEA_THEMES.map.glint),
      mist: new THREE.Color(SEA_THEMES.map.mist),
      sunDir: new THREE.Vector3(...SEA_THEMES.map.sunDir).normalize(),
    }),
    [],
  );

  const waterRes = useMemo(() => {
    const geometry = new THREE.CircleGeometry(3600, 96);
    geometry.rotateX(-Math.PI / 2);

    if (waterMode === 'static' || waterMode === 'none') {
      const material = new THREE.MeshStandardMaterial({
        color: '#154255',
        roughness: 0.28,
        metalness: 0.22,
      });
      return { geometry, material, isShader: false as const };
    }

    const theme = SEA_THEMES.map;
    const sunDir = new THREE.Vector3(...theme.sunDir).normalize();

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color(theme.deep) },
        uMid: { value: new THREE.Color(theme.mid) },
        uShallow: { value: new THREE.Color(theme.shallow) },
        uGlint: { value: new THREE.Color(theme.glint) },
        uMist: { value: new THREE.Color(theme.mist) },
        uFoam: { value: new THREE.Color('#D8E8EC') },
        uSunDir: { value: sunDir },
        uFresnelEnabled: { value: waterMode === 'fresnel' ? 1.0 : 0.0 },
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
        uniform vec3 uDeep;
        uniform vec3 uMid;
        uniform vec3 uShallow;
        uniform vec3 uGlint;
        uniform vec3 uMist;
        uniform vec3 uFoam;
        uniform vec3 uSunDir;
        uniform float uFresnelEnabled;
        varying vec3 vWorldPos;

        void main() {
          vec2 p = vWorldPos.xz;

          // Three calm layered ocean swells with analytical gradient for minimal waves
          float p1 = p.x * 0.017 + p.y * 0.011 + uTime * 0.42;
          float p2 = p.x * -0.028 + p.y * 0.031 - uTime * 0.56;
          float p3 = p.x * 0.072 + p.y * -0.064 + uTime * 0.85;

          float dx = cos(p1) * 0.017 * 1.15
                   + cos(p2) * -0.028 * 0.72
                   + cos(p3) * 0.072 * 0.32;
          float dz = cos(p1) * 0.011 * 1.15
                   + cos(p2) * 0.031 * 0.72
                   + cos(p3) * -0.064 * 0.32;

          vec3 normal = normalize(vec3(-dx, 1.0, -dz));
          float waveCrest = clamp((sin(p1) * 0.5 + sin(p2) * 0.35 + sin(p3) * 0.15) * 0.5 + 0.5, 0.0, 1.0);

          // Coastal shelf depth profile matching terrain island ellipse & Inkwater Lake
          float islandRadial = length(vec2(p.x * 0.94, p.y * 0.98));
          float lakeDist = length(vec2((p.x + 505.0) * 0.88, p.y - 235.0));

          float coastBand = 1.0 - smoothstep(980.0, 1380.0, islandRadial);
          float lakeBand = 1.0 - smoothstep(90.0, 175.0, lakeDist);
          float shallowMask = clamp(max(coastBand, lakeBand), 0.0, 1.0);
          float midBand = 1.0 - smoothstep(1150.0, 2100.0, islandRadial);

          vec3 waterCol = mix(uDeep, uMid, midBand * 0.82);
          waterCol = mix(waterCol, uShallow, shallowMask * 0.74);
          waterCol = mix(waterCol, uMid * 1.24, waveCrest * 0.2);

          // Gentle coastal surf whisper right along shoreline
          float waveEdge = sin(islandRadial * 0.055 - uTime * 1.15 + sin(p.x * 0.018) * 1.6);
          float coastSurf = clamp(1.0 - abs(islandRadial - 1072.0) / 36.0, 0.0, 1.0);
          float foamMask = smoothstep(0.32, 0.92, coastSurf * (0.62 + 0.38 * waveEdge));
          waterCol = mix(waterCol, uFoam, foamMask * 0.4);

          // Specular sun shimmer + sky Fresnel reflection across calm swells
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          vec3 sunDir = normalize(uSunDir);
          vec3 halfVec = normalize(sunDir + viewDir);

          float specPower = uFresnelEnabled > 0.5 ? 88.0 : 52.0;
          float spec = pow(max(dot(normal, halfVec), 0.0), specPower);
          waterCol += uGlint * spec * (uFresnelEnabled > 0.5 ? 0.5 : 0.26);

          if (uFresnelEnabled > 0.5) {
            float fresnel = pow(max(0.0001, 1.0 - max(0.0, dot(viewDir, normal))), 3.5);
            waterCol = mix(waterCol, mix(uMid, uGlint, 0.24), fresnel * 0.32);
          }

          // Smooth horizon mist fade while staying opaque against underlying skyDome
          float dist = length(p);
          float horizonMist = smoothstep(1900.0, 3550.0, dist);
          waterCol = mix(waterCol, uMist, horizonMist * 0.82);

          // Slight coastal translucency right along shallow beach; 100% opaque sea offshore
          float offshoreAlpha = mix(0.86, 1.0, smoothstep(1040.0, 1140.0, islandRadial));
          float alpha = lakeDist < 175.0 ? 0.9 : offshoreAlpha;
          gl_FragColor = vec4(waterCol, alpha);
        }
      `,
    });
    return { geometry, material, isShader: true as const };
  }, [waterMode]);

  useEffect(() => {
    return () => {
      waterRes.geometry.dispose();
      waterRes.material.dispose();
    };
  }, [waterRes]);

  useFrame((_state, delta) => {
    if (!waterRes.isShader) {
      return;
    }
    const mat = meshRef.current?.material as THREE.ShaderMaterial | undefined;
    if (!mat) {
      return;
    }
    const clampedDelta = Math.min(delta, 0.05);
    mat.uniforms.uTime!.value =
      (mat.uniforms.uTime!.value as number) + clampedDelta;

    const theme = SEA_THEMES[location];
    const step = 1 - Math.exp(-3.2 * clampedDelta);
    targetColors.deep.set(theme.deep);
    targetColors.mid.set(theme.mid);
    targetColors.shallow.set(theme.shallow);
    targetColors.glint.set(theme.glint);
    targetColors.mist.set(theme.mist);
    targetColors.sunDir.set(...theme.sunDir).normalize();

    (mat.uniforms.uDeep!.value as THREE.Color).lerp(targetColors.deep, step);
    (mat.uniforms.uMid!.value as THREE.Color).lerp(targetColors.mid, step);
    (mat.uniforms.uShallow!.value as THREE.Color).lerp(
      targetColors.shallow,
      step,
    );
    (mat.uniforms.uGlint!.value as THREE.Color).lerp(targetColors.glint, step);
    (mat.uniforms.uMist!.value as THREE.Color).lerp(targetColors.mist, step);
    (mat.uniforms.uSunDir!.value as THREE.Vector3).lerp(
      targetColors.sunDir,
      step,
    );
  });

  return (
    <mesh
      ref={meshRef}
      position={[0, 0, 0]}
      geometry={waterRes.geometry}
      material={waterRes.material}
      renderOrder={1}
    />
  );
}
