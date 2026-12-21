import type { PortfolioDesign } from '@/content/portfolioTypes';

/**
 * Validates that external Canva links only expose verified view/template URLs
 * and never leak private `/edit` studio URLs (Blueprint Section 13.5).
 */
export function getSafeCanvaUrl(
  design: Pick<PortfolioDesign, 'canva' | 'editLinkConfirmed'>,
): string | null {
  const canva = design.canva;
  if (!canva) {
    return null;
  }
  const normalizedUrl = canva.url.trim();
  if (!normalizedUrl.startsWith('https://')) {
    return null;
  }
  if (canva.linkType === 'edit') {
    return null;
  }
  const looksLikeEditUrl = /\/edit(?:[/?#]|$)/i.test(normalizedUrl);
  if (looksLikeEditUrl && !design.editLinkConfirmed) {
    return null;
  }
  return normalizedUrl;
}
