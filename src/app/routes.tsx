import { type RouteObject } from 'react-router';
import { HomePage } from '@/features/home/HomePage';
import { CreditsPage, NotFoundPage } from '@/features/utility/UtilityPages';
import { ClassicLayout } from '@/views/classic/ClassicLayout';
import {
  AboutRoute,
  ContactRoute,
  DesignDetailRoute,
  DesignsRoute,
  ProjectDetailRoute,
  ProjectsIndexRoute,
  WritingDetailRoute,
  WritingRoute,
} from './lazyRoutes';

export const appRoutes: RouteObject[] = [
  {
    element: <ClassicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/projects', element: <ProjectsIndexRoute /> },
      { path: '/projects/:slug', element: <ProjectDetailRoute /> },
      { path: '/writing', element: <WritingRoute /> },
      { path: '/writing/:slug', element: <WritingDetailRoute /> },
      { path: '/designs', element: <DesignsRoute /> },
      { path: '/designs/:slug', element: <DesignDetailRoute /> },
      { path: '/about', element: <AboutRoute /> },
      { path: '/about/:chapter', element: <AboutRoute /> },
      { path: '/contact', element: <ContactRoute /> },
      { path: '/credits', element: <CreditsPage /> },
      ...(import.meta.env.DEV
        ? [
            {
              path: '/style-guide',
              lazy: async () => {
                const mod =
                  await import('@/features/style-guide/StyleGuidePage');
                return { Component: mod.StyleGuidePage };
              },
              HydrateFallback: () => <p>Loading style guide…</p>,
            },
          ]
        : []),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
