import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usePrefsStore, useWorldStore } from '@/core/stores';
import { MapHud } from '@/world/overlays/MapHud';
import { getDevFixtureWorldProjects } from '@/content/devWorldFixtures';

const REGIONS = [
  { id: 'aurelian-highlands', name: 'Aurelian Highlands', theme: 'AI & ML' },
  { id: 'ironwood', name: 'Ironwood', theme: 'Backend & Systems' },
];

describe('MapHud World View controls (Section 10.5)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePrefsStore.getState().resetPrefs();
    useWorldStore.getState().reset();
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
