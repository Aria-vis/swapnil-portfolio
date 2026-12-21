/**
 * Pure mathematical geometry for the Sigil of Ariavis (Blueprint Section 5.5 + Owner D-26 lockup).
 * Artboard: 1000 x 1000, centre at (500, 500).
 * Center plaque extends to x = -160..1160 (total width 1320, centred across y = 500).
 * All elements are strictly symmetric across x = 500 with zero animal/creature motifs.
 */

const CX = 500;
const CY = 500;

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

function polar(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number,
): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [round(cx + r * Math.cos(rad)), round(cy + r * Math.sin(rad))];
}

function circleSubpath(cx: number, cy: number, r: number, ccw = false): string {
  const sweep = ccw ? 0 : 1;
  return [
    `M ${cx - r} ${cy}`,
    `A ${r} ${r} 0 1 ${sweep} ${cx + r} ${cy}`,
    `A ${r} ${r} 0 1 ${sweep} ${cx - r} ${cy} Z`,
  ].join(' ');
}

export function buildOuterRingPath(): string {
  return `${circleSubpath(CX, CY, 470, false)} ${circleSubpath(CX, CY, 442, true)}`;
}

export function buildInnerRingPath(): string {
  return `${circleSubpath(CX, CY, 423, false)} ${circleSubpath(CX, CY, 417, true)}`;
}

export function buildDialNotchesPath(): string {
  const parts: string[] = [];
  for (let i = 0; i < 48; i++) {
    const angle = i * 7.5;
    const isMajor = i % 4 === 0;
    const outerR = 444;
    const innerR = isMajor ? 425 : 434;
    const halfAngularDeg = isMajor ? 0.55 : 0.32;

    const [x1, y1] = polar(CX, CY, outerR, angle - halfAngularDeg);
    const [x2, y2] = polar(CX, CY, outerR, angle + halfAngularDeg);
    const [x3, y3] = polar(CX, CY, innerR, angle + halfAngularDeg * 0.65);
    const [x4, y4] = polar(CX, CY, innerR, angle - halfAngularDeg * 0.65);

    parts.push(`M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} L ${x4} ${y4} Z`);
  }
  return parts.join(' ');
}

export function buildCompassStudsPath(): string {
  const parts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const angle = i * 45;
    const [ox, oy] = polar(CX, CY, 430, angle);
    const [rx, ry] = polar(CX, CY, 420, angle + 1.15);
    const [ix, iy] = polar(CX, CY, 410, angle);
    const [lx, ly] = polar(CX, CY, 420, angle - 1.15);
    parts.push(`M ${ox} ${oy} L ${rx} ${ry} L ${ix} ${iy} L ${lx} ${ly} Z`);
  }
  return parts.join(' ');
}

export function buildStarPath(): string {
  const starCx = 500;
  const starCy = 170;
  const points: string[] = [];
  for (let i = 0; i < 16; i++) {
    const angle = i * 22.5;
    let r = 11;
    if (i % 4 === 0) {
      r = 46;
    } else if (i % 2 === 0) {
      r = 28;
    }
    const [x, y] = polar(starCx, starCy, r, angle);
    points.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
  }
  return `${points.join(' ')} Z`;
}

/**
 * Generates left-side star facet triangles and mirrored right-side facets
 * so light/shadow gold planes read crisply at both large and small sizes.
 */
export function buildStarFacets(): { light: string; dark: string } {
  const starCx = 500;
  const starCy = 170;
  const lightParts: string[] = [];
  const darkParts: string[] = [];

  for (let i = 0; i < 8; i++) {
    const angle = i * 45;
    const tipR = i % 2 === 0 ? 46 : 28;
    const [tx, ty] = polar(starCx, starCy, tipR, angle);
    const [lx, ly] = polar(starCx, starCy, 11, angle - 22.5);
    const [rx, ry] = polar(starCx, starCy, 11, angle + 22.5);

    lightParts.push(`M ${starCx} ${starCy} L ${lx} ${ly} L ${tx} ${ty} Z`);
    darkParts.push(`M ${starCx} ${starCy} L ${tx} ${ty} L ${rx} ${ry} Z`);
  }

  return {
    light: lightParts.join(' '),
    dark: darkParts.join(' '),
  };
}

interface BladeQuad {
  baseTop: [number, number];
  tip: [number, number];
  elbow: [number, number];
  baseBottom: [number, number];
}

const LEFT_BLADES: readonly BladeQuad[] = [
  {
    baseTop: [414, 412],
    tip: [152, 344],
    elbow: [236, 404],
    baseBottom: [398, 456],
  },
  {
    baseTop: [392, 468],
    tip: [134, 434],
    elbow: [224, 484],
    baseBottom: [376, 512],
  },
  {
    baseTop: [370, 524],
    tip: [138, 520],
    elbow: [228, 558],
    baseBottom: [354, 566],
  },
  {
    baseTop: [348, 578],
    tip: [162, 598],
    elbow: [246, 624],
    baseBottom: [334, 618],
  },
  {
    baseTop: [328, 630],
    tip: [200, 666],
    elbow: [268, 682],
    baseBottom: [316, 668],
  },
];

function bladeToPath(blade: BladeQuad): string {
  const [x1, y1] = blade.baseTop;
  const [x2, y2] = blade.tip;
  const [x3, y3] = blade.elbow;
  const [x4, y4] = blade.baseBottom;
  return `M ${x1} ${y1} Q ${(x1 + x2) / 2 - 20} ${(y1 + y2) / 2 - 24} ${x2} ${y2} Q ${x3} ${y3} ${x4} ${y4} Z`;
}

