import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { type WorldProjectEntry } from '@/content/devWorldFixtures';
import { sampleTerrainHeight } from '@/world/generators/terrain';
import { REGION_ANCHORS } from './regionAnchors';
import styles from './CartographersLens.module.css';

interface LensTarget {
  readonly id: string;
  readonly kind: 'region' | 'landmark';
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/**
 * Runs inside `<Canvas>` with a single useFrame subscription and zero React re-renders:
 * updates DOM CSS transforms directly via refs and enforces collision hiding (<= 24 labels, Section 10.5).
 */
export function CartographersLensDriver({
  enabled,
  projects,
  domRefs,
}: {
  readonly enabled: boolean;
  readonly projects: readonly WorldProjectEntry[];
  readonly domRefs: React.RefObject<Map<string, HTMLElement>>;
}) {
  const { camera, size } = useThree();
  const vecRef = useRef(new THREE.Vector3());

  const targets: LensTarget[] = [
    ...REGION_ANCHORS.map((r) => ({
      id: `region:${r.id}`,
      kind: 'region' as const,
      x: r.position[0],
      y: r.position[1],
      z: r.position[2],
    })),
    ...projects.slice(0, 24).map((p) => ({
      id: `landmark:${p.slug}`,
      kind: 'landmark' as const,
      x: p.position.x,
      y: sampleTerrainHeight(p.position.x, p.position.z) + 46,
      z: p.position.z,
    })),
  ];

  useFrame(() => {
    const map = domRefs.current;
    if (!map) {
      return;
    }

    if (!enabled) {
      for (const el of map.values()) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
      return;
    }

    const camDist = camera.position.length();
    const occupied: Array<[number, number, number, number]> = [];
    const vec = vecRef.current;

    for (const target of targets) {
      const el = map.get(target.id);
      if (!el) {
        continue;
      }

      vec.set(target.x, target.y, target.z);
      vec.project(camera);

      // Clip behind camera or outside viewport margins
      if (
        vec.z > 1 ||
        vec.x < -0.92 ||
        vec.x > 0.92 ||
        vec.y < -0.88 ||
        vec.y > 0.85
      ) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      const sx = (vec.x * 0.5 + 0.5) * size.width;
      const sy = (-vec.y * 0.5 + 0.5) * size.height;

      // Altitude fading: region titles at high orbit; landmark pills at mid/close orbit
      const opacity =
        target.kind === 'region'
          ? THREE.MathUtils.clamp((camDist - 420) / 360, 0, 1)
          : THREE.MathUtils.clamp(1.25 - (camDist - 950) / 550, 0.35, 1);

      if (opacity < 0.05) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      // Simple screen-space collision check for landmark pills
      const w = target.kind === 'region' ? 170 : 148;
      const h = 30;
      const left = sx - w / 2;
      const top = sy - h / 2;

      if (target.kind === 'landmark') {
        const collides = occupied.some(
          ([ox1, oy1, ox2, oy2]) =>
            left < ox2 && left + w > ox1 && top < oy2 && top + h > oy1,
        );
        if (collides) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        occupied.push([left, top, left + w, top + h]);
      }

      el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = opacity.toFixed(2);
      if (target.kind === 'landmark') {
        el.style.pointerEvents = 'auto';
      }
    }
  });

  return null;
}

export interface CartographersLensOverlayProps {
  readonly visible: boolean;
  readonly projects: readonly WorldProjectEntry[];
  readonly domRefs: React.RefObject<Map<string, HTMLElement>>;
  readonly onSelectLandmark: (project: WorldProjectEntry) => void;
}

export function CartographersLensOverlay({
  visible,
  projects,
  domRefs,
  onSelectLandmark,
}: CartographersLensOverlayProps) {
  useEffect(() => {
    const map = domRefs.current;
    return () => {
      map?.clear();
    };
  }, [domRefs]);

  if (!visible) {
    return null;
  }

  return (
    <div className={styles.layer} aria-hidden={!visible}>
      {REGION_ANCHORS.map((region) => (
        <div
          key={region.id}
          ref={(el) => {
            if (el) {
              domRefs.current?.set(`region:${region.id}`, el);
            } else {
              domRefs.current?.delete(`region:${region.id}`);
            }
          }}
          className={styles.regionLabel}
          style={{ opacity: 0 }}
        >
          {region.name}
        </div>
      ))}

      {projects.slice(0, 24).map((project) => (
        <button
          key={project.slug}
          type="button"
          ref={(el) => {
            if (el) {
              domRefs.current?.set(`landmark:${project.slug}`, el);
            } else {
              domRefs.current?.delete(`landmark:${project.slug}`);
            }
          }}
          className={styles.landmarkTag}
          style={{ opacity: 0 }}
          onClick={() => onSelectLandmark(project)}
        >
          <span
            className={styles.dot}
            style={{ backgroundColor: project.accent }}
            aria-hidden="true"
          />
          {project.title.replace(/^FIXTURE:\s*/i, '')}
        </button>
      ))}
    </div>
  );
}
