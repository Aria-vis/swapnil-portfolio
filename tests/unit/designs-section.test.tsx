import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { getSafeCanvaUrl } from '@/core/canvaSafety';
import { WORLD_CONFIG } from '@/core/config';
import { getPortfolioData } from '@/content/portfolioData';
import { DesignDetailPage } from '@/features/designs/DesignDetailPage';
import { DesignsPage } from '@/features/designs/DesignsPage';
import { selectResidentBanners } from '@/world/scenes/interiors/bannerSelection';

describe('Unit 5d: Banners Gallery, Lightbox, Canva Safety & Banner Hall', () => {
  it('blocks private Canva studio /edit links and only allows validated view/template links', () => {
    expect(
      getSafeCanvaUrl({
        canva: {
          url: 'https://www.canva.com/design/abc/edit',
          linkType: 'edit',
        },
        editLinkConfirmed: false,
      }),
    ).toBeNull();

    expect(
      getSafeCanvaUrl({
        canva: {
          url: 'https://www.canva.com/design/abc/edit',
          linkType: 'view',
        },
        editLinkConfirmed: false,
      }),
    ).toBeNull();

    expect(
      getSafeCanvaUrl({
        canva: {
          url: 'https://www.canva.com/design/abc/view',
          linkType: 'view',
        },
        editLinkConfirmed: false,
      }),
    ).toBe('https://www.canva.com/design/abc/view');
  });

  it('caps BannerHall resident textures at WORLD_CONFIG.maxResidentBannerTextures (24)', () => {
    const sample = getPortfolioData().designs[0];
    expect(sample).toBeDefined();
    if (!sample) return;
    const thirty = Array.from({ length: 30 }, (_, i) => ({
      ...sample,
      slug: `banner-${i}`,
    }));
    expect(selectResidentBanners(thirty)).toHaveLength(
      WORLD_CONFIG.maxResidentBannerTextures,
    );
  });

  it('renders DesignsPage category filtering and opens zoomable DesignLightboxModal with zero axe violations', async () => {
    const data = getPortfolioData();
    const first = data.designs[0];
    expect(first).toBeDefined();
    if (!first) return;

    const galleryRender = render(
      <MemoryRouter>
        <DesignsPage />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { name: /banners/i }),
    ).toBeInTheDocument();
    const auditGallery = await axe.run(galleryRender.container);
    expect(auditGallery.violations).toEqual([]);
    galleryRender.unmount();

    const detailRender = render(
      <MemoryRouter initialEntries={[`/designs/${first.slug}`]}>
        <Routes>
          <Route path="/designs/:slug" element={<DesignDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();

    const zoomInBtn = screen.getByRole('button', { name: /zoom in/i });
    fireEvent.click(zoomInBtn);
    expect(screen.getByText('150%')).toBeInTheDocument();

    const resetBtn = screen.getByRole('button', { name: /reset zoom/i });
    fireEvent.click(resetBtn);
    expect(screen.getByText('100%')).toBeInTheDocument();

    const auditLightbox = await axe.run(detailRender.container);
    expect(auditLightbox.violations).toEqual([]);
  });
});
