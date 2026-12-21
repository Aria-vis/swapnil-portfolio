import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { appRoutes } from '@/app/routes';
import { usePrefsStore, useQualityStore, useViewStore } from '@/core/stores';

async function expectNoAxeViolations(target: Element) {
  const results = await axe.run(target, {
    rules: {
      // Computed CSS custom properties in JSDOM lack canvas/layout painting;
      // token foreground/background contrast is verified mathematically in contrast.test.ts.
      'color-contrast': { enabled: false },
    },
  });

  const summary = results.violations.map(
    (v) =>
      `${v.id} (${v.impact ?? 'unknown'}): ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
  expect(summary).toEqual([]);
}

describe('axe-core accessibility checks on routes and Style Guide', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePrefsStore.getState().resetPrefs();
    useQualityStore.getState().reset();
    useViewStore.getState().reset();
  });

  it('passes axe accessibility checks on Classic home route', async () => {
    const router = createMemoryRouter(appRoutes, { initialEntries: ['/'] });
    const { container } = render(<RouterProvider router={router} />);

    await screen.findByRole('heading', { name: /the realm of ariavis/i });
    await expectNoAxeViolations(container);
  });

  it('passes axe accessibility checks on Style Guide and interactive overlays', async () => {
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/style-guide'],
    });
    const { container } = render(<RouterProvider router={router} />);

    await screen.findByRole(
      'heading',
      { name: /Style Guide & Heraldic Design System/i },
      { timeout: 5000 },
    );
    await expectNoAxeViolations(container);

    fireEvent.click(
      screen.getByRole('button', { name: /Open Sample Dialog/i }),
    );
    await screen.findByRole('dialog', { name: /Sample Crest Dialog/i });
    await expectNoAxeViolations(container);
    fireEvent.click(screen.getByRole('button', { name: /Acknowledge/i }));

    fireEvent.click(
      screen.getByRole('button', { name: /Open Sample Drawer/i }),
    );
    await screen.findByRole('dialog', {
      name: /Sample Project Dossier Drawer/i,
    });
    await expectNoAxeViolations(container);
    fireEvent.click(screen.getByRole('button', { name: /Close Dossier/i }));

    fireEvent.click(
      screen.getByRole('button', { name: /Open Lightbox Shell/i }),
    );
    await screen.findByRole('dialog', { name: /Sample Design Banner/i });
    await expectNoAxeViolations(container);
    fireEvent.click(screen.getByRole('button', { name: /Close lightbox/i }));

    fireEvent.click(screen.getByRole('button', { name: /^Settings$/i }));
    await screen.findByRole('dialog', { name: /^Settings$/i });
    await expectNoAxeViolations(container);
    fireEvent.click(screen.getByRole('button', { name: /^Close Settings$/i }));

    fireEvent.click(
      screen.getByRole('button', { name: /Keyboard shortcuts and help/i }),
    );
    await screen.findByRole('dialog', { name: /Navigation & Shortcuts/i });
    await expectNoAxeViolations(container);
  }, 15000);
});
