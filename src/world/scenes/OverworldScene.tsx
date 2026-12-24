import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { type QualityTier } from '@/core/config';
import { type WorldProjectEntry } from '@/content/devWorldFixtures';
import { type WorldLocation } from '@/core/stores';
import {
  buildRoadNetworkGeometry,
  buildTerrainGeometry,
  buildVegetationTransforms,
  createBoulderGeometry,
  createConiferGeometry,
} from '@/world/generators/terrain';
import { createSharedDetailTexture } from '@/world/materials/sharedDetails';
import { AtmosphereRig } from './AtmosphereRig';
import {
  CitadelAndExteriors,
  type HotspotDestination,
} from './CitadelAndExteriors';
import { LandmarksLayer } from './LandmarksLayer';
import { WaterPlane } from './WaterPlane';

export interface OverworldSceneProps {
  readonly location: WorldLocation;
  readonly tier: QualityTier;
  readonly projects: readonly WorldProjectEntry[];
  readonly activeRegionFilter: string | null;
  readonly selectedSlug: string | null;
  readonly focusedSlug: string | null;
  readonly visitedSlugs: ReadonlySet<string>;
  readonly onHoverHotspot: (spot: HotspotDestination | null) => void;
  readonly onHoverLandmark: (project: WorldProjectEntry | null) => void;
  readonly onNavigateRoute: (route: string) => void;
  readonly onSelectLandmark: (project: WorldProjectEntry) => void;
}

export function OverworldScene({
  location,
  tier,
  projects,
  activeRegionFilter,
  selectedSlug,
  focusedSlug,
  visitedSlugs,
  onHoverHotspot,
  onHoverLandmark,
  onNavigateRoute,
  onSelectLandmark,
}: OverworldSceneProps) {
  const treesRef = useRef<THREE.InstancedMesh | null>(null);
  const rocksRef = useRef<THREE.InstancedMesh | null>(null);

  const worldAssets = useMemo(() => {
    const detailTexture = createSharedDetailTexture(tier === 1 ? 128 : 256);
    const terrainGeom = buildTerrainGeometry(tier);
    const roadGeom = buildRoadNetworkGeometry();
    const coniferGeom = createConiferGeometry();
    const boulderGeom = createBoulderGeometry();

    const vegTransforms = buildVegetationTransforms(
      tier,
      projects.map((p) => p.position),
    );

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.04,
      bumpMap: detailTexture,
      bumpScale: 0.25,
    });

    const roadMat = new THREE.MeshStandardMaterial({
      color: '#5B4C3B',
      roughness: 0.92,
      metalness: 0.03,
      bumpMap: detailTexture,
      bumpScale: 0.18,
    });

    const coniferMat = new THREE.MeshStandardMaterial({
      color: '#344729',
      roughness: 0.88,
      metalness: 0.02,
    });

    const boulderMat = new THREE.MeshStandardMaterial({
      color: '#575048',
      roughness: 0.86,
      metalness: 0.06,
    });

    return {
      detailTexture,
      terrainGeom,
      roadGeom,
      coniferGeom,
      boulderGeom,
      vegTransforms,
      terrainMat,
      roadMat,
      coniferMat,
      boulderMat,
    };
  }, [projects, tier]);

  // Populate InstancedMesh transform matrices once cleanly
  useEffect(() => {
    const mat = new THREE.Matrix4();
    if (treesRef.current) {
      for (let i = 0; i < worldAssets.vegTransforms.treeCount; i++) {
        mat.fromArray(worldAssets.vegTransforms.trees, i * 16);
        treesRef.current.setMatrixAt(i, mat);
      }
      treesRef.current.instanceMatrix.needsUpdate = true;
    }
    if (rocksRef.current) {
      for (let i = 0; i < worldAssets.vegTransforms.rockCount; i++) {
        mat.fromArray(worldAssets.vegTransforms.rocks, i * 16);
        rocksRef.current.setMatrixAt(i, mat);
      }
      rocksRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [worldAssets]);

  useEffect(() => {
    return () => {
      worldAssets.terrainGeom.dispose();
      worldAssets.roadGeom.dispose();
      worldAssets.coniferGeom.dispose();
      worldAssets.boulderGeom.dispose();
      worldAssets.terrainMat.dispose();
      worldAssets.roadMat.dispose();
      worldAssets.coniferMat.dispose();
      worldAssets.boulderMat.dispose();
      worldAssets.detailTexture?.dispose();
    };
  }, [worldAssets]);

  return (
    <group>
      <AtmosphereRig location={location} tier={tier} />
      <WaterPlane tier={tier} location={location} />

      <mesh
        geometry={worldAssets.terrainGeom}
        material={worldAssets.terrainMat}
        receiveShadow
      />

      <mesh
        geometry={worldAssets.roadGeom}
        material={worldAssets.roadMat}
        receiveShadow
      />

      {worldAssets.vegTransforms.treeCount > 0 && (
        <instancedMesh
          ref={treesRef}
          args={[
            worldAssets.coniferGeom,
            worldAssets.coniferMat,
            worldAssets.vegTransforms.treeCount,
          ]}
          castShadow
        />
      )}

      {worldAssets.vegTransforms.rockCount > 0 && (
        <instancedMesh
          ref={rocksRef}
          args={[
            worldAssets.boulderGeom,
            worldAssets.boulderMat,
            worldAssets.vegTransforms.rockCount,
          ]}
        />
      )}

      <CitadelAndExteriors
        tier={tier}
        detailTexture={worldAssets.detailTexture}
        onHoverHotspot={onHoverHotspot}
        onNavigateRoute={onNavigateRoute}
      />

      <LandmarksLayer
        projects={projects}
        tier={tier}
        detailTexture={worldAssets.detailTexture}
        activeRegionFilter={activeRegionFilter}
        selectedSlug={selectedSlug}
        focusedSlug={focusedSlug}
        visitedSlugs={visitedSlugs}
        onHoverLandmark={onHoverLandmark}
        onSelectLandmark={onSelectLandmark}
      />
    </group>
  );
}