function mirrorBlade(blade: BladeQuad): BladeQuad {
  const m = ([x, y]: [number, number]): [number, number] => [1000 - x, y];
  return {
    baseTop: m(blade.baseTop),
    tip: m(blade.tip),
    elbow: m(blade.elbow),
    baseBottom: m(blade.baseBottom),
  };
}

export function buildWingBladesPath(): string {
  const left = LEFT_BLADES.map(bladeToPath);
  const right = LEFT_BLADES.map((b) => bladeToPath(mirrorBlade(b)));
  return [...left, ...right].join(' ');
}

export function buildWingBladesFaceted(): { light: string; dark: string } {
  const light: string[] = [];
  const dark: string[] = [];

  for (const blade of LEFT_BLADES) {
    const right = mirrorBlade(blade);
    const [lx1, ly1] = blade.baseTop;
    const [lx2, ly2] = blade.tip;
    const [lx3, ly3] = blade.elbow;
    const [lx4, ly4] = blade.baseBottom;
    const [lmx, lmy] = [round((lx1 + lx4) / 2), round((ly1 + ly4) / 2)];
    light.push(
      `M ${lx1} ${ly1} Q ${(lx1 + lx2) / 2 - 20} ${(ly1 + ly2) / 2 - 24} ${lx2} ${ly2} L ${lmx} ${lmy} Z`,
    );
    dark.push(
      `M ${lmx} ${lmy} L ${lx2} ${ly2} Q ${lx3} ${ly3} ${lx4} ${ly4} Z`,
    );

    const [rx1, ry1] = right.baseTop;
    const [rx2, ry2] = right.tip;
    const [rx3, ry3] = right.elbow;
    const [rx4, ry4] = right.baseBottom;
    const [rmx, rmy] = [round((rx1 + rx4) / 2), round((ry1 + ry4) / 2)];
    light.push(
      `M ${rx1} ${ry1} Q ${(rx1 + rx2) / 2 + 20} ${(ry1 + ry2) / 2 - 24} ${rx2} ${ry2} L ${rmx} ${rmy} Z`,
    );
    dark.push(
      `M ${rmx} ${rmy} L ${rx2} ${ry2} Q ${rx3} ${ry3} ${rx4} ${ry4} Z`,
    );
  }

  return { light: light.join(' '), dark: dark.join(' ') };
}

/**
 * Mountain-gate "A": outer strokes meeting at (500, 240) with feet centred at
 * (318, 756) and (682, 756), upper lancet eye above the center plaque, and lower
 * pointed gate portal opening from (500, 560) beneath the title bar.
 */
export function buildMountainGateAPath(): string {
  const outer = [
    'M 500 240',
    'L 720 756',
    'L 642 756',
    'Q 590 612 500 560',
    'Q 410 612 358 756',
    'L 280 756',
    'Z',
  ].join(' ');

  // Counter-clockwise upper lancet cutout visible above the centered bar
  const lancetHole = [
    'M 500 332',
    'L 452 430',
    'Q 476 418 500 416',
    'Q 524 418 548 430',
    'Z',
  ].join(' ');

  return `${outer} ${lancetHole}`;
}

export function buildMountainGateFacets(): {
  light: string;
  dark: string;
  archHighlight: string;
} {
  const leftLight = [
    'M 500 240',
    'L 500 332',
    'L 452 430',
    'L 392 608',
    'L 318 756',
    'L 280 756',
    'Z',
  ].join(' ');

  const leftDark = [
    'M 500 332',
    'L 452 430',
    'L 410 612',
    'L 358 756',
    'L 318 756',
    'L 392 608',
    'Z',
  ].join(' ');

  const rightLight = [
    'M 500 240',
    'L 500 332',
    'L 548 430',
    'L 608 608',
    'L 682 756',
    'L 642 756',
    'Q 590 612 500 560',
    'Q 556 520 562 496',
    'Z',
  ].join(' ');

  const rightDark = [
    'M 500 240',
    'L 720 756',
    'L 682 756',
    'L 608 608',
    'L 548 430',
    'L 500 332',
    'Z',
  ].join(' ');

  const archHighlight = [
    'M 414 558',
    'Q 456 516 500 510',
    'Q 544 516 586 558',
    'L 596 594',
    'Q 550 562 500 560',
    'Q 450 562 404 594',
    'Z',
  ].join(' ');

  return {
    light: `${leftLight} ${rightLight}`,
    dark: `${leftDark} ${rightDark}`,
    archHighlight,
  };
}

/**
 * Center-crossed carved obsidian-brass plaque: 1320 wide (-160..1160) by 132 tall (434..566),
 * chamfered ends bisecting the medallion across y = 500, matching the center title lockup.
 */
export function buildRibbonPath(): string {
  return [
    'M -160 434',
    'L 1160 434',
    'L 1118 500',
    'L 1160 566',
    'L -160 566',
    'L -118 500',
    'Z',
  ].join(' ');
}

export function buildRibbonTrimPath(): string {
  return [
    'M -126 446',
    'L 1126 446',
    'L 1094 500',
    'L 1126 554',
    'L -126 554',
    'L -94 500',
    'Z',
  ].join(' ');
}

export function buildRibbonFoldsPath(): string {
  return [
    'M -160 434 L -118 500 L -160 566 L -126 554 L -94 500 L -126 446 Z',
    'M 1160 434 L 1118 500 L 1160 566 L 1126 554 L 1094 500 L 1126 446 Z',
  ].join(' ');
}
