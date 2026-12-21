import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { PortfolioDesign } from '@/content/portfolioTypes';
import { QUALITY_TIERS, WORLD_CONFIG, type QualityTier } from '@/core/config';
import { usePrefsStore } from '@/core/stores';
import { disposeObject3DTree } from '@/world/engine/residencyManager';
import { selectResidentBanners } from './bannerSelection';
import { InteriorDustMotes } from './InteriorShared';

export interface BannerHallShellProps {
  readonly tier: QualityTier;
  readonly designs?: readonly PortfolioDesign[];
  readonly onSelectDesign?: (slug: string) => void;
  readonly onHoverDesign?: (title: string | null) => void;
}

function makeFallbackBannerTexture(
  title: string,
  isLandscape: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = isLandscape ? 512 : 340;
  canvas.height = isLandscape ? 320 : 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1A1613';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#C9A24B';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
    ctx.fillStyle = '#EDE6D6';
    ctx.font = '600 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.slice(0, 22), canvas.width / 2, canvas.height / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Banner Hall (Designs / Banner Court of Calderwick — Section 8.5 & 13.4).
 */
export function BannerHallShell({
  tier,
  designs = [],
  onSelectDesign,
  onHoverDesign,
}: BannerHallShellProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const clothRefs = useRef<Map<string, THREE.Mesh>>(new Map());
  const reduceMotion = usePrefsStore((s) => s.reduceMotion);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const residentDesigns = useMemo(
    () =>
      selectResidentBanners(designs, WORLD_CONFIG.maxResidentBannerTextures),
    [designs],
  );

  const textureMap = useMemo(() => {
    const map = new Map<string, THREE.Texture>();
    const loader = new THREE.TextureLoader();

    for (const item of residentDesigns) {
      const w = item.imageMeta?.width ?? 600;
      const h = item.imageMeta?.height ?? 900;
      const isLandscape = w >= h;

      if (item.image.startsWith('/') || item.image.startsWith('data:image/')) {
        const tex = loader.load(item.image, (loaded) => {
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.needsUpdate = true;
        });
        tex.colorSpace = THREE.SRGBColorSpace;
        map.set(item.slug, tex);
      } else {
        map.set(item.slug, makeFallbackBannerTexture(item.title, isLandscape));
      }
    }
    return map;
  }, [residentDesigns]);

  useEffect(() => {
    return () => {
      for (const tex of textureMap.values()) {
        tex.dispose();
      }
    };
  }, [textureMap]);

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

  const swayEnabled = QUALITY_TIERS[tier].bannerSway && !reduceMotion;

  useFrame(({ clock }) => {
    if (!swayEnabled) {
      return;
    }
    const t = clock.getElapsedTime();
    let idx = 0;
    for (const mesh of clothRefs.current.values()) {
      mesh.rotation.z = Math.sin(t * 1.1 + idx * 0.7) * 0.025;
      idx += 1;
    }
  });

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

      {/* Colonnade pillars & hanging bars */}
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

      {/* Hanging Banners & Framed Tapestries (strict <= 24 texture residency cap) */}
      {residentDesigns.map((design, idx) => {
        const side = idx % 2 === 0 ? -1 : 1;
        const row = Math.floor(idx / 2);
        const zPos = -24 + row * 12;
        const w = design.imageMeta?.width ?? 600;
        const h = design.imageMeta?.height ?? 900;
        const aspect = w / Math.max(1, h);
        const isLandscape = aspect >= 1.05;
        const planeW = isLandscape ? 7.2 : 4.6;
        const planeH = Math.min(8.4, Math.max(3.6, planeW / aspect));
        const texture = textureMap.get(design.slug) ?? null;
        const isHovered = hoveredSlug === design.slug;

        return (
          <group
            key={design.slug}
            position={[side * 10.6, 10.8, zPos]}
            rotation={[0, side * -Math.PI * 0.5, 0]}
          >
            {/* Brass hanging crossbar */}
            <mesh position={[0, planeH / 2 + 0.35, 0]}>
              <cylinderGeometry args={[0.14, 0.14, planeW + 0.8, 8]} />
              <meshStandardMaterial
                color="#C9A24B"
                metalness={0.9}
                roughness={0.35}
              />
            </mesh>
            <mesh
              ref={(el) => {
                if (el) {
                  clothRefs.current.set(design.slug, el);
                } else {
                  clothRefs.current.delete(design.slug);
                }
              }}
              onPointerOver={(event) => {
                event.stopPropagation();
                setHoveredSlug(design.slug);
                onHoverDesign?.(design.title);
              }}
              onPointerOut={(event) => {
                event.stopPropagation();
                setHoveredSlug(null);
                onHoverDesign?.(null);
              }}
              onClick={(event) => {
                event.stopPropagation();
                onSelectDesign?.(design.slug);
              }}
            >
              <planeGeometry args={[planeW, planeH, 1, isLandscape ? 1 : 6]} />
              <meshStandardMaterial
                map={texture}
                side={THREE.DoubleSide}
                emissive={isHovered ? '#C9A24B' : '#000000'}
                emissiveIntensity={isHovered ? 0.25 : 0}
                roughness={0.85}
              />
            </mesh>
          </group>
        );
      })}

      <InteriorDustMotes count={QUALITY_TIERS[tier].interiorParticles} />
    </group>
  );
}
export default BannerHallShell;
