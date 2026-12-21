import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import {
  buildCompassStudsPath,
  buildDialNotchesPath,
  buildInnerRingPath,
  buildMountainGateAPath,
  buildOuterRingPath,
  buildRibbonFoldsPath,
  buildRibbonPath,
  buildRibbonTrimPath,
  buildStarPath,
  buildWingBladesPath,
} from '@/ui/sigil/sigilGeometry';

const SVG_SCALE = 0.0054;
const SVG_CENTER = 500;

export interface SigilExtrudedGeometries {
  readonly outerRing: THREE.ExtrudeGeometry;
  readonly dialNotches: THREE.ExtrudeGeometry;
  readonly innerRing: THREE.ExtrudeGeometry;
  readonly compassStuds: THREE.ExtrudeGeometry;
  readonly wingBlades: THREE.ExtrudeGeometry;
  readonly mountainGate: THREE.ExtrudeGeometry;
  readonly star: THREE.ExtrudeGeometry;
  readonly plaqueBody: THREE.ExtrudeGeometry;
  readonly plaqueTrimRim: THREE.ExtrudeGeometry;
  readonly plaqueFolds: THREE.ExtrudeGeometry;
  readonly totalTriangles: number;
}

function normalizePointsYUp(points: THREE.Vector2[]): THREE.Vector2[] {
  return points.map(
    (p) =>
      new THREE.Vector2(
        (p.x - SVG_CENTER) * SVG_SCALE,
        (SVG_CENTER - p.y) * SVG_SCALE,
      ),
  );
}

function transformSvgShapeToYUp(svgShape: THREE.Shape): THREE.Shape {
  const outerPts = normalizePointsYUp(svgShape.getPoints(10));
  if (THREE.ShapeUtils.isClockWise(outerPts)) {
    outerPts.reverse();
  }
  const shape = new THREE.Shape(outerPts);

  for (const hole of svgShape.holes) {
    const holePts = normalizePointsYUp(hole.getPoints(10));
    if (!THREE.ShapeUtils.isClockWise(holePts)) {
      holePts.reverse();
    }
    shape.holes.push(new THREE.Path(holePts));
  }

  return shape;
}

export function svgPathDataToShapes(pathData: string): THREE.Shape[] {
  const loader = new SVGLoader();
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-180 0 1360 1000"><path d="${pathData}" /></svg>`;
  const parsed = loader.parse(markup);
  const shapes: THREE.Shape[] = [];
  for (const shapePath of parsed.paths) {
    for (const rawShape of shapePath.toShapes()) {
      shapes.push(transformSvgShapeToYUp(rawShape));
    }
  }
  return shapes;
}

function extrudeLayer(
  pathData: string,
  depth: number,
  bevelThickness = 0.03,
  bevelSize = 0.02,
  bevelSegments = 2,
): THREE.ExtrudeGeometry {
  const shapes = svgPathDataToShapes(pathData);
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: bevelSegments > 0,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments: 6,
  });
  geometry.computeVertexNormals();
  return geometry;
}

function countGeometryTriangles(geometry: THREE.BufferGeometry): number {
  const index = geometry.getIndex();
  if (index) {
    return index.count / 3;
  }
  const pos = geometry.getAttribute('position');
  return pos ? pos.count / 3 : 0;
}

/**
 * Builds all extruded SVG layers for the 3D Sigil of Ariavis (Section 5.5 + D-26).
 * Keeps total triangle count well under the 40,000 budget ceiling.
 */
