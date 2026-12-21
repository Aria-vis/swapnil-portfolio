import { type WorldLocation } from '@/core/stores';

export type InteriorKind = 'archive' | 'banner-hall' | 'tower' | 'rookery';

export function mapLocationToInterior(
  location: WorldLocation,
): InteriorKind | null {
  switch (location) {
    case 'writing':
      return 'archive';
    case 'designs':
      return 'banner-hall';
    case 'about':
      return 'tower';
    case 'contact':
      return 'rookery';
    default:
      return null;
  }
}

export function mapRouteToInteriorKind(route: string): InteriorKind | null {
  if (route === '/writing' || route.startsWith('/writing/')) return 'archive';
  if (route === '/designs' || route.startsWith('/designs/'))
    return 'banner-hall';
  if (route === '/about' || route.startsWith('/about/')) return 'tower';
  if (route === '/contact') return 'rookery';
  return null;
}

const prefetched = new Set<InteriorKind>();

/**
 * Zero-Three prefetcher called by Wayfinder hover/focus (Section 8.7 & 22.7),
 * skipping when navigator.connection.saveData is active.
 */
export function prefetchInteriorChunk(kind: InteriorKind): void {
  if (prefetched.has(kind)) {
    return;
  }
  const nav =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { connection?: { saveData?: boolean } })
      : null;
  if (nav?.connection?.saveData) {
    return;
  }
  prefetched.add(kind);
  switch (kind) {
    case 'archive':
      void import('@/world/scenes/interiors/ArchiveShell');
      break;
    case 'banner-hall':
      void import('@/world/scenes/interiors/BannerHallShell');
      break;
    case 'tower':
      void import('@/world/scenes/interiors/TowerShell');
      break;
    case 'rookery':
      void import('@/world/scenes/interiors/RookeryShell');
      break;
  }
}
