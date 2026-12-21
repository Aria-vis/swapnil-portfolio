import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Generates deterministic high-contrast static poster SVGs for Classic View & SSR metadata fallbacks
 * without pulling headless browser binaries into build CI (Blueprint Section 9.4 & 26.8).
 */
function run(): void {
  const postersDir = join(process.cwd(), 'public', 'posters');
  mkdirSync(postersDir, { recursive: true });

  const realmPoster = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" role="img" aria-label="The Realm of Ariavis dawn citadel silhouette">
  <defs>
    <radialGradient id="dawnGlow" cx="56%" cy="54%" r="54%">
      <stop offset="0%" stop-color="#E8B04A" stop-opacity="0.45" />
      <stop offset="48%" stop-color="#8C5A2B" stop-opacity="0.2" />
      <stop offset="100%" stop-color="#0B0A09" stop-opacity="1" />
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0B0A09" />
  <rect width="1200" height="630" fill="url(#dawnGlow)" />
  <path d="M0 500 L180 460 L340 485 L520 420 L650 310 L700 220 L740 300 L820 270 L850 350 L980 430 L1200 475 L1200 630 L0 630 Z" fill="#1A1613" />
  <rect x="615" y="160" width="90" height="190" fill="#14110E" />
  <polygon points="615,160 660,105 705,160" fill="#2A2622" />
  <rect x="652" y="210" width="16" height="28" fill="#F6E7B4" />
  <line x1="80" y1="540" x2="1120" y2="540" stroke="#C9A24B" stroke-opacity="0.4" />
  <text x="80" y="120" fill="#EDE6D6" font-family="Georgia, serif" font-size="44" letter-spacing="4">GAME OF ARIAVIS</text>
  <text x="80" y="162" fill="#C9A24B" font-family="Georgia, serif" font-size="20" letter-spacing="3">THE REALM OF ARIAVIS</text>
</svg>
`;

  const mapPoster = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" role="img" aria-label="The Map of Ariaros regional overview">
  <rect width="1200" height="630" fill="#14100D" />
  <circle cx="600" cy="315" r="240" fill="none" stroke="#C9A24B" stroke-opacity="0.45" stroke-width="2" />
  <circle cx="600" cy="315" r="150" fill="none" stroke="#8C5A2B" stroke-opacity="0.5" stroke-width="1.5" />
  <circle cx="600" cy="315" r="12" fill="#E8B04A" />
  <text x="600" y="560" text-anchor="middle" fill="#C9A24B" font-family="Georgia, serif" font-size="22" letter-spacing="4">THE MAP OF ARIAROS</text>
</svg>
`;

  writeFileSync(join(postersDir, 'realm-poster.svg'), realmPoster, 'utf8');
  writeFileSync(join(postersDir, 'map-poster.svg'), mapPoster, 'utf8');
  console.log(
    'Generated realm-poster.svg and map-poster.svg in public/posters/.',
  );
}

run();
