import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QUALITY_TIERS, WORLD_CONFIG, type QualityTier } from '@/core/config';

export interface WaterPlaneProps {
  readonly tier: QualityTier;
}

export function WaterPlane({ tier }: WaterPlaneProps) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const waterMode = QUALITY_TIERS[tier].waterMode;

  const waterRes = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(5200, 5200, 1, 1);
    geometry.rotateX(-Math.PI / 2);

    if (waterMode === 'static' || waterMode === 'none') {
      const material = new THREE.MeshStandardMaterial({
        color: '#193533',
        roughness: 0.42,
        metalness: 0.25,
      });
      return { geometry, material, isShader: false as const };
    }

    const material = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color('#132425') },
        uShallow: { value: new THREE.Color('#2F6F66') },
        uRim: { value: new THREE.Color('#E8B04A') },
        uFresnelEnabled: { value: waterMode === 'fresnel' ? 1.0 : 0.0 },
        uContinentRadius: { value: WORLD_CONFIG.halfSize * 0.85 },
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
        uniform vec3 uShallow;
        uniform vec3 uRim;
        uniform float uFresnelEnabled;
        uniform float uContinentRadius;
        varying vec3 vWorldPos;

        void main() {
          float w1 = sin(vWorldPos.x * 0.045 + uTime * 0.9) * cos(vWorldPos.z * 0.042 - uTime * 0.7);
          float w2 = sin((vWorldPos.x + vWorldPos.z) * 0.09 - uTime * 1.15);
          float ripple = (w1 + w2 * 0.5) * 0.5 + 0.5;

          float r = length(vWorldPos.xz);
          float shoreBand = 1.0 - smoothstep(uContinentRadius - 140.0, uContinentRadius + 160.0, r);
          vec3 col = mix(uDeep, uShallow, shoreBand * 0.65);

          if (uFresnelEnabled > 0.5) {
            vec3 viewDir = normalize(cameraPosition - vWorldPos);
            float fresnel = pow(max(0.0001, 1.0 - max(0.0, viewDir.y)), 3.2);
            col = mix(col, uRim * 0.72, fresnel * 0.32 + ripple * 0.08);
          } else {
            col += ripple * 0.035;
          }

          float farFade = smoothstep(2550.0, 1400.0, r);
          gl_FragColor = vec4(col, 0.92 * farFade + 0.08);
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
    if (mat) {
      mat.uniforms.uTime!.value =
        (mat.uniforms.uTime!.value as number) + Math.min(delta, 0.05);
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={[0, 0, 0]}
      geometry={waterRes.geometry}
      material={waterRes.material}
    />
  );
}
