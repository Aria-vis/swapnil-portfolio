import { create } from 'zustand';
import { STORAGE_KEYS } from '@/core/config';
import { readStorage, removeStorage, writeStorage } from '@/core/storage';

export type AppViewMode = 'intro' | 'world' | 'classic';
export type ViewPreference = 'world' | 'classic';

export interface DeviceCapabilities {
  readonly webgl2: boolean;
  readonly narrowScreen: boolean;
  readonly reducedMotion: boolean;
  readonly saveData: boolean;
}

interface ViewState {
  mode: AppViewMode;
  savedPreference: ViewPreference | null;
  capabilities: DeviceCapabilities;
  setMode: (mode: AppViewMode) => void;
  setPreference: (preference: ViewPreference | null) => void;
  toggleView: () => void;
  setCapabilities: (capabilities: Partial<DeviceCapabilities>) => void;
  reset: () => void;
}

function readInitialPreference(): ViewPreference | null {
  const stored = readStorage(STORAGE_KEYS.viewMode);
  if (stored === 'world' || stored === 'classic') {
    return stored;
  }
  return null;
}

const DEFAULT_CAPABILITIES: DeviceCapabilities = {
  webgl2: false,
  narrowScreen: false,
  reducedMotion: false,
  saveData: false,
};

export const useViewStore = create<ViewState>((set, get) => ({
  mode: 'classic',
  savedPreference: readInitialPreference(),
  capabilities: DEFAULT_CAPABILITIES,
  setMode: (mode) => set({ mode }),
  setPreference: (preference) => {
    if (preference) {
      writeStorage(STORAGE_KEYS.viewMode, preference);
    } else {
      removeStorage(STORAGE_KEYS.viewMode);
    }
    set({ savedPreference: preference });
  },
  toggleView: () => {
    const { mode, capabilities, setPreference } = get();
    if (mode === 'world') {
      setPreference('classic');
      set({ mode: 'classic' });
      return;
    }
    if (capabilities.webgl2 && !capabilities.narrowScreen) {
      setPreference('world');
      set({ mode: 'world' });
    }
  },
  setCapabilities: (partial) =>
    set((state) => ({
      capabilities: { ...state.capabilities, ...partial },
    })),
  reset: () => {
    removeStorage(STORAGE_KEYS.viewMode);
    set({
      mode: 'classic',
      savedPreference: null,
      capabilities: DEFAULT_CAPABILITIES,
    });
  },
}));
