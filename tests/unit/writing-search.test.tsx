import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { getPortfolioData } from '@/content/portfolioData';
import { CouncilSearchDialog } from '@/features/search/CouncilSearchDialog';
import { ReadingView } from '@/features/writing/ReadingView';
import { WritingDetailPage } from '@/features/writing/WritingDetailPage';
import { WritingPage } from '@/features/writing/WritingPage';
import { usePrefsStore } from '@/core/stores';

describe('Unit 5c: Scripts & Scrolls, MiniSearch & Reading View', () => {
  it('searches across portfolio entities via CouncilSearchDialog and selects a match', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <CouncilSearchDialog isOpen onClose={onClose} />
      </MemoryRouter>,
    );

    const input = screen.getByRole('searchbox', {
      name: /search portfolio content/i,
    });
    fireEvent.change(input, { target: { value: 'Alchemy' } });

    const option = screen.getByRole('option', { name: /the alchemy of her/i });
    expect(option).toBeInTheDocument();
    fireEvent.click(option);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('filters WritingPage by category and search query with zero axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <WritingPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /scripts & scrolls/i }),
    ).toBeInTheDocument();

    const tributeChip = screen.getByRole('button', {
      name: 'Literary Tribute',
    });
    fireEvent.click(tributeChip);
    expect(
      screen.getByText(/shakespeare's birthday tribute/i),
    ).toBeInTheDocument();

    const audit = await axe.run(container);
    expect(audit.violations).toEqual([]);
  });

  it('renders WritingDetailPage with real poem, theme toggle, and zero axe violations', async () => {
    usePrefsStore.getState().resetPrefs();
    const article = getPortfolioData().writing[0];
    expect(article).toBeDefined();
    if (!article) return;

    const { container } = render(
      <MemoryRouter initialEntries={[`/writing/${article.slug}`]}>
        <Routes>
          <Route path="/writing/:slug" element={<WritingDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const basaltBtn = screen.getByRole('button', { name: 'Basalt' });
    fireEvent.click(basaltBtn);
    expect(usePrefsStore.getState().readingTheme).toBe('basalt');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: article.title },
        { timeout: 8000 },
      ),
    ).toBeInTheDocument();

    const audit = await axe.run(container);
    expect(audit.violations).toEqual([]);
  }, 15000);

  it('renders TOC in ReadingView when article has >= 3 headings', () => {
    const article = getPortfolioData().writing[0];
    if (!article) return;
    render(
      <MemoryRouter>
        <ReadingView
          article={{
            ...article,
            body: 'Intro.\n\n## Alpha\n\nOne.\n\n## Beta\n\nTwo.\n\n## Gamma\n\nThree.',
          }}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('complementary', { name: /table of contents/i }),
    ).toBeInTheDocument();
  });

  it('omits TOC cleanly when article has fewer than 3 headings', () => {
    const article = getPortfolioData().writing[0];
    if (!article) return;
    render(
      <MemoryRouter>
        <ReadingView
          article={{
            ...article,
            body: 'Short scroll body.\n\n## Single Heading\n\nContent here.',
          }}
        />
      </MemoryRouter>,
    );

    expect(
      screen.queryByRole('complementary', { name: /table of contents/i }),
    ).not.toBeInTheDocument();
  });
});
