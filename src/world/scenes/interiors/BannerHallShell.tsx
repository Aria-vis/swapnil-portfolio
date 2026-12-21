import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { QUALITY_TIERS, type QualityTier } from '@/core/config';
import { disposeObject3DTree } from '@/world/engine/residencyManager';
import { InteriorDustMotes } from './InteriorShared';

/**
 * Banner Hall (Designs / Banner Court of Calderwick shell — Section 8.5 & 26.7 Unit 4e).
 */
export function BannerHallShell({ tier }: { readonly tier: QualityTier }) {
  const rootRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const node = rootRef.current;
    return () => {
      if (node) {
        disposeObject3DTree(node);
      }
    };
  }, []);

  return (
    <group ref={rootRef} name="interior-banner-hall">
      <color attach="background" args={['#1A1714']} />
      <fogExp2 attach="fog" args={['#1A1714', 0.01]} />
      <hemisphereLight args={['#EDE6D6', '#3A2E22', 1.25]} />
      <pointLight
        position={[0, 18, 22]}
        intensity={2.4}
        decay={0}
        distance={85}
        color="#EDE6D6"
      />
      <pointLight
        position={[0, 18, -22]}
        intensity={2.4}
        decay={0}
        distance={85}
        color="#EDE6D6"
      />

      {/* Colonnade floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[44, 102]} />
        <meshStandardMaterial color="#2A2622" roughness={0.8} />
      </mesh>

      {/* Center carpet runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <planeGeometry args={[8, 92]} />
        <meshStandardMaterial color="#4D1A1C" roughness={0.92} />
      </mesh>

      {/* Colonnade pillars & empty brass banner hanging bars */}
      {[-36, -24, -12, 0, 12, 24, 36].map((zPos, i) => (
        <group key={i} position={[0, 0, zPos]}>
          <mesh position={[-13, 10, 0]}>
            <cylinderGeometry args={[1.1, 1.35, 20, 10]} />
            <meshStandardMaterial color="#5C5349" roughness={0.85} />
          </mesh>
          <mesh position={[13, 10, 0]}>
            <cylinderGeometry args={[1.1, 1.35, 20, 10]} />
            <meshStandardMaterial color="#5C5349" roughness={0.85} />
          </mesh>
          <mesh position={[-13, 15.5, 0]}>
            <boxGeometry args={[0.4, 0.4, 6]} />
            <meshStandardMaterial
              color="#C9A24B"
              metalness={0.9}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[13, 15.5, 0]}>
            <boxGeometry args={[0.4, 0.4, 6]} />
            <meshStandardMaterial
              color="#C9A24B"
              metalness={0.9}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}

      <InteriorDustMotes count={QUALITY_TIERS[tier].interiorParticles} />
    </group>
  );
}
export default BannerHallShell;
