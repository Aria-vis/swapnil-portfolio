import { type ReactNode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '@/core/config';
import {
  useOverlayStore,
  usePrefsStore,
  useQualityStore,
  useViewStore,
  useWorldStore,
} from '@/core/stores';

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children?: ReactNode }) => (
    <div data-testid="mock-r3f-canvas">{children}</div>
  ),
  useFrame: vi.fn(),
  useThree: () => () => ({
    camera: {
      position: { set: vi.fn(), copy: vi.fn(), x: 0, y: 0, z: 0 },
      lookAt: vi.fn(),
      fov: 42,
      updateProjectionMatrix: vi.fn(),
    },
    gl: { domElement: document.createElement('canvas') },
    size: { width: 1440, height: 900 },
  }),
}));

vi.mock('@/world/scenes/OverworldScene', () => ({
  OverworldScene: () => <div data-testid="mock-overworld" />,
}));

vi.mock('@/world/engine/CameraRig', () => ({
  CameraRig: () => null,
}));

vi.mock('@/world/overlays/CartographersLens', () => ({
  CartographersLensDriver: () => null,
  CartographersLensOverlay: () => null,
}));

import { WorldCanvasHost } from '@/views/world/WorldCanvasHost';
import { ClassicLayout } from '@/views/classic/ClassicLayout';

describe('WorldView section switching & door curtain lifecycle', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePrefsStore.getState().resetPrefs();
    useQualityStore.getState().reset();
    useOverlayStore.getState().reset();
    useViewStore.getState().reset();
    useWorldStore.getState().reset();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('clears the door curtain mask completely when switching Home -> Writing -> Designs -> About -> Contact -> Home', async () => {
    useViewStore.getState().setCapabilities({
      webgl2: true,
      narrowScreen: false,
      reducedMotion: false,
      saveData: false,
    });
    useViewStore.getState().setMode('world');

    const router = createMemoryRouter(
      [
        {
          element: <ClassicLayout />,
          children: [
            { path: '/', element: <WorldCanvasHost /> },
            { path: '/projects', element: <WorldCanvasHost /> },
            { path: '/writing', element: <WorldCanvasHost /> },
            { path: '/designs', element: <WorldCanvasHost /> },
            { path: '/about', element: <WorldCanvasHost /> },
            { path: '/about/:chapter', element: <WorldCanvasHost /> },
            { path: '/contact', element: <WorldCanvasHost /> },
          ],
        },
      ],
      { initialEntries: ['/'] },
    );

    const { container } = render(<RouterProvider router={router} />);

    // Allow initial lazy WorldCanvasHost resolution cleanly
    await act(async () => {
      await Promise.resolve();
    });

    const navigateAndSettle = async (path: string, expectedText: RegExp) => {
      await act(async () => {
        await router.navigate(path);
      });
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
      expect(screen.getAllByText(expectedText).length).toBeGreaterThan(0);
      // Curtain element with opacity > 0 MUST NOT remain in DOM once settled!
      const curtains = container.querySelectorAll('[class*="curtain"]');
      expect(curtains.length).toBe(0);
    };

    await navigateAndSettle('/writing', /Great Reading Hall/i);
    await navigateAndSettle('/designs', /The Banner Hall/i);
    await navigateAndSettle('/about', /Tower of Chronicles/i);
    expect(
      screen.queryByRole('button', { name: /Open Section Panel/i }),
    ).toBeNull();
    expect(
      screen.getByRole('region', { name: /Active chamber details/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Chamber 1 of \d+/i).length).toBeGreaterThan(0);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Advance Rail/i }));
      await Promise.resolve();
    });
    expect(screen.getAllByText(/Chamber 2 of \d+/i).length).toBeGreaterThan(0);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Step Back/i }));
      await Promise.resolve();
    });
    expect(screen.getAllByText(/Chamber 1 of \d+/i).length).toBeGreaterThan(0);

    await navigateAndSettle('/contact', /The Rookery Chamber/i);
    expect(
      screen.queryByRole('button', { name: /Open Section Panel/i }),
    ).toBeNull();
    expect(
      screen.getByRole('region', {
        name: /Contact channels and correspondence/i,
      }),
    ).toBeInTheDocument();

    await navigateAndSettle('/', /Swapnil Arya/i);
    expect(
      screen.getByRole('heading', { name: /swapnil arya/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Replay Intro/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('complementary', { name: /Ariaros Compass/i }),
    ).toBeNull();
  });

  it('replays intro cleanly from Hero button and Settings without getting stuck in world mode', async () => {
    window.localStorage.setItem(STORAGE_KEYS.introSeen, '1');
    useViewStore.getState().setMode('world');

    const router = createMemoryRouter(
      [
        {
          element: <ClassicLayout />,
          children: [
            { path: '/', element: <WorldCanvasHost /> },
            { path: '/projects', element: <WorldCanvasHost /> },
          ],
        },
      ],
      { initialEntries: ['/'] },
    );

    render(<RouterProvider router={router} />);

    const heroReplayBtn = screen.getByRole('button', {
      name: /Replay Intro/i,
    });
    await act(async () => {
      fireEvent.click(heroReplayBtn);
      await Promise.resolve();
    });

    expect(window.localStorage.getItem(STORAGE_KEYS.introSeen)).toBeNull();
    expect(useViewStore.getState().mode).toBe('intro');
    expect(router.state.location.pathname).toBe('/');

    window.localStorage.setItem(STORAGE_KEYS.introSeen, '1');
    useViewStore.getState().setMode('world');
    await act(async () => {
      await router.navigate('/projects');
    });

    fireEvent.click(screen.getByRole('button', { name: /^Settings$/i }));
    const replayBtn = screen.getByRole('button', {
      name: /Replay the Reveal/i,
    });
    await act(async () => {
      fireEvent.click(replayBtn);
      await Promise.resolve();
    });

    expect(window.localStorage.getItem(STORAGE_KEYS.introSeen)).toBeNull();
    expect(useViewStore.getState().mode).toBe('intro');
    expect(router.state.location.pathname).toBe('/');
  });
});