export function buildAllSigilGeometries(): SigilExtrudedGeometries {
  const outerRing = extrudeLayer(buildOuterRingPath(), 0.2, 0.03, 0.022, 2);
  const dialNotches = extrudeLayer(
    buildDialNotchesPath(),
    0.14,
    0.014,
    0.01,
    1,
  );
  const innerRing = extrudeLayer(buildInnerRingPath(), 0.16, 0.018, 0.012, 2);
  const compassStuds = extrudeLayer(
    buildCompassStudsPath(),
    0.19,
    0.02,
    0.014,
    1,
  );
  const wingBlades = extrudeLayer(buildWingBladesPath(), 0.14, 0.02, 0.014, 2);
  const mountainGate = extrudeLayer(
    buildMountainGateAPath(),
    0.24,
    0.035,
    0.024,
    2,
  );
  const star = extrudeLayer(buildStarPath(), 0.22, 0.024, 0.016, 2);
  const plaqueBody = extrudeLayer(buildRibbonPath(), 0.14, 0.028, 0.018, 2);

  // Build raised frame trim by punching ribbonTrim as a hole out of outer ribbon contour
  const outerRibbon = svgPathDataToShapes(buildRibbonPath())[0];
  const innerRibbon = svgPathDataToShapes(buildRibbonTrimPath())[0];
  let plaqueTrimRim: THREE.ExtrudeGeometry;
  if (outerRibbon && innerRibbon) {
    const holePts = innerRibbon.getPoints(4);
    if (!THREE.ShapeUtils.isClockWise(holePts)) {
      holePts.reverse();
    }
    outerRibbon.holes.push(new THREE.Path(holePts));
    plaqueTrimRim = new THREE.ExtrudeGeometry([outerRibbon], {
      depth: 0.19,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.014,
      bevelSegments: 2,
      curveSegments: 4,
    });
    plaqueTrimRim.computeVertexNormals();
  } else {
    plaqueTrimRim = extrudeLayer(buildRibbonTrimPath(), 0.18, 0.02, 0.014, 1);
  }

  const plaqueFolds = extrudeLayer(buildRibbonFoldsPath(), 0.1, 0.015, 0.01, 1);

  const layers = [
    outerRing,
    dialNotches,
    innerRing,
    compassStuds,
    wingBlades,
    mountainGate,
    star,
    plaqueBody,
    plaqueTrimRim,
    plaqueFolds,
  ];
  const totalTriangles = layers.reduce(
    (sum, geom) => sum + countGeometryTriangles(geom),
    0,
  );

  return {
    outerRing,
    dialNotches,
    innerRing,
    compassStuds,
    wingBlades,
    mountainGate,
    star,
    plaqueBody,
    plaqueTrimRim,
    plaqueFolds,
    totalTriangles,
  };
}

export function disposeSigilGeometries(geoms: SigilExtrudedGeometries): void {
  geoms.outerRing.dispose();
  geoms.dialNotches.dispose();
  geoms.innerRing.dispose();
  geoms.compassStuds.dispose();
  geoms.wingBlades.dispose();
  geoms.mountainGate.dispose();
  geoms.star.dispose();
  geoms.plaqueBody.dispose();
  geoms.plaqueTrimRim.dispose();
  geoms.plaqueFolds.dispose();
}

function deterministicHash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Generates seamless procedural hammered-metal bump & roughness maps on canvas (Section 5.3).
 */
export function createHammeredMetalMaps(): {
  bumpMap: THREE.CanvasTexture | null;
  roughnessMap: THREE.CanvasTexture | null;
} {
  if (typeof document === 'undefined') {
    return { bumpMap: null, roughnessMap: null };
  }

  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (!bCtx || !rCtx) {
    return { bumpMap: null, roughnessMap: null };
  }

  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const coarse = Math.sin(x * 0.14) * Math.cos(y * 0.14) * 0.5 + 0.5;
      const grain = deterministicHash(Math.floor(x / 3), Math.floor(y / 3));
      const micro = deterministicHash(x, y);
      const val = Math.round(
        (coarse * 0.45 + grain * 0.35 + micro * 0.2) * 255,
      );
      const rVal = Math.min(
        255,
        Math.max(70, Math.round(90 + (1 - val / 255) * 115)),
      );

      bImg.data[idx] = val;
      bImg.data[idx + 1] = val;
      bImg.data[idx + 2] = val;
      bImg.data[idx + 3] = 255;

      rImg.data[idx] = rVal;
      rImg.data[idx + 1] = rVal;
      rImg.data[idx + 2] = rVal;
      rImg.data[idx + 3] = 255;
    }
  }

  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);

  return { bumpMap, roughnessMap };
}

/**
 * Draws the carved filigree scrollwork border & crisp "GAME OF ARIAVIS" mask texture
 * using the self-hosted Cinzel font already preloaded in CSS.
 */
