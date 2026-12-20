import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export type WorldLocation =
  'realm' | 'map' | 'writing' | 'designs' | 'about' | 'contact';

export type CameraMode = 'stationed' | 'orbit' | 'flight' | 'rail';

interface WorldState {
  location: WorldLocation;
  cameraMode: CameraMode;
  transitioning: boolean;
  selectedLandmarkSlug: string | null;
  focusedLandmarkSlug: string | null;
  activeRegionFilter: string | null;
  setLocation: (location: WorldLocation) => void;
  setCameraMode: (cameraMode: CameraMode) => void;
  setTransitioning: (transitioning: boolean) => void;
  setSelectedLandmark: (slug: string | null) => void;
  setFocusedLandmark: (slug: string | null) => void;
  setRegionFilter: (regionId: string | null) => void;
  reset: () => void;
}

export const useWorldStore = create<WorldState>()(
  subscribeWithSelector((set) => ({
    location: 'realm',
    cameraMode: 'stationed',
    transitioning: false,
    selectedLandmarkSlug: null,
    focusedLandmarkSlug: null,
    activeRegionFilter: null,
    setLocation: (location) => set({ location }),
    setCameraMode: (cameraMode) => set({ cameraMode }),
    setTransitioning: (transitioning) => set({ transitioning }),
    setSelectedLandmark: (selectedLandmarkSlug) =>
      set({ selectedLandmarkSlug }),
    setFocusedLandmark: (focusedLandmarkSlug) => set({ focusedLandmarkSlug }),
    setRegionFilter: (activeRegionFilter) => set({ activeRegionFilter }),
    reset: () =>
      set({
        location: 'realm',
        cameraMode: 'stationed',
        transitioning: false,
        selectedLandmarkSlug: null,
        focusedLandmarkSlug: null,
        activeRegionFilter: null,
      }),
  })),
);
