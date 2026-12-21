import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { QUALITY_TIERS, type QualityTier } from '@/core/config';
import { disposeObject3DTree } from '@/world/engine/residencyManager';
import { InteriorDustMotes } from './InteriorShared';

/**
 * The Rookery Chamber (Send a Raven / Contact shell — Section 8.5 & 26.7 Unit 4e).
 */
export function RookeryShell({ tier }: { readonly tier: QualityTier }) {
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
    <group ref={rootRef} name="interior-rookery">
      <color attach="background" args={['#0B1018']} />
      <fogExp2 attach="fog" args={['#0B1018', 0.014]} />
      <hemisphereLight args={['#7A94B8', '#2A221C', 1.0]} />
      <pointLight
        position={[2, 6, -4]}
        intensity={2.4}
        decay={0}
        distance={45}
        color="#E8B04A"
      />
      <pointLight
        position={[0, 14, -22]}
        intensity={2.0}
        decay={0}
        distance={55}
        color="#9BB6D6"
      />

      {/* Circular stone chamber floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[18, 12]} />
        <meshStandardMaterial color="#211D1A" roughness={0.88} />
      </mesh>

      {/* Stone enclosure wall */}
      <mesh position={[0, 11, 0]}>
        <cylinderGeometry args={[18, 18, 22, 12, 1, true]} />
        <meshStandardMaterial
          color="#312B26"
          roughness={0.9}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Correspondence desk + parchment pad + brass candle */}
      <mesh position={[0, 2.5, -5]}>
        <boxGeometry args={[8.5, 1.0, 4.2]} />
        <meshStandardMaterial color="#422E1E" roughness={0.78} />
      </mesh>
      <mesh position={[0, 3.05, -4.8]}>
        <boxGeometry args={[2.2, 0.08, 1.6]} />
        <meshStandardMaterial color="#E6D9B8" roughness={0.9} />
      </mesh>
      <mesh position={[2.6, 3.55, -5.2]}>
        <cylinderGeometry args={[0.25, 0.35, 1.1, 8]} />
        <meshStandardMaterial
          color="#C9A24B"
          metalness={0.9}
          roughness={0.35}
        />
      </mesh>

      {/* Arched moonlit cliff window glow */}
      <mesh position={[0, 10, -16.8]}>
        <planeGeometry args={[6.5, 11]} />
        <meshBasicMaterial color="#1E3045" />
      </mesh>

      <InteriorDustMotes count={QUALITY_TIERS[tier].interiorParticles} />
    </group>
  );
}
export default RookeryShell;
