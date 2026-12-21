import { useNavigate, useParams } from 'react-router';
import { getPortfolioData } from '@/content/portfolioData';
import { ButtonLink, Panel } from '@/ui';
import { DesignLightboxModal } from './DesignLightboxModal';
import { DesignsPage } from './DesignsPage';

export function DesignDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const data = getPortfolioData();

  const index = data.designs.findIndex((d) => d.slug === slug);
  const design = index >= 0 ? data.designs[index] : undefined;

  if (!design) {
    return (
      <Panel surface="basalt">
        <h1>Banner Not Found</h1>
        <p style={{ color: 'var(--c-text-muted)' }}>
          This artwork is not present in the Banners gallery.
        </p>
        <ButtonLink to="/designs" variant="primary" iconLeft="arrow-left">
          Return to Banners
        </ButtonLink>
      </Panel>
    );
  }

  const prev =
    data.designs.length > 1
      ? data.designs[(index - 1 + data.designs.length) % data.designs.length]
      : undefined;
  const next =
    data.designs.length > 1
      ? data.designs[(index + 1) % data.designs.length]
      : undefined;

  return (
    <>
      <DesignsPage onSelectDesign={(s) => void navigate(`/designs/${s}`)} />
      <DesignLightboxModal
        isOpen
        design={design}
        onClose={() => void navigate('/designs')}
        onPrev={prev ? () => void navigate(`/designs/${prev.slug}`) : undefined}
        onNext={next ? () => void navigate(`/designs/${next.slug}`) : undefined}
      />
    </>
  );
}

export default DesignDetailPage;
