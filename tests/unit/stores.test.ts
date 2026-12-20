import { beforeEach, describe, expect, it } from 'vitest';
import {
  useOverlayStore,
  usePrefsStore,
  useQualityStore,
  useViewStore,
  useWorldStore,
} from '@/core/stores';

describe('core Zustand stores', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useViewStore.getState().reset();
    useQualityStore.getState().reset();
    useWorldStore.getState().reset();
    useOverlayStore.getState().reset();
    usePrefsStore.getState().resetPrefs();
  });

  it('toggles view mode only when WebGL2 and desktop width are satisfied', () => {
    const view = useViewStore.getState();
    expect(view.mode).toBe('classic');

    view.toggleView();
    expect(useViewStore.getState().mode).toBe('classic');

    view.setCapabilities({ webgl2: true, narrowScreen: false });
    useViewStore.getState().toggleView();
    expect(useViewStore.getState().mode).toBe('world');
    expect(useViewStore.getState().savedPreference).toBe('world');

    useViewStore.getState().toggleView();
    expect(useViewStore.getState().mode).toBe('classic');
    expect(useViewStore.getState().savedPreference).toBe('classic');
  });

  it('closes utility overlay before primary overlay on closeTop', () => {
    const overlay = useOverlayStore.getState();
    overlay.openPrimary({ type: 'dossier', slug: 'sample' });
    overlay.openUtility('search');

    useOverlayStore.getState().closeTop();
    expect(useOverlayStore.getState().utility).toBeNull();
    expect(useOverlayStore.getState().primary).toEqual({
      type: 'dossier',
      slug: 'sample',
    });

    useOverlayStore.getState().closeTop();
    expect(useOverlayStore.getState().primary).toBeNull();
  });

  it('persists reading and transition preferences in localStorage', () => {
    usePrefsStore.getState().setTransitions('brisk');
    usePrefsStore.getState().setReadingTheme('basalt');
    usePrefsStore.getState().setCompassCollapsed(true);

    expect(usePrefsStore.getState().transitions).toBe('brisk');
    expect(usePrefsStore.getState().readingTheme).toBe('basalt');
    expect(usePrefsStore.getState().compassCollapsed).toBe(true);
    expect(window.localStorage.getItem('ariavis.prefs.v1')).toContain('basalt');
  });

  it('respects manual quality overrides over automatic measurements', () => {
    useQualityStore.getState().setOverride(3);
    expect(useQualityStore.getState().tier).toBe(3);

    useQualityStore.getState().recordMeasurement(20);
    expect(useQualityStore.getState().suggestClassic).toBe(false);
    expect(useQualityStore.getState().tier).toBe(3);
  });
});
