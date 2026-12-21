import { useState } from 'react';
import { runTokenContrastAudit } from '@/core/contrast';
import { COLORS } from '@/core/tokens';
import {
  Button,
  ButtonLink,
  Chip,
  Dialog,
  Divider,
  Drawer,
  Icon,
  LightboxShell,
  Panel,
  Sigil,
  Tooltip,
  type IconName,
} from '@/ui';
import styles from './StyleGuidePage.module.css';

interface SwatchSpec {
  readonly name: string;
  readonly hex: string;
  readonly token: string;
  readonly role: string;
}

const SWATCHES: readonly SwatchSpec[] = [
  {
    name: 'Obsidian',
    hex: COLORS.obsidian,
    token: '--c-obsidian',
    role: 'Page canvas',
  },
  {
    name: 'Basalt',
    hex: COLORS.basalt,
    token: '--c-basalt',
    role: 'Panel & modal fill',
  },
  {
    name: 'Slate Ash',
    hex: COLORS.slateAsh,
    token: '--c-slate-ash',
    role: 'Raised control',
  },
  { name: 'Iron', hex: COLORS.iron, token: '--c-iron', role: 'Subtle borders' },
  { name: 'Ash', hex: COLORS.ash, token: '--c-ash', role: 'Muted metadata' },
  {
    name: 'Bone',
    hex: COLORS.bone,
    token: '--c-bone',
    role: 'Primary light text',
  },
  {
    name: 'Aged Brass Gold',
    hex: COLORS.gold,
    token: '--c-gold',
    role: 'Brass crest & CTA',
  },
  {
    name: 'Torchlight Amber',
    hex: COLORS.amber,
    token: '--c-amber',
    role: 'Hover & focus ring',
  },
  {
    name: 'Bronze',
    hex: COLORS.bronze,
    token: '--c-bronze',
    role: 'Trim & secondary frame',
  },
  {
    name: 'Aged Parchment',
    hex: COLORS.parchment,
    token: '--c-parchment',
    role: 'Reading paper',
  },
  {
    name: 'Vellum',
    hex: COLORS.vellum,
    token: '--c-vellum',
    role: 'Parchment highlight',
  },
  {
    name: 'Dark Walnut Ink',
    hex: COLORS.ink,
    token: '--c-ink',
    role: 'Ink on parchment/gold',
  },
  {
    name: 'Heraldic Crimson',
    hex: COLORS.crimson,
    token: '--c-crimson',
    role: 'Wax seal & accent',
  },
  {
    name: 'Verdigris',
    hex: COLORS.verdigris,
    token: '--c-verdigris',
    role: 'Status badge fill',
  },
  {
    name: 'Moss',
    hex: COLORS.moss,
    token: '--c-moss',
    role: 'Highland terrain',
  },
  {
    name: 'Ember',
    hex: COLORS.ember,
    token: '--c-ember',
    role: 'Lighthouse glow',
  },
];

const ALL_ICONS: readonly IconName[] = [
  'home',
  'projects',
  'writing',
  'designs',
  'about',
  'contact',
  'github',
  'linkedin',
  'email',
  'resume',
  'external-link',
  'close',
  'settings',
  'help',
  'search',
  'map',
  'compass',
  'keyboard',
  'view-mode',
  'arrow-left',
  'arrow-right',
  'chevron-down',
  'check',
  'alert',
  'copy',
  'download',
  'menu',
  'sun',
  'moon',
];

const LOCATION_ICONS: readonly IconName[] = [
  'home',
  'projects',
  'writing',
  'designs',
  'about',
  'contact',
];

