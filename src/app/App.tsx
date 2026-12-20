import { createBrowserRouter, RouterProvider } from 'react-router';
import { ErrorBoundary } from '@/app/ErrorBoundary';
import { appRoutes } from '@/app/routes';

const router = createBrowserRouter(appRoutes);

export function App() {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}
