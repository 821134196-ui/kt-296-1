import { create } from 'zustand';
import type { ClippingPlaneState, ExplosionViewState, CameraPreset } from '../types/system';
import { CAMERA_PRESETS } from '../data/systems';
import * as THREE from 'three';

interface ClippingState {
  clippingPlanes: ClippingPlaneState[];
  explosionView: ExplosionViewState;
  activePresetId: string | null;
  cameraPresets: CameraPreset[];
  clippingEnabled: boolean;
  showPlaneControls: boolean;
}

interface ClippingActions {
  addClippingPlane: (normal?: [number, number, number], constant?: number) => string;
  removeClippingPlane: (planeId: string) => void;
  updateClippingPlane: (planeId: string, normal: [number, number, number], constant: number) => void;
  toggleClippingPlane: (planeId: string) => void;
  clearClippingPlanes: () => void;
  setExplosionView: (enabled: boolean, intensity?: number, axis?: 'x' | 'y' | 'z') => void;
  setExplosionIntensity: (intensity: number) => void;
  setExplosionAxis: (axis: 'x' | 'y' | 'z') => void;
  setCameraPreset: (presetId: string) => void;
  resetView: () => void;
  setClippingEnabled: (enabled: boolean) => void;
  setShowPlaneControls: (show: boolean) => void;
  getThreeClippingPlanes: () => THREE.Plane[];
}

const createDefaultPlane = (): ClippingPlaneState => ({
  id: `plane-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  normal: [0, 0, 1],
  constant: 0,
  enabled: true,
  visible: true,
  color: '#00BFA5'
});

export const useClippingStore = create<ClippingState & ClippingActions>((set, get) => ({
  clippingPlanes: [],
  explosionView: {
    enabled: false,
    intensity: 0,
    axis: 'y',
    origin: [0, 50, 0]
  },
  activePresetId: null,
  cameraPresets: CAMERA_PRESETS,
  clippingEnabled: false,
  showPlaneControls: false,

  addClippingPlane: (normal = [0, 0, 1], constant = 0) => {
    const newPlane: ClippingPlaneState = {
      ...createDefaultPlane(),
      normal,
      constant
    };
    set((state) => ({
      clippingPlanes: [...state.clippingPlanes, newPlane],
      clippingEnabled: true
    }));
    return newPlane.id;
  },

  removeClippingPlane: (planeId) =>
    set((state) => ({
      clippingPlanes: state.clippingPlanes.filter((p) => p.id !== planeId)
    })),

  updateClippingPlane: (planeId, normal, constant) =>
    set((state) => ({
      clippingPlanes: state.clippingPlanes.map((p) =>
        p.id === planeId ? { ...p, normal, constant } : p
      )
    })),

  toggleClippingPlane: (planeId) =>
    set((state) => ({
      clippingPlanes: state.clippingPlanes.map((p) =>
        p.id === planeId ? { ...p, enabled: !p.enabled } : p
      )
    })),

  clearClippingPlanes: () =>
    set({
      clippingPlanes: [],
      clippingEnabled: false
    }),

  setExplosionView: (enabled, intensity, axis) =>
    set((state) => ({
      explosionView: {
        ...state.explosionView,
        enabled,
        ...(intensity !== undefined && { intensity }),
        ...(axis && { axis })
      }
    })),

  setExplosionIntensity: (intensity) =>
    set((state) => ({
      explosionView: { ...state.explosionView, intensity }
    })),

  setExplosionAxis: (axis) =>
    set((state) => ({
      explosionView: { ...state.explosionView, axis }
    })),

  setCameraPreset: (presetId) => {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      set({ activePresetId: presetId });
    }
  },

  resetView: () =>
    set({
      activePresetId: 'anterior',
      clippingPlanes: [],
      explosionView: {
        enabled: false,
        intensity: 0,
        axis: 'y',
        origin: [0, 50, 0]
      }
    }),

  setClippingEnabled: (enabled) =>
    set({ clippingEnabled: enabled }),

  setShowPlaneControls: (show) =>
    set({ showPlaneControls: show }),

  getThreeClippingPlanes: () => {
    const { clippingPlanes, clippingEnabled } = get();
    if (!clippingEnabled) return [];
    return clippingPlanes
      .filter((p) => p.enabled)
      .map(
        (p) =>
          new THREE.Plane(
            new THREE.Vector3(...p.normal),
            p.constant
          )
      );
  }
}));
