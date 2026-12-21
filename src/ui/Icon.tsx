import { type SVGProps } from 'react';

export type IconName =
  | 'home'
  | 'projects'
  | 'writing'
  | 'designs'
  | 'about'
  | 'contact'
  | 'github'
  | 'linkedin'
  | 'email'
  | 'resume'
  | 'external-link'
  | 'close'
  | 'settings'
  | 'help'
  | 'search'
  | 'map'
  | 'compass'
  | 'keyboard'
  | 'view-mode'
  | 'arrow-left'
  | 'arrow-right'
  | 'chevron-down'
  | 'check'
  | 'alert'
  | 'copy'
  | 'download'
  | 'menu'
  | 'sun'
  | 'moon';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  readonly name: IconName;
  readonly size?: number;
  readonly filled?: boolean;
  readonly label?: string;
}

const SHIELD_OUTLINE =
  'M 4.5 3.5 L 12 2 L 19.5 3.5 L 19.5 11.5 C 19.5 16.3 16.2 19.8 12 21.8 C 7.8 19.8 4.5 16.3 4.5 11.5 Z';

export function Icon({
  name,
  size = 20,
  filled = false,
  label,
  className,
  ...rest
}: IconProps) {
  const accessibilityProps = label
    ? { role: 'img' as const, 'aria-label': label }
    : { 'aria-hidden': true as const };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      {...accessibilityProps}
      {...rest}
    >
      {renderGlyph(name, filled)}
    </svg>
  );
}

