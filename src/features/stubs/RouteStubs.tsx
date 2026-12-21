import { Link, useParams } from 'react-router';
import { ABOUT_CHAPTERS } from '@/core/config';
import { clearIntroSeenStorage } from '@/core/introGate';
import { isAboutChapter } from '@/core/routeToWorld';
import { useViewStore } from '@/core/stores';
import { RealmPlaceholder } from '@/features/realm-placeholder/RealmPlaceholder';
import { Divider, Panel } from '@/ui';

interface StubSectionProps {
  fantasyTitle: string;
  plainLabel: string;
  description: string;
}

function StubSection({
  fantasyTitle,
  plainLabel,
  description,
}: StubSectionProps) {
  return (
    <Panel surface="basalt">
      <section aria-labelledby="route-heading">
        <h1 id="route-heading">{fantasyTitle}</h1>
        <p
          style={{
            marginTop: 'calc(-1 * var(--space-2))',
            color: 'var(--c-text-muted)',
            fontFamily: 'var(--font-display)',
            letterSpacing: '0.04em',
          }}
        >
          {plainLabel}
        </p>
        <Divider />
        <p style={{ maxWidth: 'var(--measure-reading)' }}>{description}</p>
      </section>
    </Panel>
  );
}

export function HomeStub() {
  const mode = useViewStore((s) => s.mode);
  const setMode = useViewStore((s) => s.setMode);

  if (mode === 'world') {
    return (
      <RealmPlaceholder
        onReplayIntro={() => {
          clearIntroSeenStorage();
          setMode('intro');
        }}
      />
    );
  }

  return (
    <StubSection
      fantasyTitle="The Realm of Ariavis"
      plainLabel="Home — Swapnil Arya"
      description="Phase 1–3 foundation. Portfolio sections and the interactive 3D world will be built incrementally in Phases 4–6."
    />
  );
}

export function ProjectsStub() {
  return (
    <StubSection
      fantasyTitle="The Map of Ariaros"
      plainLabel="Technical Projects"
      description="Project index and landmark map route stub."
    />
  );
}

export function ProjectDetailStub() {
  const { slug } = useParams();
  return (
    <StubSection
      fantasyTitle="The Map of Ariaros"
      plainLabel={`Project Dossier — ${slug ?? ''}`}
      description="Individual project dossier route stub."
    />
  );
}

export function WritingStub() {
  return (
    <StubSection
      fantasyTitle="Scripts & Scrolls"
      plainLabel="Writing"
      description="Catalogue and articles route stub."
    />
  );
}

export function WritingDetailStub() {
  const { slug } = useParams();
  return (
    <StubSection
      fantasyTitle="Scripts & Scrolls"
      plainLabel={`Reading View — ${slug ?? ''}`}
      description="Individual article reading view route stub."
    />
  );
}

export function DesignsStub() {
  return (
    <StubSection
      fantasyTitle="Banners"
      plainLabel="Designs"
      description="Graphic design gallery route stub."
    />
  );
}

export function DesignDetailStub() {
  const { slug } = useParams();
  return (
    <StubSection
      fantasyTitle="Banners"
      plainLabel={`Design Detail — ${slug ?? ''}`}
      description="Design lightbox route stub."
    />
  );
}

export function AboutStub() {
  const { chapter } = useParams();
  if (chapter && !isAboutChapter(chapter)) {
    return <NotFoundStub />;
  }

  return (
    <Panel surface="basalt">
      <section aria-labelledby="route-heading">
        <h1 id="route-heading">The Chronicles of Ariavis</h1>
        <p
          style={{
            marginTop: 'calc(-1 * var(--space-2))',
            color: 'var(--c-text-muted)',
            fontFamily: 'var(--font-display)',
            letterSpacing: '0.04em',
          }}
        >
          About{chapter ? ` — ${chapter}` : ''}
        </p>
        <Divider />
        <p style={{ maxWidth: 'var(--measure-reading)' }}>
          About chapters route stub.
        </p>
        <ul
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-3)',
            listStyle: 'none',
            padding: 0,
          }}
        >
          {ABOUT_CHAPTERS.map((name) => (
            <li key={name}>
              <Link to={`/about/${name}`}>{name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </Panel>
  );
}

export function ContactStub() {
  return (
    <StubSection
      fantasyTitle="Send a Raven"
      plainLabel="Contact"
      description="Contact details and correspondence form route stub."
    />
  );
}

export function CreditsStub() {
  return (
    <StubSection
      fantasyTitle="Credits & Licences"
      plainLabel="Attribution and Intellectual Property"
      description="GAME OF ARIAVIS is an original fantasy setting. It is not affiliated with or endorsed by HBO or the authors of A Song of Ice and Fire."
    />
  );
}

export function NotFoundStub() {
  return (
    <Panel surface="basalt">
      <section aria-labelledby="route-heading">
        <h1 id="route-heading">You have wandered off the map.</h1>
        <Divider />
        <p style={{ maxWidth: 'var(--measure-reading)' }}>
          The requested route does not exist in Ariaros. Choose a destination
          below:
        </p>
        <ul>
          <li>
            <Link to="/">Home — The Realm of Ariavis</Link>
          </li>
          <li>
            <Link to="/projects">Projects — The Map of Ariaros</Link>
          </li>
          <li>
            <Link to="/writing">Writing — Scripts &amp; Scrolls</Link>
          </li>
          <li>
            <Link to="/designs">Designs — Banners</Link>
          </li>
          <li>
            <Link to="/about">About — The Chronicles of Ariavis</Link>
          </li>
          <li>
            <Link to="/contact">Contact — Send a Raven</Link>
          </li>
        </ul>
      </section>
    </Panel>
  );
}
