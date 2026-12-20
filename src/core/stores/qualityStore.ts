import { create } from 'zustand';
import { type QualityTier } from '@/core/config';

export type QualityOverride = QualityTier | 'auto';

interface QualityState {
  tier: QualityTier;
  override: QualityOverride;
  measuredFps: number | null;
  hasAdjustedOnce: boolean;
  suggestClassic: boolean;
  setTier: (tier: QualityTier) => void;
  setOverride: (override: QualityOverride) => void;
  recordMeasurement: (fps: number) => void;
  dismissClassicSuggestion: () => void;
  reset: () => void;
}

export const useQualityStore = create<QualityState>((set, get) => ({
  tier: 2,
  override: 'auto',
  measuredFps: null,
  hasAdjustedOnce: false,
  suggestClassic: false,
  setTier: (tier) => set({ tier }),
  setOverride: (override) =>
    set((state) => ({
      override,
      tier: override === 'auto' ? state.tier : override,
    })),
  recordMeasurement: (fps) => {
    const { override } = get();
    set({ measuredFps: fps });
    if (override !== 'auto') {
      return;
    }
    if (fps < 30 && get().tier === 1) {
      set({ suggestClassic: true });
    }
  },
  dismissClassicSuggestion: () => set({ suggestClassic: false }),
  reset: () =>
    set({
      tier: 2,
      override: 'auto',
      measuredFps: null,
      hasAdjustedOnce: false,
      suggestClassic: false,
    }),
}));
