import { isValidElement, type ReactNode } from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { slugifyHeading } from '@/content/markdownHeadings';
import styles from './MarkdownRenderer.module.css';

export interface MarkdownRendererProps {
  readonly content: string;
  readonly surface?: 'basalt' | 'parchment';
  readonly className?: string;
}

function extractNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractNodeText(node.props.children);
  }
  return '';
}

export function MarkdownRenderer({
  content,
  surface = 'basalt',
  className,
}: MarkdownRendererProps) {
  const counts = new Map<string, number>();

  const makeHeadingId = (children: ReactNode): string => {
    const base = slugifyHeading(extractNodeText(children)) || 'section';
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  };

  const components: Components = {
    h2: ({ children, ...rest }) => (
      <h2 id={makeHeadingId(children)} {...rest}>
        {children}
      </h2>
    ),
    h3: ({ children, ...rest }) => (
      <h3 id={makeHeadingId(children)} {...rest}>
        {children}
      </h3>
    ),
    a: ({ href, children, ...rest }) => {
      const isExternal = Boolean(
        href &&
        (href.startsWith('https://') ||
          href.startsWith('http://') ||
          href.startsWith('mailto:')),
      );
      if (isExternal) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.externalLink}
            {...rest}
          >
            {children}
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        );
      }
      return (
        <a href={href} {...rest}>
          {children}
        </a>
      );
    },
    pre: ({ children, ...rest }) => (
      <pre className={styles.pre} tabIndex={0} {...rest}>
        {children}
      </pre>
    ),
    table: ({ children, ...rest }) => (
      <div className={styles.tableWrap} tabIndex={0}>
        <table className={styles.table} {...rest}>
          {children}
        </table>
      </div>
    ),
  };

  const rootCls = [
    styles.markdown,
    surface === 'parchment' ? styles.onParchment : styles.onBasalt,
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootCls}>
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </Markdown>
    </div>
  );
}

export default MarkdownRenderer;
