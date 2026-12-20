import { create } from 'zustand';
import { STORAGE_KEYS } from '@/core/config';
import { readStorage, removeStorage, writeStorage } from '@/core/storage';

export type TransitionStyle = 'full' | 'brisk' | 'off';
export type ReadingTextSize = 'sm' | 'md' | 'lg';
export type ReadingTheme = 'parchment' | 'basalt';

export interface UserPrefs {
  transitions: TransitionStyle;
  reduceMotion: boolean | null;
  textSize: ReadingTextSize;
  readingTheme: ReadingTheme;
  compassCollapsed: boolean;
}

interface PrefsState extends UserPrefs {
  setTransitions: (transitions: TransitionStyle) => void;
  setReduceMotion: (reduceMotion: boolean | null) => void;
  setTextSize: (textSize: ReadingTextSize) => void;
  setReadingTheme: (readingTheme: ReadingTheme) => void;
  setCompassCollapsed: (collapsed: boolean) => void;
  resetPrefs: () => void;
}

const DEFAULT_PREFS: UserPrefs = {
  transitions: 'full',
  reduceMotion: null,
  textSize: 'md',
  readingTheme: 'parchment',
  compassCollapsed: false,
};

function loadPrefs(): UserPrefs {
  const raw = readStorage(STORAGE_KEYS.prefs);
  if (!raw) {
    return DEFAULT_PREFS;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<UserPrefs>;
    return {
      transitions:
        parsed.transitions === 'full' ||
        parsed.transitions === 'brisk' ||
        parsed.transitions === 'off'
          ? parsed.transitions
          : DEFAULT_PREFS.transitions,
      reduceMotion:
        typeof parsed.reduceMotion === 'boolean' ? parsed.reduceMotion : null,
      textSize:
        parsed.textSize === 'sm' ||
        parsed.textSize === 'md' ||
        parsed.textSize === 'lg'
          ? parsed.textSize
          : DEFAULT_PREFS.textSize,
      readingTheme:
        parsed.readingTheme === 'parchment' || parsed.readingTheme === 'basalt'
          ? parsed.readingTheme
          : DEFAULT_PREFS.readingTheme,
      compassCollapsed:
        typeof parsed.compassCollapsed === 'boolean'
          ? parsed.compassCollapsed
          : DEFAULT_PREFS.compassCollapsed,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePrefs(prefs: UserPrefs): void {
  writeStorage(STORAGE_KEYS.prefs, JSON.stringify(prefs));
}

function extractPrefs(state: PrefsState): UserPrefs {
  return {
    transitions: state.transitions,
    reduceMotion: state.reduceMotion,
    textSize: state.textSize,
    readingTheme: state.readingTheme,
    compassCollapsed: state.compassCollapsed,
  };
}

export const usePrefsStore = create<PrefsState>((set, get) => ({
  ...loadPrefs(),
  setTransitions: (transitions) => {
    const next = { ...extractPrefs(get()), transitions };
    savePrefs(next);
    set({ transitions });
  },
  setReduceMotion: (reduceMotion) => {
    const next = { ...extractPrefs(get()), reduceMotion };
    savePrefs(next);
    set({ reduceMotion });
  },
  setTextSize: (textSize) => {
    const next = { ...extractPrefs(get()), textSize };
    savePrefs(next);
    set({ textSize });
  },
  setReadingTheme: (readingTheme) => {
    const next = { ...extractPrefs(get()), readingTheme };
    savePrefs(next);
    set({ readingTheme });
  },
  setCompassCollapsed: (compassCollapsed) => {
    const next = { ...extractPrefs(get()), compassCollapsed };
    savePrefs(next);
    set({ compassCollapsed });
  },
  resetPrefs: () => {
    removeStorage(STORAGE_KEYS.prefs);
    set(DEFAULT_PREFS);
  },
}));
