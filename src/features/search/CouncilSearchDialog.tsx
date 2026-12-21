import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { useNavigate } from 'react-router';
import { Button, Chip, Dialog } from '@/ui';
import {
  buildSearchDocuments,
  createPortfolioMiniSearch,
  type SearchDocument,
} from './searchEngine';
import styles from './CouncilSearchDialog.module.css';

export interface CouncilSearchDialogProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

type KindFilter = 'all' | 'project' | 'writing' | 'design' | 'about';

const KIND_LABELS: Record<SearchDocument['kind'], string> = {
  project: 'Project',
  writing: 'Writing',
  design: 'Design',
  about: 'About',
};

export function CouncilSearchDialog({
  isOpen,
  onClose,
}: CouncilSearchDialogProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const documents = useMemo(() => buildSearchDocuments(), []);
  const miniSearch = useMemo(
    () => createPortfolioMiniSearch(documents),
    [documents],
  );
  const docsById = useMemo(
    () => new Map(documents.map((d) => [d.id, d])),
    [documents],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen]);

  const results = useMemo(() => {
    const trimmed = query.trim();
    const matched = trimmed
      ? miniSearch
          .search(trimmed)
          .map((hit) => docsById.get(hit.id as string))
          .filter((d): d is SearchDocument => Boolean(d))
      : documents;

    return kindFilter === 'all'
      ? matched.slice(0, 12)
      : matched.filter((item) => item.kind === kindFilter).slice(0, 12);
  }, [docsById, documents, kindFilter, miniSearch, query]);

  const handleSelect = (doc: SearchDocument) => {
    onClose();
    void navigate(doc.route);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) {
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = results[activeIndex] ?? results[0];
      if (chosen) {
        handleSelect(chosen);
      }
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Council Search"
      subtitle="Search projects, writing, designs, and skills across Ariaros"
    >
      <div className={styles.wrap}>
        <div className={styles.inputRow}>
          <label htmlFor="council-search-input" className="sr-only">
            Search portfolio content
          </label>
          <input
            ref={inputRef}
            id="council-search-input"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search by title, technology, tag, or topic…"
            className={styles.input}
          />
          {query && (
            <Button
              variant="ghost"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
            >
              Clear search
            </Button>
          )}
        </div>

        <div
          className={styles.filters}
          role="group"
          aria-label="Filter search results by section"
        >
          {(
            [
              ['all', 'All'],
              ['project', 'Projects'],
              ['writing', 'Writing'],
              ['design', 'Designs'],
              ['about', 'About'],
            ] as const
          ).map(([value, label]) => (
            <Chip
              key={value}
              active={kindFilter === value}
              onClick={() => {
                setKindFilter(value);
                setActiveIndex(0);
              }}
            >
              {label}
            </Chip>
          ))}
        </div>

        {results.length === 0 ? (
          <p className={styles.empty}>
            No matching records found for &ldquo;{query}&rdquo;.
          </p>
        ) : (
          <ul className={styles.results} role="listbox" aria-label="Results">
            {results.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`${styles.resultBtn} ${selected ? styles.resultActive : ''}`}
                    onClick={() => handleSelect(item)}
                  >
                    <div className={styles.resultTop}>
                      <span className={styles.resultTitle}>{item.title}</span>
                      <span className={styles.resultKind}>
                        {KIND_LABELS[item.kind]}
                      </span>
                    </div>
                    <span className={styles.resultSummary}>{item.summary}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Dialog>
  );
}

export default CouncilSearchDialog;
