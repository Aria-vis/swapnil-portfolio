import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { QUALITY_TIERS, type QualityTier } from '@/core/config';
import { disposeObject3DTree } from '@/world/engine/residencyManager';
import { InteriorDustMotes } from './InteriorShared';

/**
 * Great Reading Hall (Scripts & Scrolls / Archive of Inkwater shell — Section 8.5 & 26.7 Unit 4e).
 */
export function ArchiveShell({ tier }: { readonly tier: QualityTier }) {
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
    <group ref={rootRef} name="interior-archive">
      <color attach="background" args={['#14100D']} />
      <fogExp2 attach="fog" args={['#14100D', 0.012]} />
      <hemisphereLight args={['#E5C899', '#2E241C', 1.15]} />
      <pointLight
        position={[0, 12, 16]}
        intensity={2.4}
        decay={0}
        distance={75}
        color="#E8B04A"
      />
      <pointLight
        position={[0, 12, -16]}
        intensity={2.4}
        decay={0}
        distance={75}
        color="#E8B04A"
      />
      <pointLight
        position={[0, 18, 0]}
        intensity={1.8}
        decay={0}
        distance={70}
        color="#F6E7B4"
      />

      {/* Flagstone floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[48, 86]} />
        <meshStandardMaterial color="#231D18" roughness={0.86} />
      </mesh>

      {/* Vaulted stone walls & oak reading bay bays */}
      {[-30, -15, 0, 15, 30].map((zPos, i) => (
        <group key={i} position={[0, 0, zPos]}>
          {/* Left & right oak bookshelf alcoves */}
          <mesh position={[-17, 10, 0]}>
            <boxGeometry args={[3.5, 20, 11]} />
            <meshStandardMaterial color="#3B291B" roughness={0.84} />
          </mesh>
          <mesh position={[17, 10, 0]}>
            <boxGeometry args={[3.5, 20, 11]} />
            <meshStandardMaterial color="#3B291B" roughness={0.84} />
          </mesh>
          {/* Overhead arched rib beams */}
          <mesh position={[0, 22, 0]}>
            <boxGeometry args={[38, 1.8, 1.8]} />
            <meshStandardMaterial color="#2E2219" roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Central Great Reading Table & brass astrolabe candelabrum */}
      <mesh position={[0, 2.2, 0]}>
        <boxGeometry args={[6.5, 1.2, 22]} />
        <meshStandardMaterial color="#4A3423" roughness={0.78} />
      </mesh>
      <mesh position={[0, 3.6, 0]}>
        <cylinderGeometry args={[0.3, 0.9, 1.8, 8]} />
        <meshStandardMaterial
          color="#C9A24B"
          metalness={0.9}
          roughness={0.35}
        />
      </mesh>

      <InteriorDustMotes count={QUALITY_TIERS[tier].interiorParticles} />
    </group>
  );
}
export default ArchiveShell;
