import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function InteriorDustMotes({ count }: { readonly count: number }) {
  const pointsRef = useRef<THREE.Points | null>(null);

  const res = useMemo(() => {
    const safe = Math.max(0, count);
    const positions = new Float32Array(safe * 3);
    const phases = new Float32Array(safe);
    for (let i = 0; i < safe; i++) {
      const h1 = ((i * 61 + 11) % 997) / 997;
      const h2 = ((i * 137 + 29) % 991) / 991;
      const h3 = ((i * 211 + 53) % 983) / 983;
      positions[i * 3] = (h1 - 0.5) * 32;
      positions[i * 3 + 1] = 2 + h2 * 22;
      positions[i * 3 + 2] = (h3 - 0.5) * 56;
      phases[i] = h1 * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#F6E7B4') },
      },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        uniform float uTime;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.y += sin(uTime * 0.45 + aPhase) * 0.8;
          p.x += cos(uTime * 0.32 + aPhase) * 0.4;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = clamp(16.0 / max(1.0, -mv.z), 1.5, 4.0);
          vAlpha = 0.25 + 0.25 * sin(uTime + aPhase);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float r = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.1, r) * vAlpha;
          gl_FragColor = vec4(uColor * a, a);
        }
      `,
    });

    return { geometry, material };
  }, [count]);

  useEffect(() => {
    return () => {
      res.geometry.dispose();
      res.material.dispose();
    };
  }, [res]);

  useFrame((_state, delta) => {
    const mat = pointsRef.current?.material as THREE.ShaderMaterial | undefined;
    if (mat) {
      mat.uniforms.uTime!.value =
        (mat.uniforms.uTime!.value as number) + Math.min(delta, 0.05);
    }
  });

  if (count <= 0) {
    return null;
  }

  return (
    <points ref={pointsRef} geometry={res.geometry} material={res.material} />
  );
}
