import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ABOUT_CHAPTERS,
  QUALITY_TIERS,
  type AboutChapter,
  type QualityTier,
} from '@/core/config';
import { disposeObject3DTree } from '@/world/engine/residencyManager';
import { InteriorDustMotes } from './InteriorShared';
import { buildTowerChamberPlacements } from './towerLayout';

export interface TowerShellProps {
  readonly tier: QualityTier;
  readonly chapters?: readonly AboutChapter[];
  readonly activeChapter?: AboutChapter;
  readonly onSelectChapter?: (chapter: AboutChapter) => void;
  readonly onHoverChapter?: (label: string | null) => void;
}

/**
 * Tower of Chronicles (About 5 chambers + Starlight Lantern Resume — Section 8.5 & 14).
 */
export function TowerShell({
  tier,
  chapters = ABOUT_CHAPTERS,
  activeChapter,
  onSelectChapter,
  onHoverChapter,
}: TowerShellProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const [hoveredChapter, setHoveredChapter] = useState<AboutChapter | null>(
    null,
  );

  const chamberPlacements = useMemo(
    () => buildTowerChamberPlacements(chapters),
    [chapters],
  );
  const resolvedActive = activeChapter ?? chapters[0];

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
      <fogExp2 attach="fog" args={['#10131C', 0.0085]} />
      <hemisphereLight args={['#8AA2C4', '#4B3C2E', 1.35]} />
      <pointLight
        position={[0, 14, 0]}
        intensity={2.8}
        decay={0}
        distance={65}
        color="#E8B04A"
      />
      <pointLight
        position={[0, 36, 0]}
        intensity={2.4}
        decay={0}
        distance={65}
        color="#D4AE5A"
      />
      <pointLight
        position={[0, 58, 0]}
        intensity={2.6}
        decay={0}
        distance={65}
        color="#9CBBE0"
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
          metalness={0.78}
          roughness={0.35}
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
          <meshStandardMaterial color="#5A5146" roughness={0.84} />
        </mesh>
      ))}

      {/* Interactive Chapter Chambers synced with active floor */}
      {chamberPlacements.map(({ chapter, label, y, x, z }) => {
        const isLanded = chapter === resolvedActive;
        const active = isLanded || chapter === hoveredChapter;
        const isLantern = chapter === 'resume';
        return (
          <group
            key={chapter}
            position={[x, y, z]}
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
            {isLanded && (
              <pointLight
                position={[0, 4.5, 0]}
                intensity={7}
                distance={30}
                decay={1.2}
                color={isLantern ? '#9EC2EA' : '#FFD16E'}
              />
            )}
            <mesh>
              <cylinderGeometry args={[3.3, 3.7, 1.1, 12]} />
              <meshStandardMaterial
                color={active ? '#F0BD59' : isLantern ? '#6D88AB' : '#5E5346'}
                emissive={
                  isLanded
                    ? isLantern
                      ? '#4E80B8'
                      : '#D99B32'
                    : active
                      ? '#8F6A23'
                      : '#000000'
                }
                emissiveIntensity={isLanded ? 0.85 : active ? 0.45 : 0.08}
                roughness={0.55}
              />
            </mesh>
            {isLanded && (
              <mesh position={[0, 0.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[3.5, 0.14, 8, 24]} />
                <meshBasicMaterial color={isLantern ? '#B3D4F7' : '#FFE084'} />
              </mesh>
            )}
            <mesh position={[0, 1.6, 0]}>
              <octahedronGeometry args={[0.92, 0]} />
              <meshStandardMaterial
                color="#F6EED8"
                emissive={
                  isLanded
                    ? isLantern
                      ? '#9EC2EA'
                      : '#FFD16E'
                    : isLantern
                      ? '#557396'
                      : '#6A5B44'
                }
                emissiveIntensity={isLanded ? 1.35 : active ? 0.7 : 0.22}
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
