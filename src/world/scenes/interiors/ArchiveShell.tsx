import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { PortfolioWriting } from '@/content/portfolioTypes';
import { QUALITY_TIERS, type QualityTier } from '@/core/config';
import { disposeObject3DTree } from '@/world/engine/residencyManager';
import { InteriorDustMotes } from './InteriorShared';

export interface ArchiveShellProps {
  readonly tier: QualityTier;
  readonly articles?: readonly PortfolioWriting[];
  readonly onSelectArticle?: (slug: string) => void;
  readonly onHoverArticle?: (title: string | null) => void;
}

/**
 * Great Reading Hall (Scripts & Scrolls / Archive of Inkwater shell — Section 8.5 & 12).
 */
export function ArchiveShell({
  tier,
  articles = [],
  onSelectArticle,
  onHoverArticle,
}: ArchiveShellProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  useEffect(() => {
    const node = rootRef.current;
    return () => {
      if (node) {
        disposeObject3DTree(node);
      }
    };
  }, []);

  useEffect(() => {
    document.body.style.cursor = hoveredSlug ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredSlug]);

  const bayZs = [-30, -15, 0, 15, 30];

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

      {/* Vaulted stone walls & oak reading bays */}
      {bayZs.map((zPos, i) => (
        <group key={i} position={[0, 0, zPos]}>
          <mesh position={[-17, 10, 0]}>
            <boxGeometry args={[3.5, 20, 11]} />
            <meshStandardMaterial color="#3B291B" roughness={0.84} />
          </mesh>
          <mesh position={[17, 10, 0]}>
            <boxGeometry args={[3.5, 20, 11]} />
            <meshStandardMaterial color="#3B291B" roughness={0.84} />
          </mesh>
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

      {/* Interactive bound scrolls placed along reading alcoves (2 tiers x 5 bays x 2 sides = 20 slots) */}
      {articles.slice(0, 20).map((article, idx) => {
        const shelfTier = Math.floor(idx / 10);
        const side = idx % 2 === 0 ? -1 : 1;
        const bayIndex = Math.floor((idx % 10) / 2);
        const zPos =
          (bayZs[bayIndex % bayZs.length] ?? 0) +
          (shelfTier === 1 ? 1.5 : -1.5);
        const yPos = shelfTier === 0 ? 6.4 : 11.4;
        const isHovered = hoveredSlug === article.slug;
        return (
          <group
            key={article.slug}
            position={[side * 14.8, yPos, zPos]}
            onPointerOver={(event) => {
              event.stopPropagation();
              setHoveredSlug(article.slug);
              onHoverArticle?.(article.title);
            }}
            onPointerOut={(event) => {
              event.stopPropagation();
              setHoveredSlug(null);
              onHoverArticle?.(null);
            }}
            onClick={(event) => {
              event.stopPropagation();
              onSelectArticle?.(article.slug);
            }}
          >
            <mesh>
              <boxGeometry args={[1.4, 3.6, 4.4]} />
              <meshStandardMaterial
                color={isHovered ? '#E8B04A' : '#8E1B1F'}
                emissive={isHovered ? '#C9A24B' : '#3A2116'}
                emissiveIntensity={isHovered ? 0.65 : 0.2}
                roughness={0.55}
              />
            </mesh>
            <mesh position={[-side * 0.75, 0, 0]}>
              <boxGeometry args={[0.16, 3.2, 3.8]} />
              <meshStandardMaterial color="#E6D9B8" roughness={0.85} />
            </mesh>
          </group>
        );
      })}

      <InteriorDustMotes count={QUALITY_TIERS[tier].interiorParticles} />
    </group>
  );
}
export default ArchiveShell;