export function createPlaqueTitleTextures(): {
  filigreeMap: THREE.CanvasTexture | null;
  titleMaskMap: THREE.CanvasTexture | null;
} {
  if (typeof document === 'undefined') {
    return { filigreeMap: null, titleMaskMap: null };
  }

  const width = 1536;
  const height = 144;

  // 1. Etched obsidian-bronze filigree backdrop texture
  const filCanvas = document.createElement('canvas');
  filCanvas.width = width;
  filCanvas.height = height;
  const fCtx = filCanvas.getContext('2d');

  // 2. High-res typographic mask ("GAME OF ARIAVIS")
  const titleCanvas = document.createElement('canvas');
  titleCanvas.width = width;
  titleCanvas.height = height;
  const tCtx = titleCanvas.getContext('2d');

  if (!fCtx || !tCtx) {
    return { filigreeMap: null, titleMaskMap: null };
  }

  // Paint aged obsidian metal base + subtle carved bronze border scrollwork
  const grad = fCtx.createLinearGradient(0, 0, width, 0);
  grad.addColorStop(0, '#0B0A09');
  grad.addColorStop(0.25, '#1D1814');
  grad.addColorStop(0.5, '#262019');
  grad.addColorStop(0.75, '#1D1814');
  grad.addColorStop(1, '#0B0A09');
  fCtx.fillStyle = grad;
  fCtx.fillRect(0, 0, width, height);

  // Subtle etched brass scrollwork filigree along left & right flanks + border rails
  fCtx.strokeStyle = 'rgba(201, 162, 75, 0.35)';
  fCtx.lineWidth = 2;
  fCtx.strokeRect(18, 16, width - 36, height - 32);
  fCtx.strokeStyle = 'rgba(140, 90, 43, 0.42)';
  fCtx.lineWidth = 1.5;

  for (let i = 0; i < 24; i++) {
    const lx = 44 + i * 16;
    const rx = width - 44 - i * 16;
    const midY = height / 2;
    const amp = 32 + Math.sin(i * 0.7) * 20;

    fCtx.beginPath();
    fCtx.arc(lx, midY - 26, amp * 0.42, 0.2, Math.PI * 1.45);
    fCtx.stroke();

    fCtx.beginPath();
    fCtx.arc(rx, midY + 26, amp * 0.42, Math.PI + 0.2, Math.PI * 2.45);
    fCtx.stroke();
  }

  // Draw razor-sharp inline title mask ("GAME OF ARIAVIS") centered across the bar
  tCtx.fillStyle = '#000000';
  tCtx.fillRect(0, 0, width, height);
  tCtx.textBaseline = 'middle';
  tCtx.textAlign = 'center';
  tCtx.fillStyle = '#FFFFFF';

  const centerY = height / 2 + 2;
  tCtx.font = '700 66px Cinzel, Georgia, serif';
  const gameW = tCtx.measureText('GAME').width + 24;
  tCtx.font = '600 38px Cinzel, Georgia, serif';
  const ofW = tCtx.measureText('OF').width + 18;
  tCtx.font = '700 66px Cinzel, Georgia, serif';
  const ariavisW = tCtx.measureText('ARIAVIS').width + 32;

  const totalW = gameW + ofW + ariavisW;
  let cursor = width / 2 - totalW / 2;

  const drawTracked = (
    text: string,
    font: string,
    y: number,
    tracking: number,
  ) => {
    tCtx.font = font;
    tCtx.textAlign = 'left';
    for (const ch of text) {
      tCtx.fillText(ch, cursor, y);
      cursor += tCtx.measureText(ch).width + tracking;
    }
  };

  drawTracked('GAME', '700 66px Cinzel, Georgia, serif', centerY, 5);
  cursor += 14;
  drawTracked('OF', '600 38px Cinzel, Georgia, serif', centerY - 5, 4);
  cursor += 14;
  drawTracked('ARIAVIS', '700 66px Cinzel, Georgia, serif', centerY, 5);

  const filigreeMap = new THREE.CanvasTexture(filCanvas);
  filigreeMap.colorSpace = THREE.SRGBColorSpace;
  filigreeMap.anisotropy = 4;

  const titleMaskMap = new THREE.CanvasTexture(titleCanvas);
  titleMaskMap.anisotropy = 4;

  return { filigreeMap, titleMaskMap };
}
