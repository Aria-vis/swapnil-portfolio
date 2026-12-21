import { useParams } from 'react-router';
import { getPortfolioData } from '@/content/portfolioData';
import { ButtonLink, Panel } from '@/ui';
import { ReadingView } from './ReadingView';

export function WritingDetailPage() {
  const { slug } = useParams();
  const data = getPortfolioData();
  const article = data.writing.find((w) => w.slug === slug);

  if (!article) {
    return (
      <Panel surface="basalt">
        <h1>Scroll Not Found</h1>
        <p style={{ color: 'var(--c-text-muted)' }}>
          This article is not currently in Scripts &amp; Scrolls.
        </p>
        <ButtonLink to="/writing" variant="primary" iconLeft="arrow-left">
          Return to Scripts &amp; Scrolls
        </ButtonLink>
      </Panel>
    );
  }

  return <ReadingView article={article} />;
}

export default WritingDetailPage;
