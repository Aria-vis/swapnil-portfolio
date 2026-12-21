import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  buildCompassStudsPath,
  buildDialNotchesPath,
  buildInnerRingPath,
  buildMountainGateAPath,
  buildMountainGateFacets,
  buildOuterRingPath,
  buildRibbonFoldsPath,
  buildRibbonPath,
  buildRibbonTrimPath,
  buildStarFacets,
  buildStarPath,
  buildWingBladesFaceted,
  buildWingBladesPath,
} from '../src/ui/sigil/sigilGeometry';

const rootDir = process.cwd();
const sigilDir = join(rootDir, 'src', 'ui', 'sigil');
const publicDir = join(rootDir, 'public');
mkdirSync(sigilDir, { recursive: true });
mkdirSync(publicDir, { recursive: true });

const outerRing = buildOuterRingPath();
const innerRing = buildInnerRingPath();
const dialNotches = buildDialNotchesPath();
const compassStuds = buildCompassStudsPath();
const starFull = buildStarPath();
const starFacets = buildStarFacets();
const wingBlades = buildWingBladesPath();
const wingFacets = buildWingBladesFaceted();
const mountainGate = buildMountainGateAPath();
const mountainFacets = buildMountainGateFacets();
const ribbon = buildRibbonPath();
const ribbonTrim = buildRibbonTrimPath();
const ribbonFolds = buildRibbonFoldsPath();

const sigilFullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-180 0 1360 1000" role="img" aria-label="Sigil of Ariavis">
  <defs>
    <linearGradient id="sigil-gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E8B04A" />
      <stop offset="50%" stop-color="#C9A24B" />
      <stop offset="100%" stop-color="#9C7132" />
    </linearGradient>
    <linearGradient id="sigil-bronze" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#8C5A2B" />
      <stop offset="100%" stop-color="#5C3A1A" />
    </linearGradient>
    <linearGradient id="sigil-ribbon" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1A1613" />
      <stop offset="50%" stop-color="#2A2622" />
      <stop offset="100%" stop-color="#1A1613" />
    </linearGradient>
  </defs>
  <circle cx="500" cy="500" r="456" fill="#0B0A09" opacity="0.88" />
  <path d="${outerRing}" fill="url(#sigil-gold)" fill-rule="evenodd" />
  <path d="${dialNotches}" fill="#C9A24B" />
  <path d="${innerRing}" fill="url(#sigil-bronze)" fill-rule="evenodd" />
  <path d="${compassStuds}" fill="#E8B04A" />
  <path d="${wingFacets.dark}" fill="url(#sigil-bronze)" />
  <path d="${wingFacets.light}" fill="url(#sigil-gold)" />
  <path d="${starFacets.dark}" fill="#8C5A2B" />
  <path d="${starFacets.light}" fill="#E8B04A" />
  <path d="${mountainFacets.dark}" fill="url(#sigil-bronze)" />
  <path d="${mountainFacets.light}" fill="url(#sigil-gold)" />
  <path d="${mountainFacets.archHighlight}" fill="#C9A24B" />
  <path d="${ribbon}" fill="url(#sigil-ribbon)" stroke="#C9A24B" stroke-width="8" />
  <path d="${ribbonFolds}" fill="#8C5A2B" opacity="0.85" />
  <path d="${ribbonTrim}" fill="none" stroke="#8C5A2B" stroke-width="2.5" opacity="0.8" />
  <text x="500" y="522" text-anchor="middle" fill="#EDE6D6" font-family="Cinzel, Georgia, serif" font-size="64" font-weight="700" letter-spacing="8">GAME <tspan fill="#E8B04A" font-size="35" font-weight="600" dy="-7">OF</tspan><tspan dy="7"> ARIAVIS</tspan></text>
</svg>
`;

const sigilMonoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-180 0 1360 1000" role="img" aria-label="Sigil of Ariavis (Monochrome)">
  <g fill="currentColor" fill-rule="evenodd">
    <path d="${outerRing}" />
    <path d="${dialNotches}" />
    <path d="${innerRing}" />
    <path d="${compassStuds}" />
    <path d="${wingBlades}" />
    <path d="${starFull}" />
    <path d="${mountainGate}" />
    <path d="${ribbonFolds}" opacity="0.55" />
    <path d="${ribbon}" fill="none" stroke="currentColor" stroke-width="10" />
    <path d="${ribbonTrim}" fill="none" stroke="currentColor" stroke-width="3" opacity="0.55" />
    <path d="${ribbon}" opacity="0.14" />
    <text x="500" y="522" text-anchor="middle" fill="currentColor" font-family="Cinzel, Georgia, serif" font-size="62" font-weight="700" letter-spacing="8">GAME <tspan font-size="34" font-weight="600" dy="-7">OF</tspan><tspan dy="7"> ARIAVIS</tspan></text>
  </g>
</svg>
`;

const sigil3dLayersSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-180 0 1360 1000">
  <path id="layer-outer-ring" fill="#C9A24B" fill-rule="evenodd" d="${outerRing}" />
  <path id="layer-dial-notches" fill="#C9A24B" d="${dialNotches}" />
  <path id="layer-inner-ring" fill="#8C5A2B" fill-rule="evenodd" d="${innerRing}" />
  <path id="layer-compass-studs" fill="#E8B04A" d="${compassStuds}" />
  <path id="layer-wing-blades" fill="#C9A24B" d="${wingBlades}" />
  <path id="layer-mountain-gate-a" fill="#C9A24B" fill-rule="evenodd" d="${mountainGate}" />
  <path id="layer-star" fill="#E8B04A" d="${starFull}" />
  <path id="layer-ribbon-folds" fill="#8C5A2B" d="${ribbonFolds}" />
  <path id="layer-ribbon" fill="#8C5A2B" d="${ribbon}" />
</svg>
`;

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="4" fill="#0B0A09" />
  <circle cx="16" cy="16" r="13.5" fill="none" stroke="#C9A24B" stroke-width="1.75" />
  <path d="M 16 3.2 L 17 5.7 L 19.6 6.7 L 17 7.7 L 16 10.2 L 15 7.7 L 12.4 6.7 L 15 5.7 Z" fill="#E8B04A" />
  <path fill-rule="evenodd" d="M 16 11.4 L 25 26.5 L 20.6 26.5 Q 18.6 21.3 16 19.3 Q 13.4 21.3 11.4 26.5 L 7 26.5 Z M 16 15 L 14 18.8 Q 16 17.7 18 18.8 Z" fill="#C9A24B" />
</svg>
`;

writeFileSync(join(sigilDir, 'sigil-full.svg'), sigilFullSvg, 'utf8');
writeFileSync(join(sigilDir, 'sigil-mono.svg'), sigilMonoSvg, 'utf8');
writeFileSync(join(sigilDir, 'sigil-3d-layers.svg'), sigil3dLayersSvg, 'utf8');
writeFileSync(join(publicDir, 'favicon.svg'), faviconSvg, 'utf8');

console.log('Generated 4 Sigil SVG assets cleanly.');
