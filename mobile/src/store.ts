import { create } from 'zustand';
import type { ShapeInput, TravelMode, Zone } from './types';

// Small app-wide store for form state. Keeps Home, ZonePicker, and Preview
// in sync without prop-drilling zones back through navigation params.
interface RunartState {
  shape: ShapeInput;
  zone: Zone | null;
  targetKm: number;
  letterHeightKm: number;
  mode: TravelMode;
  setShape: (s: ShapeInput) => void;
  setZone: (z: Zone) => void;
  setTargetKm: (km: number) => void;
  setLetterHeightKm: (km: number) => void;
  setMode: (m: TravelMode) => void;
}

export const useRunartStore = create<RunartState>((set) => ({
  shape: { type: 'preset', name: 'heart' },
  zone: null,
  targetKm: 8,
  letterHeightKm: 0.8,
  mode: 'running',
  setShape: (shape) => set({ shape }),
  setZone: (zone) => set({ zone }),
  setTargetKm: (targetKm) => set({ targetKm }),
  setLetterHeightKm: (letterHeightKm) => set({ letterHeightKm }),
  setMode: (mode) => set({ mode }),
}));
