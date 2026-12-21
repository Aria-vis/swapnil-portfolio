import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QUALITY_TIERS, WORLD_CONFIG, type QualityTier } from '@/core/config';
import {
  WORLD_LANDMARKS_COORDS,
  sampleTerrainHeight,
} from '@/world/generators/terrain';
import {
  buildLandmarkArchetype,
  disposeLandmarkBundle,
} from '@/world/generators/landmarkBuilders';

export interface HotspotDestination {
  readonly route: string;
  readonly label: string;
  readonly fantasy: string;
  readonly position: readonly [number, number, number];
}

export interface CitadelAndExteriorsProps {
  readonly tier: QualityTier;
  readonly detailTexture: THREE.Texture | null;
  readonly onHoverHotspot: (hotspot: HotspotDestination | null) => void;
  readonly onNavigateRoute: (route: string) => void;
}

export function CitadelAndExteriors({
  tier,
  detailTexture,
  onHoverHotspot,
  onNavigateRoute,
}: CitadelAndExteriorsProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const pennantGroupRef = useRef<THREE.Group | null>(null);
  const birdsRef = useRef<THREE.Group | null>(null);

  const bannerSway = QUALITY_TIERS[tier].bannerSway;

  const crownY = WORLD_CONFIG.crownTorPlateauHeight;
  const terraceY = sampleTerrainHeight(-95, 138);
  const towerY = sampleTerrainHeight(
    WORLD_LANDMARKS_COORDS.tower.x,
    WORLD_LANDMARKS_COORDS.tower.z,
  );
  const archiveY = sampleTerrainHeight(
    WORLD_LANDMARKS_COORDS.archive.x,
    WORLD_LANDMARKS_COORDS.archive.z,
  );
  const bannerY = sampleTerrainHeight(
    WORLD_LANDMARKS_COORDS.bannerCourt.x,
    WORLD_LANDMARKS_COORDS.bannerCourt.z,
  );
  const rookeryY = sampleTerrainHeight(
    WORLD_LANDMARKS_COORDS.rookery.x,
    WORLD_LANDMARKS_COORDS.rookery.z,
  );

  const sharedMats = useMemo(() => {
    const stone = new THREE.MeshStandardMaterial({
      color: '#7C7062',
      roughness: 0.82,
      metalness: 0.1,
      bumpMap: detailTexture,
      bumpScale: 0.35,
    });
    const basalt = new THREE.MeshStandardMaterial({
      color: '#3D352E',
      roughness: 0.78,
      metalness: 0.16,
      bumpMap: detailTexture,
      bumpScale: 0.25,
    });
    const roof = new THREE.MeshStandardMaterial({
      color: '#4D3D31',
      roughness: 0.68,
      metalness: 0.26,
    });
    const brass = new THREE.MeshStandardMaterial({
      color: '#C9A24B',
      roughness: 0.35,
      metalness: 0.92,
      emissive: '#5C3A1A',
      emissiveIntensity: 0.12,
    });
    const warmPortal = new THREE.MeshStandardMaterial({
      color: '#E8B04A',
      emissive: '#E8B04A',
      emissiveIntensity: 1.4,
      roughness: 0.4,
    });
    const bannerCrimson = new THREE.MeshStandardMaterial({
      color: '#8E1B1F',
      roughness: 0.8,
      side: THREE.DoubleSide,
    });
    const bannerGold = new THREE.MeshStandardMaterial({
      color: '#C9A24B',
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    const hotspotHover = new THREE.MeshStandardMaterial({
      color: '#E8B04A',
      emissive: '#E8B04A',
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.22,
    });

    const exteriorBundles = {
      tower: buildLandmarkArchetype(
        'watchtower',
        'chronicles-tower',
        tier === 1,
      ),
      archive: buildLandmarkArchetype(
        'ruined-abbey',
        'inkwater-archive',
        tier === 1,
      ),
      bannerCourt: buildLandmarkArchetype(
        'walled-hamlet',
        'calderwick-court',
        tier === 1,
      ),
      rookery: buildLandmarkArchetype(
        'observatory',
        'ashcrag-rookery',
        tier === 1,
      ),
    };

    const birdGeom = new THREE.ConeGeometry(0.9, 3.2, 3);
    birdGeom.rotateX(Math.PI / 2);

    return {
      stone,
      basalt,
      roof,
      brass,
      warmPortal,
      bannerCrimson,
      bannerGold,
      hotspotHover,
      exteriorBundles,
      birdGeom,
    };
  }, [detailTexture, tier]);

  useEffect(() => {
    return () => {
      sharedMats.stone.dispose();
      sharedMats.basalt.dispose();
      sharedMats.roof.dispose();
      sharedMats.brass.dispose();
      sharedMats.warmPortal.dispose();
      sharedMats.bannerCrimson.dispose();
      sharedMats.bannerGold.dispose();
      sharedMats.hotspotHover.dispose();
      sharedMats.birdGeom.dispose();
      disposeLandmarkBundle(sharedMats.exteriorBundles.tower);
      disposeLandmarkBundle(sharedMats.exteriorBundles.archive);
      disposeLandmarkBundle(sharedMats.exteriorBundles.bannerCourt);
      disposeLandmarkBundle(sharedMats.exteriorBundles.rookery);
    };
  }, [sharedMats]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (bannerSway && pennantGroupRef.current) {
      pennantGroupRef.current.children.forEach((child, i) => {
        child.rotation.z = Math.sin(t * 2.1 + i * 1.4) * 0.08;
      });
    }
    if (birdsRef.current) {
      birdsRef.current.rotation.y = t * 0.09;
    }
  });

  const bindHotspot = (spot: HotspotDestination, id: string) => ({
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      setHoveredId(id);
      onHoverHotspot(spot);
    },
    onPointerOut: () => {
      document.body.style.cursor = '';
      setHoveredId((prev) => (prev === id ? null : prev));
      onHoverHotspot(null);
    },
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      document.body.style.cursor = '';
      onNavigateRoute(spot.route);
    },
  });

  return (
    <group>
      {/* THE CITADEL OF ARIAVIS (~140 units wide on Crown Tor plateau) */}
      <group position={[0, crownY, 0]}>
        {/* Warm dawn torchlight & golden bounce illuminating front battlements */}
        <pointLight
          position={[-32, 46, 86]}
          intensity={1.35}
          decay={0}
          distance={260}
          color="#F6E7B4"
        />
        <pointLight
          position={[0, 18, 62]}
          intensity={1.1}
          decay={0}
          distance={120}
          color="#E8B04A"
        />
        {/* Stepped Citadel foundation terrace */}
        <mesh
          position={[0, 4, 0]}
          material={sharedMats.basalt}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[68, 76, 12, 12]} />
        </mesh>

        {/* Curtain wall ring segments */}
        <mesh
          position={[0, 17, 46]}
          material={sharedMats.stone}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[92, 18, 9]} />
        </mesh>
        <mesh
          position={[0, 17, -46]}
          material={sharedMats.stone}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[92, 18, 9]} />
        </mesh>
        <mesh
          position={[-46, 17, 0]}
          material={sharedMats.stone}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[9, 18, 92]} />
        </mesh>
        <mesh
          position={[46, 17, 0]}
          material={sharedMats.stone}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[9, 18, 92]} />
        </mesh>

        {/* Four corner bastions + spires */}
        {[
          [-46, -46],
          [46, -46],
          [-46, 46],
          [46, 46],
        ].map(([cx, cz], idx) => (
          <group key={idx} position={[cx!, 0, cz!]}>
            <mesh
              position={[0, 26, 0]}
              material={sharedMats.stone}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[10, 11.5, 42, 8]} />
            </mesh>
            <mesh position={[0, 52, 0]} material={sharedMats.roof} castShadow>
              <coneGeometry args={[12.5, 16, 8]} />
            </mesh>
            <mesh position={[0, 61, 0]} material={sharedMats.brass}>
              <coneGeometry args={[1.4, 5, 6]} />
            </mesh>
          </group>
        ))}

        {/* Central Great Keep & sunlit brass crest */}
        <mesh
          position={[0, 36, -4]}
          material={sharedMats.stone}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[36, 62, 34]} />
        </mesh>
        <mesh position={[0, 74, -4]} material={sharedMats.roof} castShadow>
          <coneGeometry args={[28, 22, 4]} />
        </mesh>
        <mesh position={[0, 88, -4]} material={sharedMats.brass}>
          <octahedronGeometry args={[4.5, 0]} />
        </mesh>

        {/* Warm amber gatehouse beacon facing hero terrace */}
        <mesh position={[0, 14, 51]} material={sharedMats.warmPortal}>
          <boxGeometry args={[10, 12, 1.5]} />
        </mesh>

        {/* Pennants */}
        <group ref={pennantGroupRef}>
          {[-46, 46].map((px, idx) => (
            <mesh
              key={idx}
              position={[px + 5, 58, 46]}
              rotation={[0, 0, Math.PI / 2]}
              material={
                idx === 0 ? sharedMats.bannerCrimson : sharedMats.bannerGold
              }
            >
              <coneGeometry args={[2.5, 12, 3]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Hero foreground terrace stone balustrade + waystone signpost (Section 8.5) */}
      <group position={[-84, terraceY, 126]} rotation={[0, -0.58, 0]}>
        <mesh position={[0, 3, 0]} material={sharedMats.basalt} receiveShadow>
          <boxGeometry args={[32, 3.2, 5]} />
        </mesh>
        <mesh position={[-12, 6, 0]} material={sharedMats.stone}>
          <boxGeometry args={[3, 6, 3]} />
        </mesh>
        <mesh position={[12, 6, 0]} material={sharedMats.stone}>
          <boxGeometry args={[3, 6, 3]} />
        </mesh>
        <mesh
          position={[12, 11, 0]}
          material={sharedMats.brass}
          {...bindHotspot(
            {
              route: '/projects',
              label: 'Projects',
              fantasy: 'Map of Ariaros',
              position: [-72, terraceY + 11, 126],
            },
            'signpost-map',
          )}
        >
          <boxGeometry args={[4, 2.2, 1.2]} />
        </mesh>
      </group>

      {/* Ambient soaring ravens above Crown Tor */}
      <group ref={birdsRef} position={[12, crownY + 84, -10]}>
        {[0, 1, 2, 3].map((i) => {
          const angle = i * 1.45;
          const r = 68 + i * 14;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * r, (i % 2) * 8, Math.sin(angle) * r]}
              rotation={[0, -angle, 0]}
              geometry={sharedMats.birdGeom}
              material={sharedMats.basalt}
            />
          );
        })}
      </group>

      {/* 1. TOWER OF CHRONICLES (About — east shoulder of Crown Tor) */}
      <group
        position={[
          WORLD_LANDMARKS_COORDS.tower.x,
          towerY,
          WORLD_LANDMARKS_COORDS.tower.z,
        ]}
      >
        <mesh
          geometry={sharedMats.exteriorBundles.tower.stoneGeom}
          material={sharedMats.stone}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={sharedMats.exteriorBundles.tower.roofGeom}
          material={sharedMats.roof}
          castShadow
        />
        <mesh
          geometry={sharedMats.exteriorBundles.tower.accentGeom}
          material={sharedMats.brass}
        />
        <mesh
          geometry={sharedMats.exteriorBundles.tower.pennantGeom}
          material={sharedMats.bannerGold}
        />
        <mesh position={[0, 10, 7]} material={sharedMats.warmPortal}>
          <boxGeometry args={[4.5, 8, 1.2]} />
        </mesh>
        {hoveredId === 'tower' && (
          <mesh position={[0, 22, 0]} material={sharedMats.hotspotHover}>
            <cylinderGeometry args={[20, 20, 50, 12]} />
          </mesh>
        )}
        <mesh
          position={[0, 22, 0]}
          visible={false}
          {...bindHotspot(
            {
              route: '/about',
              label: 'About',
              fantasy: 'Tower of Chronicles',
              position: [
                WORLD_LANDMARKS_COORDS.tower.x,
                towerY + 38,
                WORLD_LANDMARKS_COORDS.tower.z,
              ],
            },
            'tower',
          )}
        >
          <cylinderGeometry args={[22, 22, 54, 8]} />
        </mesh>
      </group>

      {/* 2. ARCHIVE OF INKWATER (Writing — lakeside monastery library west) */}
      <group
        position={[
          WORLD_LANDMARKS_COORDS.archive.x,
          archiveY,
          WORLD_LANDMARKS_COORDS.archive.z,
        ]}
      >
        <mesh
          geometry={sharedMats.exteriorBundles.archive.stoneGeom}
          material={sharedMats.stone}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={sharedMats.exteriorBundles.archive.roofGeom}
          material={sharedMats.roof}
          castShadow
        />
        <mesh
          geometry={sharedMats.exteriorBundles.archive.accentGeom}
          material={sharedMats.brass}
        />
        <mesh
          geometry={sharedMats.exteriorBundles.archive.pennantGeom}
          material={sharedMats.bannerGold}
        />
        <mesh position={[0, 8, 9]} material={sharedMats.warmPortal}>
          <boxGeometry args={[5.5, 8, 1.5]} />
        </mesh>
        {hoveredId === 'archive' && (
          <mesh position={[0, 16, 0]} material={sharedMats.hotspotHover}>
            <cylinderGeometry args={[24, 24, 38, 12]} />
          </mesh>
        )}
        <mesh
          position={[0, 16, 0]}
          visible={false}
          {...bindHotspot(
            {
              route: '/writing',
              label: 'Writing',
              fantasy: 'Archive of Inkwater',
              position: [
                WORLD_LANDMARKS_COORDS.archive.x,
                archiveY + 28,
                WORLD_LANDMARKS_COORDS.archive.z,
              ],
            },
            'archive',
          )}
        >
          <cylinderGeometry args={[24, 24, 42, 8]} />
        </mesh>
      </group>

      {/* 3. BANNER COURT OF CALDERWICK (Designs — east gatehouse) */}
      <group
        position={[
          WORLD_LANDMARKS_COORDS.bannerCourt.x,
          bannerY,
          WORLD_LANDMARKS_COORDS.bannerCourt.z,
        ]}
      >
        <mesh
          geometry={sharedMats.exteriorBundles.bannerCourt.stoneGeom}
          material={sharedMats.stone}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={sharedMats.exteriorBundles.bannerCourt.roofGeom}
          material={sharedMats.roof}
          castShadow
        />
        <mesh
          geometry={sharedMats.exteriorBundles.bannerCourt.accentGeom}
          material={sharedMats.brass}
        />
        <mesh
          geometry={sharedMats.exteriorBundles.bannerCourt.pennantGeom}
          material={sharedMats.bannerCrimson}
        />
        <mesh position={[0, 8, 13.5]} material={sharedMats.warmPortal}>
          <boxGeometry args={[6.5, 8, 1.4]} />
        </mesh>
        {hoveredId === 'banner-court' && (
          <mesh position={[0, 16, 0]} material={sharedMats.hotspotHover}>
            <cylinderGeometry args={[24, 24, 34, 12]} />
          </mesh>
        )}
        <mesh
          position={[0, 16, 0]}
          visible={false}
          {...bindHotspot(
            {
              route: '/designs',
              label: 'Designs',
              fantasy: 'Banner Court of Calderwick',
              position: [
                WORLD_LANDMARKS_COORDS.bannerCourt.x,
                bannerY + 26,
                WORLD_LANDMARKS_COORDS.bannerCourt.z,
              ],
            },
            'banner-court',
          )}
        >
          <cylinderGeometry args={[25, 25, 36, 8]} />
        </mesh>
      </group>

      {/* 4. THE ROOKERY (Contact — northern cliff Ashcrag Point) */}
      <group
        position={[
          WORLD_LANDMARKS_COORDS.rookery.x,
          rookeryY,
          WORLD_LANDMARKS_COORDS.rookery.z,
        ]}
      >
        <mesh
          geometry={sharedMats.exteriorBundles.rookery.stoneGeom}
          material={sharedMats.basalt}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={sharedMats.exteriorBundles.rookery.roofGeom}
          material={sharedMats.roof}
          castShadow
        />
        <mesh
          geometry={sharedMats.exteriorBundles.rookery.accentGeom}
          material={sharedMats.brass}
        />
        <mesh
          geometry={sharedMats.exteriorBundles.rookery.pennantGeom}
          material={sharedMats.bannerGold}
        />
        <mesh position={[0, 18, 9.5]} material={sharedMats.warmPortal}>
          <boxGeometry args={[4, 6, 1.4]} />
        </mesh>
        {hoveredId === 'rookery' && (
          <mesh position={[0, 20, 0]} material={sharedMats.hotspotHover}>
            <cylinderGeometry args={[22, 22, 46, 12]} />
          </mesh>
        )}
        <mesh
          position={[0, 20, 0]}
          visible={false}
          {...bindHotspot(
            {
              route: '/contact',
              label: 'Contact',
              fantasy: 'The Rookery',
              position: [
                WORLD_LANDMARKS_COORDS.rookery.x,
                rookeryY + 32,
                WORLD_LANDMARKS_COORDS.rookery.z,
              ],
            },
            'rookery',
          )}
        >
          <cylinderGeometry args={[23, 23, 48, 8]} />
        </mesh>
      </group>
    </group>
  );
}
