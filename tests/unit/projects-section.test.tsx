import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { getPortfolioData } from '@/content/portfolioData';
import { ProjectDetailPage } from '@/features/projects/ProjectDetailPage';
import { ProjectDossierView } from '@/features/projects/ProjectDossierView';
import { ProjectQuickCard } from '@/features/projects/ProjectQuickCard';
import { ProjectsIndexPage } from '@/features/projects/ProjectsIndexPage';

describe('Unit 5b: The Map of Ariaros & Project Dossiers', () => {
  it('filters projects cleanly without fictional region labels and passes axe audit', async () => {
    const { container } = render(
      <MemoryRouter>
        <ProjectsIndexPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /the map of ariaros/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/aurelian highlands/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/gilt plains/i)).not.toBeInTheDocument();

    const compactChip = screen.getByRole('button', { name: 'Compact' });
    fireEvent.click(compactChip);
    expect(compactChip).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/vriksha/i)).toBeInTheDocument();
    expect(screen.queryByText(/rag ablation lab/i)).not.toBeInTheDocument();

    const audit = await axe.run(container);
    expect(audit.violations).toEqual([]);
  });

  it('constrains ProjectQuickCard to <= 5 stack chips and opens full dossier on click', () => {
    const data = getPortfolioData();
    const project = data.projects[0];
    expect(project).toBeDefined();
    if (!project) return;

    const onOpenDossier = vi.fn();
    render(
      <MemoryRouter>
        <ProjectQuickCard
          project={{
            ...project,
            stack: [
              { name: 'Tech1', group: 'Core' },
              { name: 'Tech2', group: 'Core' },
              { name: 'Tech3', group: 'Core' },
              { name: 'Tech4', group: 'Core' },
              { name: 'Tech5', group: 'Core' },
              { name: 'Tech6', group: 'Core' },
            ],
            links: {
              repo: 'https://github.com/Aria-vis/example',
              live: 'https://example.com',
            },
          }}
          regionName="Aurelian Highlands"
          onOpenDossier={onOpenDossier}
          onPrev={vi.fn()}
          onNext={vi.fn()}
          onBackToMap={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Tech5')).toBeInTheDocument();
    expect(screen.queryByText('Tech6')).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /github repository/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /live demo/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /open full dossier/i }));
    expect(onOpenDossier).toHaveBeenCalledTimes(1);
  });

  it('renders full Showcase dossier via ProjectDetailPage route with zero axe violations', async () => {
    const data = getPortfolioData();
    const showcase = data.projects.find((p) => p.depth === 'showcase');
    expect(showcase).toBeDefined();
    if (!showcase) return;

    const { container } = render(
      <MemoryRouter initialEntries={[`/projects/${showcase.slug}`]}>
        <Routes>
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(
      () => {
        expect(
          screen.getByRole('heading', { name: /technical architecture/i }),
        ).toBeInTheDocument();
      },
      { timeout: 8000 },
    );
    expect(
      screen.getByRole('heading', { name: /results & impact/i }),
    ).toBeInTheDocument();

    const audit = await axe.run(container);
    expect(audit.violations).toEqual([]);
  }, 15000);

  it('handles ProjectDossierView clean omission when optional sections and live links are absent', () => {
    const data = getPortfolioData();
    const compact =
      data.projects.find((p) => p.slug === 'backprop') ??
      data.projects.find((p) => p.depth === 'compact');
    expect(compact).toBeDefined();
    if (!compact) return;

    render(
      <MemoryRouter>
        <ProjectDossierView project={compact} />
      </MemoryRouter>,
    );

    expect(
      screen.queryByRole('heading', { name: /results & impact/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /media gallery/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /live demo/i }),
    ).not.toBeInTheDocument();
  });
});
