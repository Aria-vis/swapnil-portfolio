import { create } from 'zustand';

export type PrimaryOverlay =
  | { type: 'dossier'; slug: string }
  | { type: 'reading'; slug: string }
  | { type: 'lightbox'; slug: string }
  | { type: 'settings' }
  | { type: 'credits' };

export type UtilityOverlay = 'search' | 'help';

interface OverlayState {
  primary: PrimaryOverlay | null;
  utility: UtilityOverlay | null;
  openPrimary: (overlay: PrimaryOverlay) => void;
  closePrimary: () => void;
  openUtility: (overlay: UtilityOverlay) => void;
  closeUtility: () => void;
  closeTop: () => void;
  reset: () => void;
}

export const useOverlayStore = create<OverlayState>((set, get) => ({
  primary: null,
  utility: null,
  openPrimary: (primary) => set({ primary }),
  closePrimary: () => set({ primary: null }),
  openUtility: (utility) => set({ utility }),
  closeUtility: () => set({ utility: null }),
  closeTop: () => {
    const { utility, primary } = get();
    if (utility) {
      set({ utility: null });
      return;
    }
    if (primary) {
      set({ primary: null });
    }
  },
  reset: () => set({ primary: null, utility: null }),
}));
