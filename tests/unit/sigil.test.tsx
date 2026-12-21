import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon, type IconName } from '@/ui/Icon';
import { Sigil } from '@/ui/sigil/Sigil';
import {
  buildDialNotchesPath,
  buildMountainGateAPath,
  buildWingBladesPath,
} from '@/ui/sigil/sigilGeometry';

describe('Sigil of Ariavis (Section 5.5)', () => {
  it('ships all four SVG deliverables on disk with zero forbidden IP terms', () => {
    const root = process.cwd();
    const files = [
      'src/ui/sigil/sigil-full.svg',
      'src/ui/sigil/sigil-mono.svg',
      'src/ui/sigil/sigil-3d-layers.svg',
      'public/favicon.svg',
    ];

    for (const rel of files) {
      const full = join(root, rel);
      expect(existsSync(full), `${rel} should exist`).toBe(true);
      const text = readFileSync(full, 'utf8');
      expect(text).not.toMatch(
        /westeros|stark|lannister|targaryen|iron throne|hbo/i,
      );
    }

    const layersSvg = readFileSync(
      join(root, 'src/ui/sigil/sigil-3d-layers.svg'),
      'utf8',
    );
    for (const id of [
      'layer-outer-ring',
      'layer-dial-notches',
      'layer-inner-ring',
      'layer-compass-studs',
      'layer-wing-blades',
      'layer-mountain-gate-a',
      'layer-star',
      'layer-ribbon',
    ]) {
      expect(layersSvg).toContain(`id="${id}"`);
    }
    expect(layersSvg).not.toContain('<text');
  });

  it('constructs 48 dial notches and symmetric wing blades', () => {
    const notches = buildDialNotchesPath();
    expect(notches.split('Z').length - 1).toBe(48);

    const blades = buildWingBladesPath();
    expect(blades.split('Z').length - 1).toBe(10);

    const gate = buildMountainGateAPath();
    expect(gate).toContain('M 500 240');
    expect(gate).toContain('500 560');
  });

  it('renders full, mono, and favicon variants cleanly', () => {
    const { rerender } = render(<Sigil variant="full" />);
    expect(
      screen.getByRole('img', { name: 'Sigil of Ariavis' }),
    ).toBeInTheDocument();

    rerender(<Sigil variant="full" showRibbon showTitle />);
    expect(screen.getByText(/GAME/i)).toBeInTheDocument();
    expect(screen.getByText(/ARIAVIS/i)).toBeInTheDocument();

    rerender(<Sigil variant="mono" />);
    expect(
      screen.getByRole('img', { name: 'Sigil of Ariavis' }),
    ).toBeInTheDocument();

    rerender(<Sigil variant="favicon" />);
    const fav = screen.getByRole('img', { name: 'Sigil of Ariavis' });
    expect(fav).toHaveAttribute('viewBox', '0 0 32 32');
  });
});

describe('Custom 24px Icon set (Section 5.4)', () => {
  it('renders every required location and UI icon', () => {
    const names: IconName[] = [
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
    ];

    for (const name of names) {
      const { unmount } = render(<Icon name={name} label={name} />);
      const svg = screen.getByRole('img', { name });
      expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
      unmount();
    }
  });
});
