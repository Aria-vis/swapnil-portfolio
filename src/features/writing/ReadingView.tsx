import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { resolveWritingBody } from '@/content/contentBodies';
import { extractMarkdownHeadings } from '@/content/markdownHeadings';
import type { PortfolioWriting } from '@/content/portfolioTypes';
import { usePrefsStore } from '@/core/stores';
import { Button, ButtonLink, Chip, Divider, Panel } from '@/ui';
import styles from './ReadingView.module.css';

const LazyMarkdown = lazy(
  () => import('@/components/markdown/MarkdownRenderer'),
);

export interface ReadingViewProps {
  readonly article: PortfolioWriting;
  readonly scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  readonly onReturn?: () => void;
  readonly insideDialog?: boolean;
}

export function ReadingView({
  article,
  scrollContainerRef,
  onReturn,
  insideDialog = false,
}: ReadingViewProps) {
  const readingTheme = usePrefsStore((s) => s.readingTheme);
  const setReadingTheme = usePrefsStore((s) => s.setReadingTheme);
  const textSize = usePrefsStore((s) => s.textSize);
  const setTextSize = usePrefsStore((s) => s.setTextSize);

  const [progress, setProgress] = useState(0);
  const articleRef = useRef<HTMLElement | null>(null);

  const body = useMemo(
    () => resolveWritingBody(article.slug, article.body),
    [article.body, article.slug],
  );

  const headings = useMemo(() => extractMarkdownHeadings(body), [body]);
  const showToc = headings.length >= 3;

  useEffect(() => {
    const target = scrollContainerRef?.current ?? window;
    const updateProgress = () => {
      if (scrollContainerRef?.current) {
        const el = scrollContainerRef.current;
        const max = Math.max(1, el.scrollHeight - el.clientHeight);
        setProgress(Math.min(1, Math.max(0, el.scrollTop / max)));
      } else {
        const max = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        setProgress(Math.min(1, Math.max(0, window.scrollY / max)));
      }
    };
    updateProgress();
    target.addEventListener('scroll', updateProgress, { passive: true });
    return () => target.removeEventListener('scroll', updateProgress);
  }, [scrollContainerRef]);

  const isParchment = readingTheme === 'parchment';
  const sizeClass =
    textSize === 'sm'
      ? styles.sizeSm
      : textSize === 'lg'
        ? styles.sizeLg
        : styles.sizeMd;

  const HeadingTag = insideDialog ? 'h2' : 'h1';

  return (
    <div className={styles.wrap}>
      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      <div className={styles.toolbar}>
        {onReturn ? (
          <Button variant="ghost" iconLeft="arrow-left" onClick={onReturn}>
            Return to Scripts &amp; Scrolls
          </Button>
        ) : (
          <Link to="/writing" className={styles.backLink}>
            ← Return to Scripts &amp; Scrolls
          </Link>
        )}

        <div className={styles.controls}>
          <div
            className={styles.controlGroup}
            role="group"
            aria-label="Reading theme"
          >
            <Chip
              active={readingTheme === 'parchment'}
              onClick={() => setReadingTheme('parchment')}
            >
              Parchment
            </Chip>
            <Chip
              active={readingTheme === 'basalt'}
              onClick={() => setReadingTheme('basalt')}
            >
              Basalt
            </Chip>
          </div>

          <div
            className={styles.controlGroup}
            role="group"
            aria-label="Text size"
          >
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <Chip
                key={sz}
                active={textSize === sz}
                onClick={() => setTextSize(sz)}
              >
                {sz.toUpperCase()}
              </Chip>
            ))}
          </div>

          <Button
            variant="ghost"
            onClick={() => {
              if (typeof window.print === 'function') {
                window.print();
              }
            }}
          >
            Print
          </Button>
        </div>
      </div>

      <div className={showToc ? styles.gridWithToc : styles.gridSingle}>
        {showToc && (
          <aside className={styles.tocAside} aria-label="Table of contents">
            <Panel surface="basalt" compact>
              <p className={styles.tocTitle}>Contents</p>
              <ul className={styles.tocList}>
                {headings.map((h) => (
                  <li
                    key={h.id}
                    className={h.level === 3 ? styles.tocNested : undefined}
                  >
                    <a href={`#${h.id}`} className={styles.tocLink}>
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </Panel>
          </aside>
        )}

        <Panel
          surface={isParchment ? 'parchment' : 'basalt'}
          className={`${styles.sheet} ${sizeClass}`}
        >
          <article ref={articleRef}>
            <div className={styles.metaRow}>
              <Chip onParchment={isParchment} active>
                {article.category}
              </Chip>
              <Chip onParchment={isParchment}>{article.publishedAt}</Chip>
              <Chip onParchment={isParchment}>
                {article.readingMinutes} min read
              </Chip>
              {article.isFixture && (
                <Chip onParchment={isParchment}>Dev Fixture</Chip>
              )}
            </div>

            <HeadingTag className={styles.title}>{article.title}</HeadingTag>
            <p className={styles.summary}>{article.summary}</p>

            {article.externalUrl && (
              <div style={{ marginTop: 'var(--space-3)' }}>
                <ButtonLink
                  external
                  href={article.externalUrl}
                  variant="secondary"
                  onParchment={isParchment}
                  iconLeft="external-link"
                >
                  Read on {article.platform ?? 'External Platform'}
                </ButtonLink>
              </div>
            )}

            <Divider onParchment={isParchment} />

            {article.cover && article.coverAlt && (
              <img
                src={article.cover}
                alt={article.coverAlt}
                className={styles.cover}
              />
            )}

            <div className={styles.measure}>
              <Suspense fallback={<p>Preparing scroll…</p>}>
                <LazyMarkdown
                  content={body}
                  surface={isParchment ? 'parchment' : 'basalt'}
                />
              </Suspense>
            </div>

            {article.tags.length > 0 && (
              <>
                <Divider onParchment={isParchment} />
                <div className={styles.tagsRow} aria-label="Article tags">
                  {article.tags.map((tag) => (
                    <Chip key={tag} onParchment={isParchment}>
                      {tag}
                    </Chip>
                  ))}
                </div>
              </>
            )}
          </article>
        </Panel>
      </div>
    </div>
  );
}
