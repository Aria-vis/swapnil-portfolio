import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { QUALITY_TIERS, type QualityTier } from '@/core/config';
import { disposeObject3DTree } from '@/world/engine/residencyManager';
import { InteriorDustMotes } from './InteriorShared';

/**
 * Tower of Chronicles (About spiral chambers shell — Section 8.5 & 26.7 Unit 4e).
 */
export function TowerShell({ tier }: { readonly tier: QualityTier }) {
  const rootRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const node = rootRef.current;
    return () => {
      if (node) {
        disposeObject3DTree(node);
      }
    };
  }, []);

  const steps = Array.from({ length: 24 }, (_, idx) => {
    const angle = idx * 0.42;
    const y = 2 + idx * 2.4;
    return { angle, y };
  });

  return (
    <group ref={rootRef} name="interior-tower">
      <color attach="background" args={['#10131C']} />
      <fogExp2 attach="fog" args={['#10131C', 0.011]} />
      <hemisphereLight args={['#6E85A8', '#3A2E22', 1.05]} />
      {/* Dusk gold at lower chamber -> deep blue starlight at Lantern top */}
      <pointLight
        position={[0, 10, 0]}
        intensity={2.5}
        decay={0}
        distance={55}
        color="#E8B04A"
      />
      <pointLight
        position={[0, 34, 0]}
        intensity={2.0}
        decay={0}
        distance={55}
        color="#C9A24B"
      />
      <pointLight
        position={[0, 60, 0]}
        intensity={2.2}
        decay={0}
        distance={60}
        color="#8BA9CC"
      />

      {/* Exterior cylindrical stone tower interior wall */}
      <mesh position={[0, 36, 0]}>
        <cylinderGeometry args={[20, 20, 74, 16, 1, true]} />
        <meshStandardMaterial
          color="#38322C"
          roughness={0.9}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Central brass astrolabe spine */}
      <mesh position={[0, 36, 0]}>
        <cylinderGeometry args={[1.6, 2.2, 74, 12]} />
        <meshStandardMaterial
          color="#C9A24B"
          metalness={0.85}
          roughness={0.38}
        />
      </mesh>

      {/* Spiral stair landings rising toward Lantern Room */}
      {steps.map(({ angle, y }, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(angle) * 10, y, Math.sin(angle) * 10]}
          rotation={[0, -angle, 0]}
        >
          <boxGeometry args={[8.5, 0.9, 4.5]} />
          <meshStandardMaterial color="#524A40" roughness={0.86} />
        </mesh>
      ))}

      <InteriorDustMotes count={QUALITY_TIERS[tier].interiorParticles} />
    </group>
  );
}
export default TowerShell;
