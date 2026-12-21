import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usePrefsStore, useWorldStore } from '@/core/stores';
import { Compass } from '@/ui';
import { MapHud } from '@/world/overlays/MapHud';
import { getDevFixtureWorldProjects } from '@/content/devWorldFixtures';

const REGIONS = [
  { id: 'aurelian-highlands', name: 'Aurelian Highlands', theme: 'AI & ML' },
  { id: 'ironwood', name: 'Ironwood', theme: 'Backend & Systems' },
];

describe('Compass and MapHud World View controls (Sections 8.9 & 10.5)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePrefsStore.getState().resetPrefs();
    useWorldStore.getState().reset();
  });

  it('toggles Compass collapse state, persists pref, and shows Reset north on Map', async () => {
    const onResetNorth = vi.fn();
    const onReplayIntro = vi.fn();
    useWorldStore.getState().setLocation('map');

    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <Compass
              onResetNorth={onResetNorth}
              onReplayIntro={onReplayIntro}
            />
          ),
        },
        {
          path: '/projects',
          element: (
            <Compass
              onResetNorth={onResetNorth}
              onReplayIntro={onReplayIntro}
            />
          ),
        },
      ],
      { initialEntries: ['/projects'] },
    );

    const { container } = render(<RouterProvider router={router} />);

    expect(
      screen.getByRole('complementary', { name: /Ariaros Compass/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset north/i }));
    expect(onResetNorth).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Replay Intro/i }));
    expect(onReplayIntro).toHaveBeenCalledTimes(1);

    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations).toEqual([]);

    fireEvent.click(screen.getByRole('button', { name: /Collapse Compass/i }));
    expect(usePrefsStore.getState().compassCollapsed).toBe(true);
    expect(screen.queryByRole('button', { name: /Reset north/i })).toBeNull();
  });

  it('filters MapHud projects and swaps Quick Card Drawer cleanly for Full Project Dossier', async () => {
    const projects = getDevFixtureWorldProjects();
    const onSelectProject = vi.fn();

    function Harness() {
      const [region, setRegion] = useState<string | null>(null);
      const [selected, setSelected] = useState(projects[0] ?? null);

      return (
        <MemoryRouter>
          <MapHud
            regions={REGIONS}
            projects={projects}
            activeRegion={region}
            selectedProject={selected}
            focusedSlug={selected?.slug ?? null}
            onSelectRegion={setRegion}
            onSelectProject={(proj) => {
              setSelected(proj);
              onSelectProject(proj);
            }}
            onBackToMap={() => setSelected(null)}
            onResetView={vi.fn()}
          />
        </MemoryRouter>
      );
    }

    const { container } = render(<Harness />);
    expect(
      screen.getByRole('complementary', { name: /Project Index/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Aurelian Highlands/i)).not.toBeInTheDocument();

    // Open full dossier hides the Quick Card Drawer instead of stacking both dialogs
    fireEvent.click(screen.getByRole('button', { name: /Open full dossier/i }));
    expect(
      screen.queryByRole('button', { name: /Open full dossier/i }),
    ).toBeNull();
    expect(
      await screen.findByText(/Full Project Dossier/i, {}, { timeout: 5000 }),
    ).toBeInTheDocument();

    // Closing Full Dossier returns smoothly to the Quick Card Drawer
    fireEvent.click(
      screen.getByRole('button', { name: /Close full dossier/i }),
    );
    expect(
      screen.getByRole('button', { name: /Open full dossier/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    expect(onSelectProject).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Back to Map/i }));
    expect(screen.queryByRole('dialog')).toBeNull();

    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  }, 10000);
});