export function StyleGuidePage() {
  const [selectedStacks, setSelectedStacks] = useState<string[]>([
    'TypeScript',
  ]);
  const [demoDialogOpen, setDemoDialogOpen] = useState(false);
  const [demoDrawerOpen, setDemoDrawerOpen] = useState(false);
  const [demoLightboxOpen, setDemoLightboxOpen] = useState(false);

  const contrastAudit = runTokenContrastAudit();
  const passingCount = contrastAudit.filter((entry) => entry.passes).length;

  const toggleStack = (stack: string) => {
    setSelectedStacks((prev) =>
      prev.includes(stack)
        ? prev.filter((item) => item !== stack)
        : [...prev, stack],
    );
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Phase 2 Creative Checkpoint · Dev Only</p>
        <h1 id="style-guide-heading" className={styles.title}>
          Style Guide &amp; Heraldic Design System
        </h1>
        <p className={styles.lead}>
          Verification surface for the House Sigil, Obsidian &amp; Brass
          palette, WCAG 2.2 AA computed contrast ratios, Cinzel &amp; Source
          Serif 4 typography, 24 px custom iconography, and shared UI
          primitives.
        </p>
        <nav aria-label="Style guide sections" className={styles.toc}>
          <a href="#sigil" className={styles.tocLink}>
            Sigil
          </a>
          <a href="#palette" className={styles.tocLink}>
            Palette &amp; Contrast
          </a>
          <a href="#typography" className={styles.tocLink}>
            Typography
          </a>
          <a href="#icons" className={styles.tocLink}>
            Icons
          </a>
          <a href="#controls" className={styles.tocLink}>
            Controls &amp; Overlays
          </a>
        </nav>
      </header>

      <section
        id="sigil"
        aria-labelledby="sigil-heading"
        className={styles.section}
      >
        <h2 id="sigil-heading" className={styles.sectionHeading}>
          1. Sigil of Ariavis
        </h2>
        <p className={styles.sectionSub}>
          Procedural vector crest constructed from compass star, mountain gate
          A, winged crest, astrolabe dial, and motto scroll. Verify sharpness at
          full scale, monochrome silhouettes, and 32 px favicon size.
        </p>
        <Panel surface="basalt">
          <div className={styles.sigilGrid}>
            <div className={styles.specimenBox}>
              <Sigil
                variant="full"
                showRibbon
                size={190}
                title="Full Sigil with ribbon"
              />
              <p className={styles.caption}>Full Heraldic (with ribbon)</p>
            </div>
            <div className={styles.specimenBox}>
              <Sigil
                variant="full"
                showRibbon={false}
                size={164}
                title="Full Sigil medallion"
              />
              <p className={styles.caption}>Full Medallion (no ribbon)</p>
            </div>
            <div
              className={styles.specimenBox}
              style={{ color: 'var(--c-bone)' }}
            >
              <Sigil
                variant="mono"
                showRibbon={false}
                size={136}
                title="Monochrome Sigil on Obsidian"
              />
              <p className={styles.caption}>Monochrome (Bone on Obsidian)</p>
            </div>
            <div className={styles.specimenBoxLight}>
              <Sigil
                variant="mono"
                showRibbon={false}
                size={136}
                title="Monochrome Sigil on Parchment"
              />
              <p className={styles.captionOnLight}>
                Monochrome (Ink on Parchment)
              </p>
            </div>
          </div>

          <Divider />

          <div className={styles.smallRow}>
            <div
              style={{
                display: 'grid',
                justifyItems: 'center',
                gap: 'var(--space-2)',
              }}
            >
              <Sigil variant="favicon" size={64} title="Favicon scaled 64px" />
              <span className={styles.caption}>Favicon geometry (64 px)</span>
            </div>
            <div
              style={{
                display: 'grid',
                justifyItems: 'center',
                gap: 'var(--space-2)',
              }}
            >
              <Sigil variant="favicon" size={32} title="Favicon 32px" />
              <span className={styles.caption}>Favicon native (32 px)</span>
            </div>
            <div
              style={{
                display: 'grid',
                justifyItems: 'center',
                gap: 'var(--space-2)',
              }}
            >
              <Sigil variant="favicon" size={16} title="Favicon 16px" />
              <span className={styles.caption}>Tab icon (16 px)</span>
            </div>
            <div
              style={{
                display: 'grid',
                justifyItems: 'center',
                gap: 'var(--space-2)',
              }}
            >
              <Sigil
                variant="full"
                showRibbon={false}
                size={32}
                title="Full Sigil 32px check"
              />
              <span className={styles.caption}>Full medallion at 32 px</span>
            </div>
          </div>
        </Panel>
      </section>

      <section
        id="palette"
        aria-labelledby="palette-heading"
        className={styles.section}
      >
        <h2 id="palette-heading" className={styles.sectionHeading}>
          2. Colour Palette &amp; Computed WCAG Contrast
        </h2>
        <p className={styles.sectionSub}>
          Token contrast audit result: {passingCount} of {contrastAudit.length}{' '}
          semantic foreground/background pairs meet WCAG 2.2 AA (&ge; 4.5 : 1).
        </p>

        <div className={styles.swatchGrid}>
          {SWATCHES.map((swatch) => (
            <div key={swatch.token} className={styles.swatchCard}>
              <div
                className={styles.swatchColor}
                style={{ backgroundColor: swatch.hex }}
                aria-hidden="true"
              />
              <div className={styles.swatchMeta}>
                <span className={styles.swatchName}>{swatch.name}</span>
                <span className={styles.swatchHex}>
                  {swatch.hex.toUpperCase()} · {swatch.token}
                </span>
                <span className={styles.swatchRole}>{swatch.role}</span>
              </div>
            </div>
          ))}
        </div>

        <Panel surface="basalt">
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Token Pair</th>
                  <th scope="col">Foreground</th>
                  <th scope="col">Background</th>
                  <th scope="col">Ratio</th>
                  <th scope="col">WCAG AA</th>
                  <th scope="col">Semantic Role</th>
                </tr>
              </thead>
              <tbody>
                {contrastAudit.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.pair}</td>
                    <td className={styles.mono}>{entry.foreground}</td>
                    <td className={styles.mono}>{entry.background}</td>
                    <td className={styles.mono}>
                      {entry.ratio.toFixed(2)} : 1
                    </td>
                    <td>
                      <span
                        className={
                          entry.passes ? styles.badgePass : styles.badgeFail
                        }
                      >
                        {entry.passes ? 'PASS AA' : 'FAIL'}
                      </span>
                    </td>
                    <td>{entry.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </section>

      <section
        id="typography"
        aria-labelledby="typography-heading"
        className={styles.section}
      >
        <h2 id="typography-heading" className={styles.sectionHeading}>
          3. Typography Scale &amp; Reading Surfaces
        </h2>
        <Panel surface="basalt">
          <div className={styles.typeList}>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>
                Display XL · Cinzel · clamp(3rem, 6vw, 5.5rem)
              </span>
              <p className={styles.displayXlSample}>Ariavis</p>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>
                H1 · Cinzel · clamp(2rem, 3.5vw, 3rem)
              </span>
              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-h1)',
                  letterSpacing: '0.04em',
                }}
              >
                The Map of Ariaros
              </p>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>H2 · Cinzel · 1.75rem</span>
              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-h2)',
                  color: 'var(--c-gold)',
                }}
              >
                Engineering Chronicles &amp; Dossiers
              </p>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>H3 · Cinzel · 1.25rem</span>
              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-h3)',
                }}
              >
                Architecture Decisions &amp; Systems Design
              </p>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>
                Body · Source Serif 4 · 1.0625rem / 1.65
              </span>
              <p style={{ margin: 0, maxWidth: 'var(--measure-reading)' }}>
                Recruiters and engineers can navigate every portfolio section in
                plain language through the top Wayfinder, or cross cleanly
                between the 3D World View and Classic View without losing
                location context.
              </p>
            </div>
            <div className={styles.typeRow}>
              <span className={styles.typeMeta}>
                Monospace · JetBrains Mono · 0.9375rem
              </span>
              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-mono)',
                  color: 'var(--c-amber)',
                }}
              >
                const contrastRatio = 15.91; // Bone on Obsidian (WCAG 2.2 AA)
              </p>
            </div>
          </div>
        </Panel>

        <Panel surface="parchment">
          <div className={styles.stack}>
            <h3 className={styles.parchmentHeading}>
              Aged Parchment Reading Specimen
            </h3>
            <p className={styles.parchmentAccent}>
              Epigraph in IM Fell English — &ldquo;Truth in craft, clarity in
              scale.&rdquo;
            </p>
            <p className={styles.parchmentLead}>
              Long-form writing and engineering post-mortems switch from
              Obsidian to Aged Parchment with Dark Walnut Ink at 1.1875 rem (19
              px) and a 68 ch reading measure, maximizing comfort without
              sacrificing heraldic warmth.
            </p>
            <Divider onParchment />
            <div className={styles.row}>
              <Chip onParchment active>
                Reading Surface
              </Chip>
              <Chip onParchment>68ch Measure</Chip>
              <Button onParchment variant="secondary" iconLeft="arrow-right">
                Continue Reading
              </Button>
            </div>
          </div>
        </Panel>
      </section>

      <section
        id="icons"
        aria-labelledby="icons-heading"
        className={styles.section}
      >
        <h2 id="icons-heading" className={styles.sectionHeading}>
          4. Custom Iconography ({ALL_ICONS.length} Glyphs)
        </h2>
        <p className={styles.sectionSub}>
          24 px viewBox, 1.5 px stroke icons, plus filled heraldic shield states
          for the 6 primary sections.
        </p>
        <Panel surface="basalt">
          <div className={styles.stack}>
            <div className={styles.iconGrid}>
              {ALL_ICONS.map((name) => (
                <div key={name} className={styles.iconTile}>
                  <Icon name={name} size={24} />
                  <span className={styles.iconName}>{name}</span>
                </div>
              ))}
            </div>
            <Divider />
            <div className={styles.row}>
              <span className={styles.caption}>Filled Shield States:</span>
              {LOCATION_ICONS.map((name) => (
                <span key={`${name}-filled`} className={styles.row}>
                  <Icon name={name} size={24} filled />
                  <span className={styles.iconName}>{name}</span>
                </span>
              ))}
            </div>
          </div>
        </Panel>
      </section>

      <section
        id="controls"
        aria-labelledby="controls-heading"
        className={styles.section}
      >
        <h2 id="controls-heading" className={styles.sectionHeading}>
          5. Controls, Chips &amp; Interactive Overlays
        </h2>
        <Panel surface="basalt">
          <div className={styles.stack}>
            <div className={styles.row}>
              <Button variant="primary" iconLeft="compass">
                Explore World
              </Button>
              <Button variant="secondary" iconRight="arrow-right">
                Open Dossier
              </Button>
              <Button variant="tertiary">Secondary Action</Button>
              <Button variant="ghost" iconLeft="help">
                Ghost Action
              </Button>
              <Button
                variant="secondary"
                iconOnly
                iconLeft="settings"
                aria-label="Sample icon button"
              />
              <Button variant="primary" disabled>
                Disabled
              </Button>
              <ButtonLink
                to="/projects"
                variant="tertiary"
                iconRight="arrow-right"
              >
                Route Link
              </ButtonLink>
            </div>

            <Divider />

            <div className={styles.row} role="group" aria-label="Filter chips">
              {[
                'TypeScript',
                'WebGL',
                'Accessibility',
                'Distributed Systems',
              ].map((label) => (
                <Chip
                  key={label}
                  active={selectedStacks.includes(label)}
                  onClick={() => toggleStack(label)}
                >
                  {label}
                </Chip>
              ))}
            </div>

            <Divider />

            <div className={styles.row}>
              <Tooltip label="Map of Ariaros" detail="Technical Projects">
                {(triggerProps) => (
                  <Button variant="secondary" {...triggerProps}>
                    Hover or Focus for Tooltip
                  </Button>
                )}
              </Tooltip>

              <Button
                variant="secondary"
                onClick={() => setDemoDialogOpen(true)}
              >
                Open Sample Dialog
              </Button>
              <Button
                variant="secondary"
                onClick={() => setDemoDrawerOpen(true)}
              >
                Open Sample Drawer
              </Button>
              <Button
                variant="secondary"
                onClick={() => setDemoLightboxOpen(true)}
              >
                Open Lightbox Shell
              </Button>
            </div>
          </div>
        </Panel>
      </section>

      <Dialog
        isOpen={demoDialogOpen}
        onClose={() => setDemoDialogOpen(false)}
        title="Sample Crest Dialog"
        subtitle="Keyboard focus trap and Escape dismissal verified."
      >
        <p style={{ margin: 0 }}>
          Modals preserve trigger focus upon dismissal and honour reduced-motion
          settings.
        </p>
        <div className={styles.row}>
          <Button variant="primary" onClick={() => setDemoDialogOpen(false)}>
            Acknowledge
          </Button>
        </div>
      </Dialog>

      <Drawer
        isOpen={demoDrawerOpen}
        onClose={() => setDemoDrawerOpen(false)}
        title="Sample Project Dossier Drawer"
        subtitle="Used by World View dossiers without unmounting the 3D scene."
      >
        <p style={{ margin: 0 }}>
          Chamfered Basalt panel at clamp(520px, 42vw, 720px) on desktop and
          full width on mobile viewports.
        </p>
        <Divider />
        <Button variant="primary" onClick={() => setDemoDrawerOpen(false)}>
          Close Dossier
        </Button>
      </Drawer>

      <LightboxShell
        isOpen={demoLightboxOpen}
        onClose={() => setDemoLightboxOpen(false)}
        title="Sample Design Banner"
        subtitle="Pan, zoom, and caption sidebar container"
        onPrev={() => undefined}
        onNext={() => undefined}
        sidebar={
          <div className={styles.stack}>
            <h2 style={{ margin: 0, fontSize: 'var(--text-h3)' }}>
              Composition Notes
            </h2>
            <p style={{ margin: 0 }}>
              Full-viewport Obsidian gallery frame with previous/next keyboard
              buttons and accessible sidebar metadata.
            </p>
          </div>
        }
      >
        <div
          style={{
            display: 'grid',
            placeItems: 'center',
            padding: 'var(--space-12)',
          }}
        >
          <Sigil variant="full" size={260} title="Sample gallery artwork" />
        </div>
      </LightboxShell>
    </div>
  );
}
