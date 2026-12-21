import { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useQualityStore, useWorldStore } from '@/core/stores';
import styles from './DebugHud.module.css';

export interface DebugSnapshot {
  readonly fps: number;
  readonly frameMs: number;
  readonly calls: number;
  readonly triangles: number;
  readonly geometries: number;
  readonly textures: number;
  readonly heapMb: number | null;
}

declare global {
  interface Window {
    __ARIAVIS_PERF__?: DebugSnapshot;
  }
}

export function DebugTelemetryProbe({
  onSnapshot,
}: {
  readonly onSnapshot: (snap: DebugSnapshot) => void;
}) {
  const { gl } = useThree();
  const accumRef = useRef({ frames: 0, elapsed: 0 });

  useFrame((_state, delta) => {
    accumRef.current.frames += 1;
    accumRef.current.elapsed += Math.min(delta, 0.25);

    if (accumRef.current.elapsed >= 0.4) {
      const fps = Math.round(
        accumRef.current.frames / accumRef.current.elapsed,
      );
      const frameMs =
        Math.round(
          ((accumRef.current.elapsed * 1000) / accumRef.current.frames) * 10,
        ) / 10;

      const mem = (
        performance as Performance & {
          memory?: { usedJSHeapSize?: number };
        }
      ).memory;

      const snap: DebugSnapshot = {
        fps,
        frameMs,
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        heapMb:
          typeof mem?.usedJSHeapSize === 'number'
            ? Math.round((mem.usedJSHeapSize / (1024 * 1024)) * 10) / 10
            : null,
      };
      if (typeof window !== 'undefined') {
        window.__ARIAVIS_PERF__ = snap;
      }
      onSnapshot(snap);
      accumRef.current.frames = 0;
      accumRef.current.elapsed = 0;
    }
  });

  return null;
}

export function DebugHudOverlay({
  snapshot,
}: {
  readonly snapshot: DebugSnapshot | null;
}) {
  const tier = useQualityStore((s) => s.tier);
  const location = useWorldStore((s) => s.location);
  const cameraMode = useWorldStore((s) => s.cameraMode);
  const [visible] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).has('debug'),
  );

  if (!visible || !snapshot) {
    return null;
  }

  return (
    <aside className={styles.hud} aria-label="Developer render telemetry">
      <p className={styles.title}>Ariavis Debug Telemetry</p>
      <div className={styles.row}>
        <span>FPS / Frame</span>
        <span>
          {snapshot.fps} fps ({snapshot.frameMs} ms)
        </span>
      </div>
      <div className={styles.row}>
        <span>Draw Calls</span>
        <span>{snapshot.calls}</span>
      </div>
      <div className={styles.row}>
        <span>Triangles</span>
        <span>{snapshot.triangles.toLocaleString()}</span>
      </div>
      <div className={styles.row}>
        <span>Geoms / Tex</span>
        <span>
          {snapshot.geometries} / {snapshot.textures}
        </span>
      </div>
      <div className={styles.row}>
        <span>Tier / Mode</span>
        <span>
          T{tier} · {location} · {cameraMode}
        </span>
      </div>
      {snapshot.heapMb !== null && (
        <div className={styles.row}>
          <span>JS Heap</span>
          <span>{snapshot.heapMb} MB</span>
        </div>
      )}
    </aside>
  );
}
