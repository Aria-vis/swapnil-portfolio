import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { type QualityTier } from '@/core/config';
import { type WorldProjectEntry } from '@/content/devWorldFixtures';
import {
  buildLandmarkArchetype,
  disposeLandmarkBundle,
  type LandmarkGeometryBundle,
} from '@/world/generators/landmarkBuilders';
import { sampleTerrainHeight } from '@/world/generators/terrain';

export interface LandmarksLayerProps {
  readonly projects: readonly WorldProjectEntry[];
  readonly tier: QualityTier;
  readonly detailTexture: THREE.Texture | null;
  readonly activeRegionFilter: string | null;
  readonly selectedSlug: string | null;
  readonly focusedSlug: string | null;
  readonly visitedSlugs: ReadonlySet<string>;
  readonly onHoverLandmark: (project: WorldProjectEntry | null) => void;
  readonly onSelectLandmark: (project: WorldProjectEntry) => void;
}

interface BuiltLandmarkItem {
  readonly project: WorldProjectEntry;
  readonly y: number;
  readonly bundle: LandmarkGeometryBundle;
  readonly pennantMat: THREE.MeshStandardMaterial;
}

export function LandmarksLayer({
  projects,
  tier,
  detailTexture,
  activeRegionFilter,
  selectedSlug,
  focusedSlug,
  visitedSlugs,
  onHoverLandmark,
  onSelectLandmark,
}: LandmarksLayerProps) {
  const lowLod = tier === 1;
  const hitProxyGeomRef = useRef<THREE.CylinderGeometry | null>(null);
  const ringGeomRef = useRef<THREE.RingGeometry | null>(null);

  const built = useMemo(() => {
    const stoneNormal = new THREE.MeshStandardMaterial({
      color: '#6A5F52',
      roughness: 0.85,
      metalness: 0.08,
      bumpMap: detailTexture,
      bumpScale: 0.3,
    });
    const stoneDimmed = new THREE.MeshStandardMaterial({
      color: '#3D3730',
      roughness: 0.9,
      metalness: 0.05,
    });
    const roofNormal = new THREE.MeshStandardMaterial({
      color: '#3B2F27',
      roughness: 0.72,
      metalness: 0.22,
    });
    const roofDimmed = new THREE.MeshStandardMaterial({
      color: '#231D19',
      roughness: 0.82,
      metalness: 0.12,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#C9A24B',
      roughness: 0.34,
      metalness: 0.92,
      emissive: '#5C3A1A',
      emissiveIntensity: 0.16,
    });
    const highlightBrassMat = new THREE.MeshStandardMaterial({
      color: '#F6E7B4',
      roughness: 0.24,
      metalness: 1.0,
      emissive: '#E8B04A',
      emissiveIntensity: 0.85,
    });
    const selectionRingMat = new THREE.MeshBasicMaterial({
      color: '#E8B04A',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });

    const items: BuiltLandmarkItem[] = projects.map((project) => {
      const y = sampleTerrainHeight(project.position.x, project.position.z);
      const bundle = buildLandmarkArchetype(
        project.archetype,
        project.slug,
        lowLod,
      );
      const pennantMat = new THREE.MeshStandardMaterial({
        color: project.accent,
        roughness: 0.65,
        metalness: 0.18,
      });
      return { project, y, bundle, pennantMat };
    });

    const hitGeom = new THREE.CylinderGeometry(24, 24, 48, 8);
    const ringGeom = new THREE.RingGeometry(20, 24, 28);
    ringGeom.rotateX(-Math.PI / 2);

    return {
      stoneNormal,
      stoneDimmed,
      roofNormal,
      roofDimmed,
      brassMat,
      highlightBrassMat,
      selectionRingMat,
      hitGeom,
      ringGeom,
      items,
    };
  }, [detailTexture, lowLod, projects]);

  useEffect(() => {
    hitProxyGeomRef.current = built.hitGeom;
    ringGeomRef.current = built.ringGeom;
    return () => {
      built.stoneNormal.dispose();
      built.stoneDimmed.dispose();
      built.roofNormal.dispose();
      built.roofDimmed.dispose();
      built.brassMat.dispose();
      built.highlightBrassMat.dispose();
      built.selectionRingMat.dispose();
      built.hitGeom.dispose();
      built.ringGeom.dispose();
      for (const item of built.items) {
        disposeLandmarkBundle(item.bundle);
        item.pennantMat.dispose();
      }
    };
  }, [built]);

  return (
    <group>
      {built.items.map(({ project, y, bundle, pennantMat }) => {
        const isDimmed =
          activeRegionFilter !== null && project.region !== activeRegionFilter;
        const isActive =
          project.slug === selectedSlug || project.slug === focusedSlug;
        const isVisited = visitedSlugs.has(project.slug);

        return (
          <group
            key={project.slug}
            position={[project.position.x, y, project.position.z]}
          >
            <mesh
              geometry={bundle.stoneGeom}
              material={isDimmed ? built.stoneDimmed : built.stoneNormal}
              castShadow
              receiveShadow
            />
            <mesh
              geometry={bundle.roofGeom}
              material={isDimmed ? built.roofDimmed : built.roofNormal}
              castShadow
            />
            <mesh
              geometry={bundle.accentGeom}
              material={isActive ? built.highlightBrassMat : built.brassMat}
            />
            <mesh geometry={bundle.pennantGeom} material={pennantMat} />

            {/* Visited heraldic gold beacon star on summit */}
            {isVisited && (
              <mesh position={[0, 42, 0]} material={built.highlightBrassMat}>
                <octahedronGeometry args={[2.1, 0]} />
              </mesh>
            )}

            {/* Gold ring around selected/focused landmark */}
            {isActive && (
              <mesh
                position={[0, 2.2, 0]}
                geometry={built.ringGeom}
                material={built.selectionRingMat}
              />
            )}

            {/* Simplified invisible hit proxy for raycasting (Section 10.4) */}
            <mesh
              position={[0, 22, 0]}
              geometry={built.hitGeom}
              visible={false}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
                onHoverLandmark(project);
              }}
              onPointerOut={() => {
                document.body.style.cursor = '';
                onHoverLandmark(null);
              }}
              onClick={(e) => {
                e.stopPropagation();
                document.body.style.cursor = '';
                onSelectLandmark(project);
              }}
            />
          </group>
        );
      })}
    </group>
  );
}
