export type LoadingState = 'idle' | 'loading' | 'loaded' | 'error';

export interface AnatomicalSystem {
  id: string;
  name: string;
  nameLatin: string;
  icon: string;
  color: string;
  description: string;
  organs: string[];
  visible: boolean;
  opacity: number;
  focused: boolean;
  loadingState: LoadingState;
  loadingProgress: number;
}

export interface CameraPreset {
  id: string;
  name: string;
  shortName: string;
  description: string;
  position: [number, number, number];
  target: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  icon: string;
  thumbnail?: string | null;
}

export interface ClippingPlaneState {
  id: string;
  normal: [number, number, number];
  constant: number;
  enabled: boolean;
  visible: boolean;
  color: string;
}

export interface ExplosionViewState {
  enabled: boolean;
  intensity: number;
  axis: 'x' | 'y' | 'z';
  origin: [number, number, number];
}
