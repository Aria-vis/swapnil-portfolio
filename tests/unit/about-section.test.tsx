import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { getPortfolioData } from '@/content/portfolioData';
import {
  buildJourneyMilestones,
  computeSkillEvidence,
} from '@/core/skillsEvidence';
import { AboutPage } from '@/features/about/AboutPage';

describe('Unit 5e: The Chronicles of Ariavis (About, Skills Evidence, Journey & Resume)', () => {
  it('links skill chips to verified project dossiers without proficiency percentages', () => {
    const data = getPortfolioData();
    const ev = computeSkillEvidence(['TypeScript', 'Rust'], data.projects);
    expect(ev.get('TypeScript')?.projects.length).toBeGreaterThan(0);
    expect(ev.get('Rust')?.projects.length).toBeGreaterThan(0);
  });

  it('generates Journey timeline only when >= 3 dated items exist', () => {
    const data = getPortfolioData();
    expect(buildJourneyMilestones({}, []).length).toBe(0);
    expect(
      buildJourneyMilestones(data.about, data.projects).length,
    ).toBeGreaterThanOrEqual(3);
  });

  it('navigates between chapters, reveals skill evidence links, renders Resume download, and passes axe audit', async () => {
    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/about/skills']}>
        <Routes>
          <Route path="/about/:chapter" element={<AboutPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /the chronicles of ariavis/i }),
    ).toBeInTheDocument();

    const tsChips = screen.getAllByRole('button', { name: /^typescript/i });
    fireEvent.click(tsChips[0]!);
    expect(
      screen.getByRole('heading', { name: /documented evidence/i }),
    ).toBeInTheDocument();

    const skillsAudit = await axe.run(container);
    expect(skillsAudit.violations).toEqual([]);
    unmount();

    const resumeRender = render(
      <MemoryRouter initialEntries={['/about/resume']}>
        <Routes>
          <Route path="/about/:chapter" element={<AboutPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(
      resumeRender.getAllByRole('link', { name: /download resume \(pdf\)/i })
        .length,
    ).toBeGreaterThan(0);
    expect(resumeRender.getByText(/last updated:/i)).toBeInTheDocument();

    const resumeAudit = await axe.run(resumeRender.container);
    expect(resumeAudit.violations).toEqual([]);
  });
});
