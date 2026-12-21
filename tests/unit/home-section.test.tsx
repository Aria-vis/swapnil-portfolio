import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { HeroContent } from '@/features/home/HeroContent';
import { HomePage } from '@/features/home/HomePage';

describe('Unit 5a: The Realm of Ariavis (Home & Hero parity)', () => {
  it('renders HomePage with owner name, Realm subtitle, CTAs, featured projects, and zero axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /swapnil arya/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /the realm of ariavis/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /explore my work/i }),
    ).toHaveAttribute('href', '/projects');
    expect(
      screen.getByRole('button', { name: /replay intro/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /featured works/i }),
    ).toBeInTheDocument();

    const audit = await axe.run(container);
    expect(audit.violations).toEqual([]);
  });

  it('omits unapproved copy and resume CTA cleanly when pending in production mode', () => {
    const onReplay = vi.fn();
    render(
      <MemoryRouter>
        <HeroContent
          ownerName="Swapnil Arya"
          hero={{
            highlights: [],
            resumeLinked: false,
            isPending: true,
            isFixture: false,
          }}
          hasResume={false}
          onReplayIntro={onReplay}
          variant="world"
        />
      </MemoryRouter>,
    );

    expect(screen.queryByText(/pending intake/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /view resume/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /about me/i })).toHaveAttribute(
      'href',
      '/about',
    );
  });
});
