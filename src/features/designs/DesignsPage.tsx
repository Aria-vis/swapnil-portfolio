import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { getPortfolioData } from '@/content/portfolioData';
import type { PortfolioDesign } from '@/content/portfolioTypes';
import { getSafeCanvaUrl } from '@/core/canvaSafety';
import { Button, ButtonLink, Chip, Divider, Panel } from '@/ui';
import styles from './DesignsPage.module.css';

export interface DesignsPageProps {
  readonly compact?: boolean;
  readonly onSelectDesign?: (slug: string) => void;
}

export function DesignsPage({
  compact = false,
  onSelectDesign,
}: DesignsPageProps) {
  const data = getPortfolioData();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = useMemo(
    () => [...new Set(data.designs.map((d) => d.category))],
    [data.designs],
  );

  const visibleDesigns = useMemo(() => {
    if (!selectedCategory) {
      return data.designs;
    }
    return data.designs.filter((d) => d.category === selectedCategory);
  }, [data.designs, selectedCategory]);

  const handleOpen = (design: PortfolioDesign) => {
    onSelectDesign?.(design.slug);
  };

  return (
    <div className={compact ? styles.compactWrap : styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Banners</h1>
          <p className={styles.subtitle}>
            Designs — Posters, infographics, UI studies, and visual crafts
          </p>
        </div>
      </div>

      <Divider />

      {categories.length > 0 && (
        <div
          className={styles.filters}
          role="group"
          aria-label="Filter designs by category"
        >
          <Chip
            active={selectedCategory === null}
            onClick={() => setSelectedCategory(null)}
          >
            All Wings ({data.designs.length})
          </Chip>
          {categories.map((cat) => (
            <Chip
              key={cat}
              active={selectedCategory === cat}
              onClick={() =>
                setSelectedCategory(selectedCategory === cat ? null : cat)
              }
            >
              {cat}
            </Chip>
          ))}
        </div>
      )}

      {visibleDesigns.length === 0 ? (
        <Panel surface="basalt">
          <p style={{ margin: 0, color: 'var(--c-text-muted)' }}>
            {data.designs.length === 0
              ? 'Design posters and visual artifacts will appear here once curated and approved.'
              : 'No banners match this category filter.'}
          </p>
        </Panel>
      ) : (
        <div className={styles.masonry}>
          {visibleDesigns.map((design) => {
            const safeCanvaUrl = getSafeCanvaUrl(design);
            const aspect =
              design.imageMeta?.width && design.imageMeta?.height
                ? `${design.imageMeta.width} / ${design.imageMeta.height}`
                : undefined;

            return (
              <Panel
                key={design.slug}
                surface="basalt"
                compact
                className={styles.card}
              >
                <div
                  className={styles.frame}
                  style={aspect ? { aspectRatio: aspect } : undefined}
                >
                  <picture>
                    {design.imageMeta?.avifSrcSet && (
                      <source
                        type="image/avif"
                        srcSet={design.imageMeta.avifSrcSet}
                        sizes="(max-width: 768px) 100vw, 420px"
                      />
                    )}
                    {design.imageMeta?.webpSrcSet && (
                      <source
                        type="image/webp"
                        srcSet={design.imageMeta.webpSrcSet}
                        sizes="(max-width: 768px) 100vw, 420px"
                      />
                    )}
                    <img
                      src={design.image}
                      alt={design.alt}
                      width={design.imageMeta?.width}
                      height={design.imageMeta?.height}
                      loading="lazy"
                      className={styles.image}
                    />
                  </picture>
                </div>

                <div className={styles.body}>
                  <div className={styles.metaRow}>
                    <span className={styles.category}>{design.category}</span>
                    {design.createdAt && (
                      <span className={styles.date}>{design.createdAt}</span>
                    )}
                  </div>

                  <h2 className={styles.title}>
                    {onSelectDesign ? (
                      <button
                        type="button"
                        className={styles.titleBtn}
                        onClick={() => handleOpen(design)}
                      >
                        {design.title}
                      </button>
                    ) : (
                      <Link
                        to={`/designs/${design.slug}`}
                        className={styles.titleLink}
                      >
                        {design.title}
                      </Link>
                    )}
                  </h2>

                  <p className={styles.description}>{design.description}</p>

                  <div className={styles.actions}>
                    {onSelectDesign ? (
                      <Button
                        variant="primary"
                        onClick={() => handleOpen(design)}
                      >
                        Inspect banner
                      </Button>
                    ) : (
                      <ButtonLink
                        to={`/designs/${design.slug}`}
                        variant="primary"
                      >
                        Inspect banner
                      </ButtonLink>
                    )}

                    {safeCanvaUrl && (
                      <ButtonLink
                        external
                        href={safeCanvaUrl}
                        variant="secondary"
                        iconLeft="external-link"
                      >
                        Open in Canva
                      </ButtonLink>
                    )}
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default DesignsPage;
