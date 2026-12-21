import { useCallback, useEffect, useState } from 'react';
import { Canvas, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_CONFIG, QUALITY_TIERS, type QualityTier } from '@/core/config';
import { IntroSigilRig, type IntroUiCue } from './IntroSigilRig';

export interface IntroSceneProps {
  readonly tier: QualityTier;
  readonly skipping: boolean;
  readonly onUiCue: (cue: IntroUiCue) => void;
  readonly onComplete: () => void;
  readonly onWebglError: () => void;
}

/**
 * Procedural metallic strip environment built via PMREMGenerator (zero external HDR file).
 */
function buildProceduralEnvironment(
  renderer: THREE.WebGLRenderer,
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#0B0A09');

  const warmOverheadGeom = new THREE.PlaneGeometry(14, 4);
  const warmOverheadMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#F6E7B4').multiplyScalar(2.4),
    side: THREE.DoubleSide,
  });
  const warmOverhead = new THREE.Mesh(warmOverheadGeom, warmOverheadMat);
  warmOverhead.position.set(0, 6, 3);
  warmOverhead.rotation.x = Math.PI / 2.6;

  const sideAmberGeom = new THREE.PlaneGeometry(5, 10);
  const sideAmberMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#E8B04A').multiplyScalar(1.9),
    side: THREE.DoubleSide,
  });
  const leftStrip = new THREE.Mesh(sideAmberGeom, sideAmberMat);
  leftStrip.position.set(-7, 1, 2);
  leftStrip.rotation.y = Math.PI / 2.2;

  const rightStripMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#5E7082').multiplyScalar(0.85),
    side: THREE.DoubleSide,
  });
  const rightStrip = new THREE.Mesh(sideAmberGeom, rightStripMat);
  rightStrip.position.set(7, -1, 2);
  rightStrip.rotation.y = -Math.PI / 2.2;

  envScene.add(warmOverhead, leftStrip, rightStrip);

  const envRT = pmrem.fromScene(envScene, 0.04);

  warmOverheadGeom.dispose();
  warmOverheadMat.dispose();
  sideAmberGeom.dispose();
  sideAmberMat.dispose();
  rightStripMat.dispose();
  pmrem.dispose();

  return envRT.texture;
}

export function IntroScene({
  tier,
  skipping,
  onUiCue,
  onComplete,
  onWebglError,
}: IntroSceneProps) {
  const [fontsReady, setFontsReady] = useState(false);
  const [envMap, setEnvMap] = useState<THREE.Texture | null>(null);
  const tierCfg = QUALITY_TIERS[tier];

  useEffect(() => {
    let active = true;
    const waitFonts = async () => {
      try {
        if (typeof document !== 'undefined' && 'fonts' in document) {
          await Promise.race([
            document.fonts.load('700 64px Cinzel'),
            new Promise((r) => window.setTimeout(r, 350)),
          ]);
        }
      } finally {
        if (active) {
          setFontsReady(true);
        }
      }
    };
    void waitFonts();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      envMap?.dispose();
    };
  }, [envMap]);

  const handleCreated = useCallback(
    (state: RootState) => {
      const { gl, scene, camera } = state;
      const generatedEnv = buildProceduralEnvironment(gl);
      scene.environment = generatedEnv;
      setEnvMap(generatedEnv);

      // Pre-warm intro shaders so Beat B6 punch-through has zero compilation stutter
      gl.compile(scene, camera);

      const handleLost = (event: Event) => {
        event.preventDefault();
        onWebglError();
      };
      gl.domElement.addEventListener('webglcontextlost', handleLost, {
        once: true,
      });
    },
    [onWebglError],
  );

  const dpr =
    typeof window !== 'undefined'
      ? Math.min(window.devicePixelRatio || 1, tierCfg.dprCap)
      : 1;

  return (
    <Canvas
      dpr={dpr}
      camera={{
        fov: CAMERA_CONFIG.introFov,
        near: 0.1,
        far: 60,
        position: [0, 0, 12],
      }}
      gl={{
        antialias: tierCfg.msaa,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      onCreated={handleCreated}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        backgroundColor: '#0B0A09',
      }}
    >
      <color attach="background" args={['#0B0A09']} />
      <fogExp2 attach="fog" args={['#0B0A09', 0.042]} />
      <IntroSigilRig
        tier={tier}
        fontsReady={fontsReady}
        skipping={skipping}
        onUiCue={onUiCue}
        onComplete={onComplete}
      />
    </Canvas>
  );
}
