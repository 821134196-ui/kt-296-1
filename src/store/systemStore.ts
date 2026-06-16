import { create } from 'zustand';
import type { AnatomicalSystem } from '../types/system';
import { SYSTEMS } from '../data/systems';

interface SystemState {
  systems: AnatomicalSystem[];
  focusedSystemId: string | null;
  soloMode: boolean;
}

interface SystemActions {
  setSystemVisibility: (systemId: string, visible: boolean) => void;
  setSystemOpacity: (systemId: string, opacity: number) => void;
  toggleSystem: (systemId: string) => void;
  focusSystem: (systemId: string) => void;
  unfocusSystem: () => void;
  enableSoloMode: (systemId: string) => void;
  disableSoloMode: () => void;
  showAllSystems: () => void;
  hideAllSystems: () => void;
  resetSystems: () => void;
  setSystemLoadingState: (systemId: string, state: AnatomicalSystem['loadingState'], progress?: number) => void;
  isSystemVisible: (systemId: string) => boolean;
  getSystemOpacity: (systemId: string) => number;
}

export const useSystemStore = create<SystemState & SystemActions>((set, get) => ({
  systems: JSON.parse(JSON.stringify(SYSTEMS)),
  focusedSystemId: null,
  soloMode: false,

  setSystemVisibility: (systemId, visible) =>
    set((state) => ({
      systems: state.systems.map((s) =>
        s.id === systemId ? { ...s, visible } : s
      )
    })),

  setSystemOpacity: (systemId, opacity) =>
    set((state) => ({
      systems: state.systems.map((s) =>
        s.id === systemId ? { ...s, opacity } : s
      )
    })),

  toggleSystem: (systemId) =>
    set((state) => ({
      systems: state.systems.map((s) =>
        s.id === systemId ? { ...s, visible: !s.visible } : s
      )
    })),

  focusSystem: (systemId) =>
    set((state) => ({
      focusedSystemId: systemId,
      systems: state.systems.map((s) =>
        s.id === systemId
          ? { ...s, focused: true }
          : { ...s, focused: false }
      )
    })),

  unfocusSystem: () =>
    set((state) => ({
      focusedSystemId: null,
      systems: state.systems.map((s) => ({ ...s, focused: false }))
    })),

  enableSoloMode: (systemId) =>
    set((state) => ({
      soloMode: true,
      systems: state.systems.map((s) =>
        s.id === systemId
          ? { ...s, visible: true, focused: true }
          : { ...s, visible: false, focused: false }
      )
    })),

  disableSoloMode: () =>
    set({
      soloMode: false,
      focusedSystemId: null,
      systems: get().systems.map((s) => ({ ...s, focused: false }))
    }),

  showAllSystems: () =>
    set((state) => ({
      systems: state.systems.map((s) => ({ ...s, visible: true }))
    })),

  hideAllSystems: () =>
    set((state) => ({
      systems: state.systems.map((s) => ({ ...s, visible: false }))
    })),

  resetSystems: () =>
    set({
      systems: JSON.parse(JSON.stringify(SYSTEMS)),
      focusedSystemId: null,
      soloMode: false
    }),

  setSystemLoadingState: (systemId, state, progress = 0) =>
    set((prev) => ({
      systems: prev.systems.map((s) =>
        s.id === systemId
          ? { ...s, loadingState: state, loadingProgress: progress }
          : s
      )
    })),

  isSystemVisible: (systemId) => {
    const system = get().systems.find((s) => s.id === systemId);
    return system?.visible ?? false;
  },

  getSystemOpacity: (systemId) => {
    const system = get().systems.find((s) => s.id === systemId);
    return system?.opacity ?? 1;
  }
}));
