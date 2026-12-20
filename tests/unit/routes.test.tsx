import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { appRoutes } from '@/app/routes';
import { mapPathnameToWorld } from '@/core/routeToWorld';

describe('route-to-world mapping and route stubs', () => {
  it('maps every Section 7.3 route accurately', () => {
    expect(mapPathnameToWorld('/')).toMatchObject({
      location: 'realm',
      overlay: null,
    });
    expect(mapPathnameToWorld('/projects')).toMatchObject({
      location: 'map',
      overlay: null,
    });
    expect(mapPathnameToWorld('/projects/atlas')).toMatchObject({
      location: 'map',
      overlay: { type: 'dossier', slug: 'atlas' },
    });
    expect(mapPathnameToWorld('/writing/notes')).toMatchObject({
      location: 'writing',
      overlay: { type: 'reading', slug: 'notes' },
    });
    expect(mapPathnameToWorld('/designs/crest')).toMatchObject({
      location: 'designs',
      overlay: { type: 'lightbox', slug: 'crest' },
    });
    expect(mapPathnameToWorld('/about/skills')).toMatchObject({
      location: 'about',
      overlay: null,
    });
    expect(mapPathnameToWorld('/contact')).toMatchObject({
      location: 'contact',
      overlay: null,
    });
    expect(mapPathnameToWorld('/credits')).toMatchObject({
      location: null,
      overlay: { type: 'credits' },
    });
    expect(mapPathnameToWorld('/unknown-path')).toMatchObject({
      location: null,
      overlay: null,
      plainLabel: 'Not Found',
    });
  });

  it('renders plain-language Wayfinder and IP footer on Classic routes', () => {
    const router = createMemoryRouter(appRoutes, { initialEntries: ['/'] });
    render(<RouterProvider router={router} />);

    expect(
      screen.getByRole('navigation', { name: /wayfinder/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /the realm of ariavis/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/not affiliated with or endorsed by hbo/i),
    ).toBeInTheDocument();
  });

  it('renders themed 404 stub for unknown URLs and invalid about chapters', () => {
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/about/nonexistent-chapter'],
    });
    render(<RouterProvider router={router} />);

    expect(
      screen.getByRole('heading', { name: /wandered off the map/i }),
    ).toBeInTheDocument();
  });
});
