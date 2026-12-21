import type { PortfolioDesign } from '@/content/portfolioTypes';
import { WORLD_CONFIG } from '@/core/config';

/**
 * Pure helper enforcing Section 13.4's max 24 resident banner textures limit.
 */
export function selectResidentBanners(
  designs: readonly PortfolioDesign[],
  maxCap: number = WORLD_CONFIG.maxResidentBannerTextures,
): PortfolioDesign[] {
  return designs.slice(0, Math.max(0, maxCap));
}
