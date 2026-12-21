import { useCallback, useEffect, useRef, useState } from 'react';
import type { PortfolioDesign } from '@/content/portfolioTypes';
import { getSafeCanvaUrl } from '@/core/canvaSafety';
import { Button, ButtonLink, Chip, Divider, LightboxShell } from '@/ui';
import styles from './DesignLightboxModal.module.css';

export interface DesignLightboxModalProps {
  readonly isOpen: boolean;
  readonly design: PortfolioDesign | null;
  readonly onClose: () => void;
  readonly onPrev?: () => void;
  readonly onNext?: () => void;
}

export function DesignLightboxModal({
  isOpen,
  design,
  onClose,
  onPrev,
  onNext,
}: DesignLightboxModalProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const resetTransform = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.5).toFixed(2)));
      if (next <= 1) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' && onPrev) {
        event.preventDefault();
        resetTransform();
        onPrev();
      } else if (event.key === 'ArrowRight' && onNext) {
        event.preventDefault();
        resetTransform();
        onNext();
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        zoomIn();
      } else if (event.key === '-') {
        event.preventDefault();
        zoomOut();
      } else if (event.key === '0') {
        event.preventDefault();
        resetTransform();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onNext, onPrev, resetTransform, zoomIn, zoomOut]);

  if (!isOpen || !design) {
    return null;
  }

  const safeCanvaUrl = getSafeCanvaUrl(design);

  const controls = (
    <div className={styles.zoomBar} aria-label="Zoom controls">
      <Button
        variant="ghost"
        onClick={zoomOut}
        disabled={zoom <= 1}
        aria-label="Zoom out"
      >
        -
      </Button>
      <span className={styles.zoomReadout}>{Math.round(zoom * 100)}%</span>
      <Button
        variant="ghost"
        onClick={zoomIn}
        disabled={zoom >= 3}
        aria-label="Zoom in"
      >
        +
      </Button>
      <Button variant="ghost" onClick={resetTransform} aria-label="Reset zoom">
        Reset
      </Button>
    </div>
  );

  const sidebar = (
    <div className={styles.sidebar}>
      <div className={styles.chips}>
        <Chip active>{design.category}</Chip>
        {design.createdAt && <Chip>{design.createdAt}</Chip>}
        {design.isFixture && <Chip>Dev Fixture</Chip>}
      </div>

      <p className={styles.description}>{design.description}</p>

      {design.context && (
        <div>
          <h3 className={styles.metaHeading}>Brief &amp; Context</h3>
          <p className={styles.context}>{design.context}</p>
        </div>
      )}

      {design.imageMeta?.width && design.imageMeta?.height && (
        <p className={styles.dims}>
          Original aspect: {design.imageMeta.width} × {design.imageMeta.height}
          px
        </p>
      )}

      {(safeCanvaUrl || design.publishedUrl) && (
        <>
          <Divider />
          <div className={styles.linkActions}>
            {safeCanvaUrl && (
              <ButtonLink
                external
                href={safeCanvaUrl}
                variant="primary"
                iconLeft="external-link"
              >
                Open in Canva
              </ButtonLink>
            )}
            {design.publishedUrl && (
              <ButtonLink
                external
                href={design.publishedUrl}
                variant="secondary"
                iconLeft="external-link"
              >
                View Published Post
              </ButtonLink>
            )}
          </div>
        </>
      )}
    </div>
  );

  return (
    <LightboxShell
      isOpen={isOpen}
      onClose={() => {
        resetTransform();
        onClose();
      }}
      title={design.title}
      subtitle={`${design.category}${design.createdAt ? ` · ${design.createdAt}` : ''}`}
      onPrev={
        onPrev
          ? () => {
              resetTransform();
              onPrev();
            }
          : undefined
      }
      onNext={
        onNext
          ? () => {
              resetTransform();
              onNext();
            }
          : undefined
      }
      controls={controls}
      sidebar={sidebar}
    >
      <div
        className={styles.viewport}
        onDoubleClick={() => {
          if (zoom > 1) {
            resetTransform();
          } else {
            zoomIn();
          }
        }}
        onWheel={(event) => {
          if (event.deltaY < 0) {
            zoomIn();
          } else if (event.deltaY > 0) {
            zoomOut();
          }
        }}
        onPointerDown={(event) => {
          if (zoom <= 1) {
            return;
          }
          dragRef.current = {
            active: true,
            startX: event.clientX,
            startY: event.clientY,
            originX: pan.x,
            originY: pan.y,
          };
        }}
        onPointerMove={(event) => {
          if (!dragRef.current.active) {
            return;
          }
          setPan({
            x:
              dragRef.current.originX +
              (event.clientX - dragRef.current.startX),
            y:
              dragRef.current.originY +
              (event.clientY - dragRef.current.startY),
          });
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
      >
        <img
          src={design.image}
          alt={design.alt}
          draggable={false}
          className={styles.zoomImg}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            cursor: zoom > 1 ? 'grab' : 'zoom-in',
          }}
        />
      </div>
    </LightboxShell>
  );
}

export default DesignLightboxModal;
