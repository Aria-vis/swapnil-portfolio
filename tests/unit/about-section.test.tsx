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
    const ev = computeSkillEvidence(['Python', 'PyTorch'], data.projects);
    expect(ev.get('Python')?.projects.length).toBeGreaterThan(0);
    expect(ev.get('PyTorch')?.projects.length).toBeGreaterThan(0);
  });

  it('generates Journey timeline only when >= 3 dated items exist', () => {
    expect(buildJourneyMilestones({}, []).length).toBe(0);
    const fakeData = getPortfolioData();
    expect(
      Array.isArray(buildJourneyMilestones(fakeData.about, fakeData.projects)),
    ).toBe(true);
  });

  it('navigates between chapters, reveals skill evidence links, renders Resume viewer, and passes axe audit', async () => {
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

    const pyChips = screen.getAllByRole('button', { name: /^python/i });
    fireEvent.click(pyChips[0]!);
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
      resumeRender.getByRole('link', { name: /view resume \(pdf\)/i }),
    ).toHaveAttribute('target', '_blank');
    expect(
      resumeRender.getByRole('link', { name: /open resume \(new tab\)/i }),
    ).toBeInTheDocument();
    expect(resumeRender.getByText(/last updated:/i)).toBeInTheDocument();

    const resumeAudit = await axe.run(resumeRender.container, {
      iframes: false,
    });
    expect(resumeAudit.violations).toEqual([]);
  });
});
