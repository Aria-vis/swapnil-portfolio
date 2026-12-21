import { lazy, Suspense, type ReactNode } from 'react';
import { useParams } from 'react-router';
import { isAboutChapter } from '@/core/routeToWorld';
import { NotFoundPage } from '@/features/utility/UtilityPages';
import { Panel } from '@/ui';

const LazyProjectsIndex = lazy(
  () => import('@/features/projects/ProjectsIndexPage'),
);
const LazyProjectDetail = lazy(
  () => import('@/features/projects/ProjectDetailPage'),
);
const LazyWriting = lazy(() => import('@/features/writing/WritingPage'));
const LazyWritingDetail = lazy(
  () => import('@/features/writing/WritingDetailPage'),
);
const LazyDesigns = lazy(() => import('@/features/designs/DesignsPage'));
const LazyDesignDetail = lazy(
  () => import('@/features/designs/DesignDetailPage'),
);
const LazyAbout = lazy(() => import('@/features/about/AboutPage'));
const LazyContact = lazy(() => import('@/features/contact/ContactPage'));

function LazySectionFallback({ children }: { readonly children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Panel surface="basalt">
          <p style={{ margin: 0, color: 'var(--c-text-muted)' }}>
            Loading section…
          </p>
        </Panel>
      }
    >
      {children}
    </Suspense>
  );
}

export function ProjectsIndexRoute() {
  return (
    <LazySectionFallback>
      <LazyProjectsIndex />
    </LazySectionFallback>
  );
}

export function ProjectDetailRoute() {
  return (
    <LazySectionFallback>
      <LazyProjectDetail />
    </LazySectionFallback>
  );
}

export function WritingRoute() {
  return (
    <LazySectionFallback>
      <LazyWriting />
    </LazySectionFallback>
  );
}

export function WritingDetailRoute() {
  return (
    <LazySectionFallback>
      <LazyWritingDetail />
    </LazySectionFallback>
  );
}

export function DesignsRoute() {
  return (
    <LazySectionFallback>
      <LazyDesigns />
    </LazySectionFallback>
  );
}

export function DesignDetailRoute() {
  return (
    <LazySectionFallback>
      <LazyDesignDetail />
    </LazySectionFallback>
  );
}

export function AboutRoute() {
  const { chapter } = useParams();
  if (chapter && !isAboutChapter(chapter)) {
    return <NotFoundPage />;
  }

  return (
    <LazySectionFallback>
      <LazyAbout />
    </LazySectionFallback>
  );
}

export function ContactRoute() {
  return (
    <LazySectionFallback>
      <LazyContact />
    </LazySectionFallback>
  );
}
