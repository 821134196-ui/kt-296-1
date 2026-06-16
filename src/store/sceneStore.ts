import { create } from 'zustand';
import type { LODLevel } from '../types/organ';

interface SceneState {
  isLoading: boolean;
  loadingProgress: number;
  fps: number;
  memoryUsage: number;
  targetLOD: LODLevel;
  currentLOD: LODLevel;
  autoLOD: boolean;
  postProcessingEnabled: boolean;
  shadowsEnabled: boolean;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  isPlaying: boolean;
  showScaleBar: boolean;
  showFPS: boolean;
  backgroundStyle: 'dark' | 'light' | 'gradient';
}

interface SceneActions {
  setLoading: (loading: boolean) => void;
  setLoadingProgress: (progress: number) => void;
  setFPS: (fps: number) => void;
  setMemoryUsage: (usage: number) => void;
  setTargetLOD: (lod: LODLevel) => void;
  setCurrentLOD: (lod: LODLevel) => void;
  setAutoLOD: (auto: boolean) => void;
  setPostProcessingEnabled: (enabled: boolean) => void;
  setShadowsEnabled: (enabled: boolean) => void;
  setCameraPosition: (pos: [number, number, number]) => void;
  setCameraTarget: (target: [number, number, number]) => void;
  setIsPlaying: (playing: boolean) => void;
  setShowScaleBar: (show: boolean) => void;
  setShowFPS: (show: boolean) => void;
  setBackgroundStyle: (style: 'dark' | 'light' | 'gradient') => void;
  resetCamera: () => void;
  resetScene: () => void;
}

const DEFAULT_CAMERA_POSITION: [number, number, number] = [0, 50, 350];
const DEFAULT_CAMERA_TARGET: [number, number, number] = [0, 50, 0];

export const useSceneStore = create<SceneState & SceneActions>((set) => ({
  isLoading: false,
  loadingProgress: 0,
  fps: 60,
  memoryUsage: 0,
  targetLOD: 1,
  currentLOD: 1,
  autoLOD: true,
  postProcessingEnabled: true,
  shadowsEnabled: true,
  cameraPosition: DEFAULT_CAMERA_POSITION,
  cameraTarget: DEFAULT_CAMERA_TARGET,
  isPlaying: false,
  showScaleBar: true,
  showFPS: false,
  backgroundStyle: 'gradient',

  setLoading: (loading) => set({ isLoading: loading }),
  setLoadingProgress: (progress) => set({ loadingProgress: progress }),
  setFPS: (fps) => set({ fps }),
  setMemoryUsage: (usage) => set({ memoryUsage: usage }),
  setTargetLOD: (lod) => set({ targetLOD: lod }),
  setCurrentLOD: (lod) => set({ currentLOD: lod }),
  setAutoLOD: (auto) => set({ autoLOD: auto }),
  setPostProcessingEnabled: (enabled) => set({ postProcessingEnabled: enabled }),
  setShadowsEnabled: (enabled) => set({ shadowsEnabled: enabled }),
  setCameraPosition: (pos) => set({ cameraPosition: pos }),
  setCameraTarget: (target) => set({ cameraTarget: target }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setShowScaleBar: (show) => set({ showScaleBar: show }),
  setShowFPS: (show) => set({ showFPS: show }),
  setBackgroundStyle: (style) => set({ backgroundStyle: style }),

  resetCamera: () => set({
    cameraPosition: DEFAULT_CAMERA_POSITION,
    cameraTarget: DEFAULT_CAMERA_TARGET
  }),

  resetScene: () => set({
    isLoading: false,
    loadingProgress: 0,
    memoryUsage: 0,
    cameraPosition: DEFAULT_CAMERA_POSITION,
    cameraTarget: DEFAULT_CAMERA_TARGET,
    isPlaying: false
  })
}));
