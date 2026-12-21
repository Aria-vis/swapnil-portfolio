import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ABOUT_CHAPTERS,
  QUALITY_TIERS,
  type AboutChapter,
  type QualityTier,
} from '@/core/config';
import { disposeObject3DTree } from '@/world/engine/residencyManager';
import { InteriorDustMotes } from './InteriorShared';

export interface TowerShellProps {
  readonly tier: QualityTier;
  readonly activeChapter?: AboutChapter;
  readonly onSelectChapter?: (chapter: AboutChapter) => void;
  readonly onHoverChapter?: (label: string | null) => void;
}

const FLOOR_CHAPTERS: ReadonlyArray<{
  readonly chapter: AboutChapter;
  readonly label: string;
  readonly y: number;
  readonly angle: number;
}> = [
  { chapter: 'story', label: 'Floor I · Story', y: 8, angle: 0.4 },
  { chapter: 'education', label: 'Floor II · Education', y: 19, angle: 1.45 },
  { chapter: 'skills', label: 'Floor III · Skills', y: 30, angle: 2.5 },
  { chapter: 'experience', label: 'Floor IV · Experience', y: 41, angle: 3.55 },
  { chapter: 'journey', label: 'Floor V · Journey', y: 52, angle: 4.6 },
  { chapter: 'resume', label: 'The Lantern · Resume', y: 63, angle: 5.65 },
];

/**
 * Tower of Chronicles (About 5 chambers + Starlight Lantern Resume — Section 8.5 & 14).
 */
export function TowerShell({
  tier,
  activeChapter = 'story',
  onSelectChapter,
  onHoverChapter,
}: TowerShellProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const [hoveredChapter, setHoveredChapter] = useState<AboutChapter | null>(
    null,
  );

  useEffect(() => {
    const node = rootRef.current;
    return () => {
      if (node) {
        disposeObject3DTree(node);
      }
    };
  }, []);

  useEffect(() => {
    document.body.style.cursor = hoveredChapter ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredChapter]);

  const steps = Array.from({ length: 24 }, (_, idx) => {
    const angle = idx * 0.42;
    const y = 2 + idx * 2.5;
    return { angle, y };
  });

  return (
    <group ref={rootRef} name="interior-tower">
      <color attach="background" args={['#10131C']} />
      <fogExp2 attach="fog" args={['#10131C', 0.011]} />
      <hemisphereLight args={['#6E85A8', '#3A2E22', 1.05]} />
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
        position={[0, 62, 0]}
        intensity={2.3}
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

      {/* Spiral stair treads rising toward Lantern Room */}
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

      {/* 6 Interactive Chapter Platforms synced with /about/:chapter */}
      {FLOOR_CHAPTERS.map(({ chapter, label, y, angle }) => {
        if (!ABOUT_CHAPTERS.includes(chapter)) {
          return null;
        }
        const active = chapter === activeChapter || chapter === hoveredChapter;
        const isLantern = chapter === 'resume';
        return (
          <group
            key={chapter}
            position={[Math.cos(angle) * 12, y, Math.sin(angle) * 12]}
            onPointerOver={(event) => {
              event.stopPropagation();
              setHoveredChapter(chapter);
              onHoverChapter?.(label);
            }}
            onPointerOut={(event) => {
              event.stopPropagation();
              setHoveredChapter(null);
              onHoverChapter?.(null);
            }}
            onClick={(event) => {
              event.stopPropagation();
              onSelectChapter?.(chapter);
            }}
          >
            <mesh>
              <cylinderGeometry args={[3.2, 3.6, 1.1, 10]} />
              <meshStandardMaterial
                color={active ? '#E8B04A' : isLantern ? '#8BA9CC' : '#6F6354'}
                emissive={
                  active ? '#C9A24B' : isLantern ? '#2B405C' : '#000000'
                }
                emissiveIntensity={active ? 0.5 : 0.2}
                roughness={0.62}
              />
            </mesh>
            <mesh position={[0, 1.4, 0]}>
              <octahedronGeometry args={[0.85, 0]} />
              <meshStandardMaterial
                color="#F2E9D0"
                emissive={active ? '#E8B04A' : '#8BA9CC'}
                emissiveIntensity={active ? 0.8 : 0.35}
              />
            </mesh>
          </group>
        );
      })}

      <InteriorDustMotes count={QUALITY_TIERS[tier].interiorParticles} />
    </group>
  );
}
export default TowerShell;
