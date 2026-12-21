import { useId } from 'react';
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
} from './sigilGeometry';

export type SigilVariant = 'full' | 'mono' | 'favicon';

export interface SigilProps {
  readonly variant?: SigilVariant;
  readonly showRibbon?: boolean;
  readonly showTitle?: boolean;
  readonly className?: string;
  readonly size?: number | string;
  readonly title?: string;
}

const OUTER_RING = buildOuterRingPath();
const INNER_RING = buildInnerRingPath();
const DIAL_NOTCHES = buildDialNotchesPath();
const COMPASS_STUDS = buildCompassStudsPath();
const STAR_FULL = buildStarPath();
const STAR_FACETS = buildStarFacets();
const WING_BLADES = buildWingBladesPath();
const WING_FACETS = buildWingBladesFaceted();
const MOUNTAIN_GATE = buildMountainGateAPath();
const MOUNTAIN_FACETS = buildMountainGateFacets();
const RIBBON = buildRibbonPath();
const RIBBON_TRIM = buildRibbonTrimPath();
const RIBBON_FOLDS = buildRibbonFoldsPath();

export function Sigil({
  variant = 'full',
  showRibbon = true,
  showTitle = true,
  className,
  size,
  title = 'Sigil of Ariavis',
}: SigilProps) {
  const uid = useId().replace(/:/g, '');

  if (variant === 'favicon') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        width={size ?? 32}
        height={size ?? 32}
        className={className}
        role="img"
        aria-label={title}
      >
        <rect width="32" height="32" rx="4" fill="#0B0A09" />
        <circle
          cx="16"
          cy="16"
          r="13.5"
          fill="none"
          stroke="#C9A24B"
          strokeWidth="1.75"
        />
        <path
          d="M 16 3.2 L 17 5.7 L 19.6 6.7 L 17 7.7 L 16 10.2 L 15 7.7 L 12.4 6.7 L 15 5.7 Z"
          fill="#E8B04A"
        />
        <path
          fillRule="evenodd"
          d="M 16 11.4 L 25 26.5 L 20.6 26.5 Q 18.6 21.3 16 19.3 Q 13.4 21.3 11.4 26.5 L 7 26.5 Z M 16 15 L 14 18.8 Q 16 17.7 18 18.8 Z"
          fill="#C9A24B"
        />
      </svg>
    );
  }

  const viewBox = showRibbon ? '-180 0 1360 1000' : '0 0 1000 1000';

  if (variant === 'mono') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={viewBox}
        width={size}
        height={size}
        className={className}
        role="img"
        aria-label={title}
      >
        <g fill="currentColor" fillRule="evenodd">
          <path d={OUTER_RING} />
          <path d={DIAL_NOTCHES} />
          <path d={INNER_RING} />
          <path d={COMPASS_STUDS} />
          <path d={WING_BLADES} />
          <path d={STAR_FULL} />
          <path d={MOUNTAIN_GATE} />
          {showRibbon && (
            <>
              <path d={RIBBON_FOLDS} opacity={0.55} />
              <path
                d={RIBBON}
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
              />
              <path
                d={RIBBON_TRIM}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                opacity={0.55}
              />
              <path d={RIBBON} opacity={0.14} />
              {showTitle && (
                <text
                  x="500"
                  y="522"
                  textAnchor="middle"
                  fill="currentColor"
                  fontFamily="Cinzel, Georgia, serif"
                  fontSize="62"
                  fontWeight="700"
                  letterSpacing="8"
                >
                  GAME{' '}
                  <tspan fontSize="34" fontWeight="600" dy="-7">
                    OF
                  </tspan>
                  <tspan dy="7"> ARIAVIS</tspan>
                </text>
              )}
            </>
          )}
        </g>
      </svg>
    );
  }

  const goldGradId = `sigil-gold-${uid}`;
  const bronzeGradId = `sigil-bronze-${uid}`;
  const ribbonGradId = `sigil-ribbon-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E8B04A" />
          <stop offset="50%" stopColor="#C9A24B" />
          <stop offset="100%" stopColor="#9C7132" />
        </linearGradient>
        <linearGradient id={bronzeGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8C5A2B" />
          <stop offset="100%" stopColor="#5C3A1A" />
        </linearGradient>
        <linearGradient id={ribbonGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1A1613" />
          <stop offset="20%" stopColor="#2A2622" />
          <stop offset="50%" stopColor="#1A1613" />
          <stop offset="80%" stopColor="#2A2622" />
          <stop offset="100%" stopColor="#1A1613" />
        </linearGradient>
      </defs>

      <circle cx="500" cy="500" r="456" fill="#0B0A09" opacity={0.82} />

      <path d={OUTER_RING} fill={`url(#${goldGradId})`} fillRule="evenodd" />
      <path d={DIAL_NOTCHES} fill="#C9A24B" />
      <path d={INNER_RING} fill={`url(#${bronzeGradId})`} fillRule="evenodd" />
      <path d={COMPASS_STUDS} fill="#E8B04A" />

      <path d={WING_FACETS.dark} fill={`url(#${bronzeGradId})`} />
      <path d={WING_FACETS.light} fill={`url(#${goldGradId})`} />

      <path d={STAR_FACETS.dark} fill="#8C5A2B" />
      <path d={STAR_FACETS.light} fill="#E8B04A" />

      <path d={MOUNTAIN_FACETS.dark} fill={`url(#${bronzeGradId})`} />
      <path d={MOUNTAIN_FACETS.light} fill={`url(#${goldGradId})`} />
      <path d={MOUNTAIN_FACETS.archHighlight} fill="#C9A24B" />

      {showRibbon && (
        <g>
          <path
            d={RIBBON}
            fill={`url(#${ribbonGradId})`}
            stroke="#C9A24B"
            strokeWidth="8"
          />
          <path d={RIBBON_FOLDS} fill="#8C5A2B" opacity={0.85} />
          <path
            d={RIBBON_TRIM}
            fill="none"
            stroke="#8C5A2B"
            strokeWidth="2.5"
            opacity={0.8}
          />
          {showTitle && (
            <text
              x="500"
              y="522"
              textAnchor="middle"
              fill="#EDE6D6"
              fontFamily="Cinzel, Georgia, serif"
              fontSize="64"
              fontWeight="700"
              letterSpacing="8"
            >
              GAME{' '}
              <tspan fill="#E8B04A" fontSize="35" fontWeight="600" dy="-7">
                OF
              </tspan>
              <tspan dy="7"> ARIAVIS</tspan>
            </text>
          )}
        </g>
      )}
    </svg>
  );
}