function renderGlyph(name: IconName, filled: boolean) {
  switch (name) {
    case 'home':
      return (
        <>
          <path
            d={SHIELD_OUTLINE}
            fill={filled ? 'currentColor' : 'none'}
            fillOpacity={filled ? 0.16 : 0}
          />
          <path d="M 8 15.5 L 10 11.5 L 14 11.5 L 16 15.5" />
          <path d="M 10 11.5 V 8.5 H 11.2 V 9.5 H 12.8 V 8.5 H 14 V 11.5" />
          <path d="M 12 15.5 V 13" />
        </>
      );

    case 'projects':
      return (
        <>
          <path
            d={SHIELD_OUTLINE}
            fill={filled ? 'currentColor' : 'none'}
            fillOpacity={filled ? 0.16 : 0}
          />
          <path d="M 7.5 9.5 L 10.5 8 L 13.5 9.5 L 16.5 8 V 14.5 L 13.5 16 L 10.5 14.5 L 7.5 16 Z" />
          <path d="M 12 10 V 6.5 L 15 7.5 L 12 8.7" />
        </>
      );

    case 'writing':
      return (
        <>
          <path
            d={SHIELD_OUTLINE}
            fill={filled ? 'currentColor' : 'none'}
            fillOpacity={filled ? 0.16 : 0}
          />
          <path d="M 8.5 7.5 H 14.5 V 15.5 H 8.5 Z" />
          <path d="M 15.5 7 L 10.5 15 L 9 16" />
          <path d="M 10 10.5 H 13" />
        </>
      );

    case 'designs':
      return (
        <>
          <path
            d={SHIELD_OUTLINE}
            fill={filled ? 'currentColor' : 'none'}
            fillOpacity={filled ? 0.16 : 0}
          />
          <path d="M 9.5 6.5 V 17" />
          <path d="M 9.5 7.5 H 16 L 14.2 10 L 16 12.5 H 9.5" />
        </>
      );

    case 'about':
      return (
        <>
          <path
            d={SHIELD_OUTLINE}
            fill={filled ? 'currentColor' : 'none'}
            fillOpacity={filled ? 0.16 : 0}
          />
          <path d="M 9.5 16.5 V 9 L 10.5 7.5 H 13.5 L 14.5 9 V 16.5" />
          <path d="M 9.8 11 L 14.2 12.5 M 9.8 14 L 14.2 15.5" />
        </>
      );

    case 'contact':
      return (
        <>
          <path
            d={SHIELD_OUTLINE}
            fill={filled ? 'currentColor' : 'none'}
            fillOpacity={filled ? 0.16 : 0}
          />
          <path d="M 8 15 L 11 10 L 14 9 L 16 10.5 L 14 11.5 L 13 15.5 L 10 16" />
          <path d="M 14.5 10.5 H 17" />
        </>
      );

    case 'github':
      return (
        <path
          fill="currentColor"
          stroke="none"
          fillRule="evenodd"
          d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.63-1.38-2.22-.26-4.55-1.14-4.55-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.72 0 0 .84-.27 2.75 1.05A9.38 9.38 0 0 1 12 6.94c.85 0 1.71.12 2.5.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"
        />
      );

    case 'linkedin':
      return (
        <path
          fill="currentColor"
          stroke="none"
          d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.3 18.2H5.8V10h2.5v8.2ZM7.05 8.95a1.45 1.45 0 1 1 0-2.9 1.45 1.45 0 0 1 0 2.9ZM18.2 18.2h-2.5v-4.2c0-1-.02-2.3-1.4-2.3-1.4 0-1.6 1.1-1.6 2.2v4.3h-2.5V10h2.4v1.1h.03c.33-.63 1.15-1.3 2.37-1.3 2.54 0 3 1.67 3 3.85v4.55Z"
        />
      );

    case 'email':
      return (
        <>
          <path d="M 3.5 6.5 L 5 5 H 19 L 20.5 6.5 V 17.5 L 19 19 H 5 L 3.5 17.5 Z" />
          <path d="M 4 6 L 12 13 L 20 6" />
        </>
      );

    case 'resume':
      return (
        <>
          <path d="M 6 3 H 15 L 18 6 V 21 H 6 Z" />
          <path d="M 14.5 3 V 6.5 H 18" />
          <path d="M 9 10.5 H 15 M 9 14 H 15 M 9 17.5 H 12.5" />
        </>
      );

    case 'external-link':
      return (
        <>
          <path d="M 14 4 H 20 V 10" />
          <path d="M 11 13 L 20 4" />
          <path d="M 18 13.5 V 19.5 H 4.5 V 6 H 10.5" />
        </>
      );

    case 'close':
      return <path d="M 6 6 L 18 18 M 18 6 L 6 18" />;

    case 'settings':
      return (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M 12 3 V 5.5 M 12 18.5 V 21 M 3 12 H 5.5 M 18.5 12 H 21 M 5.6 5.6 L 7.4 7.4 M 16.6 16.6 L 18.4 18.4 M 18.4 5.6 L 16.6 7.4 M 7.4 16.6 L 5.6 18.4" />
          <path d="M 8 5.2 L 16 5.2 L 18.8 8 L 18.8 16 L 16 18.8 L 8 18.8 L 5.2 16 L 5.2 8 Z" />
        </>
      );

    case 'help':
      return (
        <>
          <path d="M 5 4 H 19 L 20.5 5.5 V 18.5 L 19 20 H 5 L 3.5 18.5 V 5.5 Z" />
          <path d="M 9.8 9.2 C 9.8 7.8 10.8 7 12.1 7 C 13.5 7 14.3 7.9 14.3 9 C 14.3 10.2 13.1 10.8 12 11.7 V 13.2" />
          <path d="M 12 16.5 V 16.8" />
        </>
      );

    case 'search':
      return (
        <>
          <path d="M 6.5 4.5 H 13.5 L 16.5 7.5 V 13.5 L 13.5 16.5 H 6.5 L 3.5 13.5 V 7.5 Z" />
          <path d="M 15.2 15.2 L 20.5 20.5" />
        </>
      );

    case 'map':
      return (
        <>
          <path d="M 3.5 5.5 L 9 3.5 L 15 5.5 L 20.5 3.5 V 18.5 L 15 20.5 L 9 18.5 L 3.5 20.5 Z" />
          <path d="M 9 3.5 V 18.5 M 15 5.5 V 20.5" />
        </>
      );

    case 'compass':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M 12 5.5 L 14.2 10.5 L 12 18.5 L 9.8 10.5 Z" />
          <path d="M 8 12 H 16" />
        </>
      );

    case 'keyboard':
      return (
        <>
          <path d="M 3.5 6.5 H 20.5 V 17.5 H 3.5 Z" />
          <path d="M 6.5 10 H 8 M 10.5 10 H 12 M 14.5 10 H 17.5 M 6.5 14 H 17.5" />
        </>
      );

    case 'view-mode':
      return (
        <>
          <path d="M 12 3 L 21 12 L 12 21 L 3 12 Z" />
          <path d="M 12 3 V 21" />
          <path
            d="M 12 7 L 17 12 L 12 17"
            fill="currentColor"
            fillOpacity={0.28}
          />
        </>
      );

    case 'arrow-left':
      return (
        <>
          <path d="M 19 12 H 5" />
          <path d="M 11 6 L 5 12 L 11 18" />
        </>
      );

    case 'arrow-right':
      return (
        <>
          <path d="M 5 12 H 19" />
          <path d="M 13 6 L 19 12 L 13 18" />
        </>
      );

    case 'chevron-down':
      return <path d="M 6 9 L 12 15 L 18 9" />;

    case 'check':
      return <path d="M 5 12.5 L 10 17.5 L 19.5 7" />;

    case 'alert':
      return (
        <>
          <path d="M 12 3.5 L 21 19.5 H 3 Z" />
          <path d="M 12 9.5 V 13.5" />
          <path d="M 12 16.5 V 16.8" />
        </>
      );

    case 'copy':
      return (
        <>
          <path d="M 9 8.5 H 19.5 V 20 H 9 Z" />
          <path d="M 15 8.5 V 4.5 H 4.5 V 15.5 H 9" />
        </>
      );

    case 'download':
      return (
        <>
          <path d="M 12 4 V 15.5" />
          <path d="M 7.5 11.5 L 12 16 L 16.5 11.5" />
          <path d="M 4.5 19.5 H 19.5" />
        </>
      );

    case 'menu':
      return <path d="M 4 6.5 H 20 M 4 12 H 20 M 4 17.5 H 20" />;

    case 'sun':
      return (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M 12 3 V 5.5 M 12 18.5 V 21 M 3 12 H 5.5 M 18.5 12 H 21 M 5.6 5.6 L 7.4 7.4 M 16.6 16.6 L 18.4 18.4 M 18.4 5.6 L 16.6 7.4 M 7.4 16.6 L 5.6 18.4" />
        </>
      );

    case 'moon':
      return (
        <path d="M 18.5 14.5 A 7 7 0 1 1 9.5 5.5 A 5.5 5.5 0 0 0 18.5 14.5 Z" />
      );
  }
}
