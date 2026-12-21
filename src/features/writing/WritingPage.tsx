import { useMemo, useState } from 'react';
import MiniSearch from 'minisearch';
import { Link } from 'react-router';
import { resolveWritingBody } from '@/content/contentBodies';
import { getPortfolioData } from '@/content/portfolioData';
import type { PortfolioWriting } from '@/content/portfolioTypes';
import { Button, ButtonLink, Chip, Divider, Panel } from '@/ui';
import styles from './WritingPage.module.css';

export interface WritingPageProps {
  readonly compact?: boolean;
  readonly onSelectArticle?: (slug: string) => void;
}

export function WritingPage({
  compact = false,
  onSelectArticle,
}: WritingPageProps) {
  const data = getPortfolioData();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const categories = useMemo(
    () => [...new Set(data.writing.map((item) => item.category))],
    [data.writing],
  );

  const miniSearch = useMemo(() => {
    const index = new MiniSearch<PortfolioWriting>({
      idField: 'slug',
      fields: ['title', 'summary', 'category', 'body'],
      storeFields: ['slug'],
      searchOptions: {
        boost: { title: 3, summary: 1.5 },
        prefix: true,
        fuzzy: 0.2,
      },
    });
    index.addAll(
      data.writing.map((item) => ({
        ...item,
        body: resolveWritingBody(item.slug, item.body),
      })),
    );
    return index;
  }, [data.writing]);

  const filtered = useMemo(() => {
    const trimmed = query.trim();
    let list: readonly PortfolioWriting[] = data.writing;

    if (trimmed) {
      const hitSlugs = new Set(
        miniSearch.search(trimmed).map((hit) => hit.id as string),
      );
      list = data.writing.filter((item) => hitSlugs.has(item.slug));
    }

    if (selectedCategory) {
      list = list.filter((item) => item.category === selectedCategory);
    }

    return [...list].sort((a, b) =>
      sortOrder === 'newest'
        ? b.publishedAt.localeCompare(a.publishedAt)
        : a.publishedAt.localeCompare(b.publishedAt),
    );
  }, [data.writing, miniSearch, query, selectedCategory, sortOrder]);

  return (
    <div className={compact ? styles.compactWrap : styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Scripts &amp; Scrolls</h1>
          <p className={styles.subtitle}>
            Writing — Articles, engineering notes, and system explorations
          </p>
        </div>
      </div>

      <Divider />

      <div className={styles.controls}>
        <div className={styles.searchRow}>
          <label htmlFor="writing-search" className="sr-only">
            Search articles
          </label>
          <input
            id="writing-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search writing by title, topic, tag, or body…"
            className={styles.searchInput}
          />
          {query && (
            <Button variant="ghost" onClick={() => setQuery('')}>
              Clear
            </Button>
          )}
        </div>

        <div className={styles.filterBar}>
          <div
            className={styles.chips}
            role="group"
            aria-label="Filter articles by category"
          >
            <Chip
              active={selectedCategory === null}
              onClick={() => setSelectedCategory(null)}
            >
              All ({data.writing.length})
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

          <div className={styles.chips} role="group" aria-label="Sort articles">
            <Chip
              active={sortOrder === 'newest'}
              onClick={() => setSortOrder('newest')}
            >
              Newest
            </Chip>
            <Chip
              active={sortOrder === 'oldest'}
              onClick={() => setSortOrder('oldest')}
            >
              Oldest
            </Chip>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Panel surface="basalt">
          <p style={{ margin: 0, color: 'var(--c-text-muted)' }}>
            {data.writing.length === 0
              ? 'Essays, technical notes, and architectural write-ups are currently in preparation.'
              : 'No articles match your current filter or search query.'}
          </p>
        </Panel>
      ) : (
        <div className={styles.grid}>
          {filtered.map((article) => (
            <Panel key={article.slug} surface="basalt" className={styles.card}>
              <div className={styles.metaRow}>
                <span className={styles.category}>{article.category}</span>
                <span className={styles.date}>
                  {article.publishedAt} · {article.readingMinutes} min read
                </span>
              </div>

              <h2 className={styles.title}>
                {onSelectArticle ? (
                  <button
                    type="button"
                    className={styles.titleBtn}
                    onClick={() => onSelectArticle(article.slug)}
                  >
                    {article.title}
                  </button>
                ) : (
                  <Link
                    to={`/writing/${article.slug}`}
                    className={styles.titleLink}
                  >
                    {article.title}
                  </Link>
                )}
              </h2>

              <p className={styles.summary}>{article.summary}</p>

              {article.tags.length > 0 && (
                <div className={styles.chips}>
                  {article.tags.map((tag) => (
                    <Chip key={tag}>{tag}</Chip>
                  ))}
                </div>
              )}

              <div className={styles.actions}>
                {onSelectArticle ? (
                  <Button
                    variant="primary"
                    iconRight="arrow-right"
                    onClick={() => onSelectArticle(article.slug)}
                  >
                    Open scroll
                  </Button>
                ) : (
                  <ButtonLink
                    to={`/writing/${article.slug}`}
                    variant="primary"
                    iconRight="arrow-right"
                  >
                    Read scroll
                  </ButtonLink>
                )}
                {article.externalUrl && (
                  <ButtonLink
                    external
                    href={article.externalUrl}
                    variant="secondary"
                    iconLeft="external-link"
                  >
                    Read on {article.platform ?? 'External Site'}
                  </ButtonLink>
                )}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}

export default WritingPage;
