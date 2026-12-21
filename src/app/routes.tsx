import { type RouteObject } from 'react-router';
import {
  AboutStub,
  ContactStub,
  CreditsStub,
  DesignDetailStub,
  DesignsStub,
  HomeStub,
  NotFoundStub,
  ProjectDetailStub,
  ProjectsStub,
  WritingDetailStub,
  WritingStub,
} from '@/features/stubs/RouteStubs';
import { ClassicLayout } from '@/views/classic/ClassicLayout';

export const appRoutes: RouteObject[] = [
  {
    element: <ClassicLayout />,
    children: [
      { path: '/', element: <HomeStub /> },
      { path: '/projects', element: <ProjectsStub /> },
      { path: '/projects/:slug', element: <ProjectDetailStub /> },
      { path: '/writing', element: <WritingStub /> },
      { path: '/writing/:slug', element: <WritingDetailStub /> },
      { path: '/designs', element: <DesignsStub /> },
      { path: '/designs/:slug', element: <DesignDetailStub /> },
      { path: '/about', element: <AboutStub /> },
      { path: '/about/:chapter', element: <AboutStub /> },
      { path: '/contact', element: <ContactStub /> },
      { path: '/credits', element: <CreditsStub /> },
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
      { path: '*', element: <NotFoundStub /> },
    ],
  },
];
