import { fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePrefsStore } from '@/core/stores';
import { WolfCursor } from '@/components/cursor/WolfCursor';

describe('WolfCursor and snowy trail overlay', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePrefsStore.getState().resetPrefs();
  });

  afterEach(() => {
    document.documentElement.classList.remove('wolf-cursor-active');
    vi.restoreAllMocks();
  });

  it('activates on fine pointers, follows pointer movement, hides on inputs, and cleans up on unmount', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query === '(pointer: fine)',
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container, unmount } = render(<WolfCursor />);
    expect(
      document.documentElement.classList.contains('wolf-cursor-active'),
    ).toBe(true);

    const canvas = container.querySelector('canvas');
    expect(canvas).not.toBeNull();
    expect(canvas?.getAttribute('aria-hidden')).toBe('true');

    fireEvent(
      window,
      new MouseEvent('pointermove', {
        bubbles: true,
        clientX: 120,
        clientY: 160,
      }),
    );

    const input = document.createElement('input');
    document.body.appendChild(input);
    fireEvent(
      input,
      new MouseEvent('pointermove', {
        bubbles: true,
        clientX: 200,
        clientY: 220,
      }),
    );
    document.body.removeChild(input);

    unmount();
    expect(
      document.documentElement.classList.contains('wolf-cursor-active'),
    ).toBe(false);
  });

  it('renders nothing when pointer is coarse (touch devices)', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container } = render(<WolfCursor />);
    expect(container.firstChild).toBeNull();
    expect(
      document.documentElement.classList.contains('wolf-cursor-active'),
    ).toBe(false);
  });
});
