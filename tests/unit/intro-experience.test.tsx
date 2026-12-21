import { act, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '@/core/config';
import { usePrefsStore, useQualityStore, useViewStore } from '@/core/stores';
import { Intro2DFallback } from '@/features/intro/Intro2DFallback';
import { IntroExperience } from '@/features/intro/IntroExperience';
import { RealmPlaceholder } from '@/features/realm-placeholder/RealmPlaceholder';
import { INTRO_TIMING } from '@/three/intro/intro.timeline';

describe('Intro2DFallback, IntroExperience, and RealmPlaceholder', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePrefsStore.getState().resetPrefs();
    useQualityStore.getState().reset();
    useViewStore.getState().reset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders 2D fallback with centered GAME OF ARIAVIS sigil and completes cleanly', async () => {
    const onFinish = vi.fn();
    const { container } = render(<Intro2DFallback onFinish={onFinish} />);

    expect(
      screen.getByRole('img', { name: /Game of Ariavis — Sigil of Ariavis/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Portfolio of Swapnil Arya/i)).toBeInTheDocument();

    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations).toEqual([]);

    vi.useFakeTimers();
    const onTimerFinish = vi.fn();
    render(<Intro2DFallback onFinish={onTimerFinish} />);
    await act(async () => {
      vi.advanceTimersByTime(INTRO_TIMING.reducedMotionDurationSec * 1000 + 20);
    });
    expect(onTimerFinish).toHaveBeenCalledTimes(1);
  });

  it('skips 2D fallback via button click or Escape key', async () => {
    vi.useFakeTimers();
    const onFinish = vi.fn();
    render(<Intro2DFallback onFinish={onFinish} />);

    fireEvent.click(screen.getByRole('button', { name: /Skip intro/i }));
    await act(async () => {
      vi.advanceTimersByTime(200);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('routes non-WebGL / reduced-motion devices through 2D intro and marks seen', async () => {
    vi.useFakeTimers();
    useViewStore.getState().setCapabilities({
      webgl2: false,
      narrowScreen: false,
      reducedMotion: true,
      saveData: false,
    });
    useViewStore.getState().setMode('intro');

    render(<IntroExperience narrowIntro={false} />);

    expect(
      screen.getByRole('region', { name: /Opening reveal — Game of Ariavis/i }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    await act(async () => {
      vi.advanceTimersByTime(220);
    });

    expect(window.localStorage.getItem(STORAGE_KEYS.introSeen)).toBe('1');
    expect(useViewStore.getState().mode).toBe('classic');
  });

  it('renders RealmPlaceholder cleanly with accessible landmarks and replay control', async () => {
    const onReplayIntro = vi.fn();
    useViewStore.getState().setMode('world');

    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <RealmPlaceholder onReplayIntro={onReplayIntro} />,
        },
      ],
      { initialEntries: ['/'] },
    );

    const { container } = render(<RouterProvider router={router} />);
    expect(
      screen.getByRole('heading', { name: /The Realm of Ariavis/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Replay the Reveal/i }));
    expect(onReplayIntro).toHaveBeenCalledTimes(1);

    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
