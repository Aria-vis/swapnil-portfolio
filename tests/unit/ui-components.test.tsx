import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usePrefsStore, useQualityStore, useViewStore } from '@/core/stores';
import {
  Button,
  ButtonLink,
  Chip,
  Dialog,
  Drawer,
  HelpDialog,
  LightboxShell,
  Panel,
  SettingsDialog,
  Wayfinder,
} from '@/ui';

describe('shared UI primitives and overlays', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePrefsStore.getState().resetPrefs();
    useQualityStore.getState().reset();
    useViewStore.getState().reset();
  });

  it('renders Button and external ButtonLink safely', () => {
    const onClick = vi.fn();
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <div>
              <Button onClick={onClick}>Explore</Button>
              <ButtonLink external href="https://github.com/Aria-vis">
                GitHub
              </ButtonLink>
            </div>
          ),
        },
      ],
      { initialEntries: ['/'] },
    );
    render(<RouterProvider router={router} />);

    fireEvent.click(screen.getByRole('button', { name: 'Explore' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    const ext = screen.getByRole('link', { name: /GitHub/i });
    expect(ext).toHaveAttribute('target', '_blank');
    expect(ext).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('supports Chip interactive toggle and Basalt/Parchment Panel', () => {
    function ChipHarness() {
      const [active, setActive] = useState(false);
      return (
        <Panel surface="parchment">
          <Chip
            active={active}
            onParchment
            onClick={() => setActive((v) => !v)}
          >
            TypeScript
          </Chip>
        </Panel>
      );
    }

    render(<ChipHarness />);
    const chip = screen.getByRole('button', { name: 'TypeScript' });
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
  });

  it('traps focus in Dialog, closes on Escape, and restores trigger focus', () => {
    function DialogHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open Modal
          </button>
          <Dialog
            isOpen={open}
            onClose={() => setOpen(false)}
            title="Test Modal"
          >
            <button type="button">Inner Action</button>
          </Dialog>
        </div>
      );
    }

    render(<DialogHarness />);
    const trigger = screen.getByRole('button', { name: 'Open Modal' });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Test Modal' });
    expect(dialog).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: 'Close Test Modal' });
    const innerBtn = screen.getByRole('button', { name: 'Inner Action' });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(innerBtn);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });

  it('renders Drawer and LightboxShell with Escape closing', () => {
    const onCloseDrawer = vi.fn();
    const onCloseLightbox = vi.fn();

    render(
      <>
        <Drawer isOpen onClose={onCloseDrawer} title="Project Card">
          <p>Summary</p>
        </Drawer>
        <LightboxShell
          isOpen
          onClose={onCloseLightbox}
          title="Banner"
          onPrev={() => {}}
          onNext={() => {}}
        >
          <p>Artwork</p>
        </LightboxShell>
      </>,
    );

    expect(
      screen.getByRole('dialog', { name: 'Project Card' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Banner' })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCloseDrawer).toHaveBeenCalled();
    expect(onCloseLightbox).toHaveBeenCalled();
  });

  it('renders Wayfinder with six plain-label items in order and mobile menu', () => {
    const onSettings = vi.fn();
    const onHelp = vi.fn();

    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <Wayfinder
              githubUrl="https://github.com/Aria-vis"
              onOpenSettings={onSettings}
              onOpenHelp={onHelp}
            />
          ),
        },
      ],
      { initialEntries: ['/'] },
    );
    render(<RouterProvider router={router} />);

    const nav = screen.getByRole('navigation', { name: /Wayfinder/i });
    const links = nav.querySelectorAll('a');
    expect(Array.from(links).map((a) => a.getAttribute('href'))).toEqual([
      '/',
      '/projects',
      '/writing',
      '/designs',
      '/about',
      '/contact',
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(onSettings).toHaveBeenCalledTimes(1);

    fireEvent.click(
      screen.getByRole('button', { name: /Keyboard shortcuts and help/i }),
    );
    expect(onHelp).toHaveBeenCalledTimes(1);
  });

  it('updates and resets preferences inside SettingsDialog and renders HelpDialog', () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <>
              <SettingsDialog isOpen onClose={() => {}} />
              <HelpDialog isOpen onClose={() => {}} />
            </>
          ),
        },
      ],
      { initialEntries: ['/'] },
    );
    render(<RouterProvider router={router} />);

    fireEvent.click(screen.getByRole('button', { name: 'Brisk' }));
    expect(usePrefsStore.getState().transitions).toBe('brisk');

    fireEvent.click(screen.getByRole('button', { name: 'High' }));
    expect(useQualityStore.getState().tier).toBe(3);

    fireEvent.click(screen.getByRole('button', { name: 'Reset Preferences' }));
    expect(usePrefsStore.getState().transitions).toBe('full');
    expect(useQualityStore.getState().override).toBe('auto');

    expect(
      screen.getByRole('dialog', { name: 'Navigation & Shortcuts' }),
    ).toBeInTheDocument();
  });
});
