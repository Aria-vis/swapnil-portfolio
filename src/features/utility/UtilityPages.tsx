import { Link } from 'react-router';
import { Divider, Panel } from '@/ui';

export function CreditsPage() {
  return (
    <Panel surface="basalt">
      <section aria-labelledby="credits-heading">
        <h1 id="credits-heading">Credits &amp; Licences</h1>
        <p
          style={{
            marginTop: 'calc(-1 * var(--space-2))',
            color: 'var(--c-text-muted)',
            fontFamily: 'var(--font-display)',
            letterSpacing: '0.04em',
          }}
        >
          Attribution and Intellectual Property
        </p>
        <Divider />
        <p style={{ maxWidth: 'var(--measure-reading)' }}>
          GAME OF ARIAVIS is an original fantasy setting. It is not affiliated
          with or endorsed by HBO or the authors of A Song of Ice and Fire.
        </p>
        <p
          style={{
            maxWidth: 'var(--measure-reading)',
            color: 'var(--c-text-muted)',
          }}
        >
          Built with React, TypeScript, Vite, Three.js, React Three Fiber,
          react-markdown, MiniSearch, and open-licensed Cinzel, Source Serif 4,
          IM Fell English, and JetBrains Mono typefaces.
        </p>
      </section>
    </Panel>
  );
}

export function NotFoundPage() {
  return (
    <Panel surface="basalt">
      <section aria-labelledby="notfound-heading">
        <h1 id="notfound-heading">You have wandered off the map.</h1>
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
