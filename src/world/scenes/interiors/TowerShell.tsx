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

  const steps = Array.from({ length: 44 }, (_, idx) => {
    const angle = 0.2 + idx * 0.22;
    const y = 3 + idx * 1.35;
    return { angle, y };
  });

  const pillars = Array.from(
    { length: 12 },
    (_, idx) => (idx / 12) * Math.PI * 2,
  );

  return (
    <group ref={rootRef} name="interior-tower">
      <color attach="background" args={['#0E121B']} />
      <fogExp2 attach="fog" args={['#0E121B', 0.006]} />
      <hemisphereLight args={['#8CA6CC', '#3E3124', 1.25]} />
      <pointLight
        position={[0, 14, 0]}
        intensity={2.4}
        decay={0}
        distance={80}
        color="#E8B04A"
      />
      <pointLight
        position={[0, 36, 0]}
        intensity={2.2}
        decay={0}
        distance={80}
        color="#D4AE5A"
      />
      <pointLight
        position={[0, 58, 0]}
        intensity={2.4}
        decay={0}
        distance={80}
        color="#9CBBE0"
      />

      {/* Exterior cylindrical stone tower interior wall */}
      <mesh position={[0, 38, 0]}>
        <cylinderGeometry args={[30, 30, 82, 24, 1, true]} />
        <meshStandardMaterial
          color="#242225"
          roughness={0.92}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Perimeter gothic wall buttress ribs */}
      {pillars.map((pAngle, i) => (
        <mesh
          key={i}
          position={[Math.cos(pAngle) * 28.6, 38, Math.sin(pAngle) * 28.6]}
        >
          <boxGeometry args={[1.6, 82, 1.6]} />
          <meshStandardMaterial color="#342E28" roughness={0.88} />
        </mesh>
      ))}

      {/* Central slender brass astrolabe spine */}
      <mesh position={[0, 38, 0]}>
        <cylinderGeometry args={[1.1, 1.45, 82, 16]} />
        <meshStandardMaterial
          color="#C9A24B"
          metalness={0.8}
          roughness={0.34}
        />
      </mesh>

      {/* Open spiral stair treads + delicate brass balustrade posts */}
      {steps.map(({ angle, y }, idx) => (
        <group
          key={idx}
          position={[Math.cos(angle) * 8.2, y, Math.sin(angle) * 8.2]}
          rotation={[0, -angle, 0]}
        >
          <mesh>
            <boxGeometry args={[4.2, 0.48, 2.2]} />
            <meshStandardMaterial color="#5C5347" roughness={0.82} />
          </mesh>
          <mesh position={[1.9, 0.85, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.3, 6]} />
            <meshStandardMaterial
              color="#C9A24B"
              metalness={0.85}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}

      {/* Interactive Chapter Balconies synced with active floor */}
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
                position={[0, 3.8, 0]}
                intensity={7.5}
                distance={36}
                decay={1.2}
                color={isLantern ? '#9EC2EA' : '#FFD16E'}
              />
            )}
            <mesh>
              <cylinderGeometry args={[2.3, 2.6, 0.72, 16]} />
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
              <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[2.45, 0.08, 8, 28]} />
                <meshBasicMaterial color={isLantern ? '#B3D4F7' : '#FFE084'} />
              </mesh>
            )}
            <mesh position={[0, 1.35, 0]}>
              <octahedronGeometry args={[0.62, 0]} />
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
