import * as THREE from 'three';
import type { ClippingPlaneState, CameraPreset } from '../types/system';
import { useClippingStore, useSceneStore } from '../store';
import { CAMERA_PRESETS } from '../data/systems';

type Axis = 'x' | 'y' | 'z';

interface ClippingUpdate {
  clippingPlanes: THREE.Plane[];
  localClippingEnabled: boolean;
}

class ClippingController {
  private planeHelpers: Map<string, THREE.PlaneHelper>;
  private animationFrameId: number | null;
  private animationCallback: ((update: ClippingUpdate) => void) | null;

  constructor() {
    this.planeHelpers = new Map();
    this.animationFrameId = null;
    this.animationCallback = null;
  }

  addPlane(
    normal: [number, number, number] = [0, 0, 1],
    constant: number = 0
  ): string {
    const planeId = useClippingStore.getState().addClippingPlane(normal, constant);
    this.createPlaneHelper(planeId);
    return planeId;
  }

  removePlane(planeId: string): void {
    useClippingStore.getState().removeClippingPlane(planeId);
    this.removePlaneHelper(planeId);
  }

  updatePlane(
    planeId: string,
    normal: [number, number, number],
    constant: number
  ): void {
    useClippingStore.getState().updateClippingPlane(planeId, normal, constant);
    this.updatePlaneHelper(planeId);
  }

  togglePlane(planeId: string): void {
    useClippingStore.getState().toggleClippingPlane(planeId);
    this.updatePlaneHelperVisibility(planeId);
  }

  clearAllPlanes(): void {
    useClippingStore.getState().clearClippingPlanes();
    this.planeHelpers.forEach((helper) => {
      helper.geometry.dispose();
      (helper.material as THREE.Material).dispose();
    });
    this.planeHelpers.clear();
  }

  private createPlaneHelper(planeId: string): void {
    const state = useClippingStore.getState();
    const planeState = state.clippingPlanes.find((p) => p.id === planeId);
    if (!planeState) return;

    const plane = new THREE.Plane(
      new THREE.Vector3(...planeState.normal),
      planeState.constant
    );
    const helper = new THREE.PlaneHelper(plane, 200, new THREE.Color(planeState.color).getHex());
    helper.visible = planeState.enabled && planeState.visible;
    helper.name = `planeHelper_${planeId}`;
    this.planeHelpers.set(planeId, helper);
  }

  private updatePlaneHelper(planeId: string): void {
    const helper = this.planeHelpers.get(planeId);
    const state = useClippingStore.getState();
    const planeState = state.clippingPlanes.find((p) => p.id === planeId);

    if (helper && planeState && helper instanceof THREE.PlaneHelper) {
      helper.plane.normal.set(...planeState.normal);
      helper.plane.constant = planeState.constant;
      helper.updateMatrixWorld();
    }
  }

  private updatePlaneHelperVisibility(planeId: string): void {
    const helper = this.planeHelpers.get(planeId);
    const state = useClippingStore.getState();
    const planeState = state.clippingPlanes.find((p) => p.id === planeId);

    if (helper && planeState) {
      helper.visible = planeState.enabled && planeState.visible;
    }
  }

  private removePlaneHelper(planeId: string): void {
    const helper = this.planeHelpers.get(planeId);
    if (helper) {
      helper.geometry.dispose();
      (helper.material as THREE.Material).dispose();
      this.planeHelpers.delete(planeId);
    }
  }

  getPlaneHelpers(): THREE.Object3D[] {
    return Array.from(this.planeHelpers.values());
  }

  getThreePlanes(): THREE.Plane[] {
    return useClippingStore.getState().getThreeClippingPlanes();
  }

  applyClippingToMaterial(material: THREE.Material): void {
    if (useClippingStore.getState().clippingEnabled) {
      material.clippingPlanes = this.getThreePlanes();
      material.clipShadows = true;
    } else {
      material.clippingPlanes = [];
      material.clipShadows = false;
    }
  }

  setExplosionView(
    enabled: boolean,
    intensity: number = 0,
    axis: Axis = 'y'
  ): void {
    useClippingStore.getState().setExplosionView(enabled, intensity, axis);
  }

  setExplosionIntensity(intensity: number): void {
    useClippingStore.getState().setExplosionIntensity(Math.max(0, Math.min(1, intensity)));
  }

  setExplosionAxis(axis: Axis): void {
    useClippingStore.getState().setExplosionAxis(axis);
  }

  calculateExplosionOffset(
    organPosition: [number, number, number],
    origin: [number, number, number] = [0, 50, 0]
  ): [number, number, number] {
    const state = useClippingStore.getState();
    if (!state.explosionView.enabled) return [0, 0, 0];

    const { intensity, axis } = state.explosionView;
    const maxOffset = 100 * intensity;

    const dx = organPosition[0] - origin[0];
    const dy = organPosition[1] - origin[1];
    const dz = organPosition[2] - origin[2];

    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (distance < 0.001) return [0, 0, 0];

    const normalizedDx = dx / distance;
    const normalizedDy = dy / distance;
    const normalizedDz = dz / distance;

    let offsetFactor = 1;
    switch (axis) {
      case 'x':
        offsetFactor = Math.abs(normalizedDx);
        break;
      case 'y':
        offsetFactor = Math.abs(normalizedDy);
        break;
      case 'z':
        offsetFactor = Math.abs(normalizedDz);
        break;
    }

    const offset = maxOffset * offsetFactor;

    return [
      normalizedDx * offset,
      normalizedDy * offset,
      normalizedDz * offset
    ];
  }

  applyCameraPreset(presetId: string): {
    position: [number, number, number];
    target: [number, number, number];
  } | null {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return null;

    useClippingStore.getState().setCameraPreset(presetId);
    return {
      position: preset.cameraPosition,
      target: preset.cameraTarget
    };
  }

  getPresets(): CameraPreset[] {
    return CAMERA_PRESETS;
  }

  getActivePreset(): CameraPreset | undefined {
    const { activePresetId } = useClippingStore.getState();
    return CAMERA_PRESETS.find((p) => p.id === activePresetId);
  }

  resetView(): void {
    useClippingStore.getState().resetView();
    this.clearAllPlanes();
  }

  setClippingEnabled(enabled: boolean): void {
    useClippingStore.getState().setClippingEnabled(enabled);
    this.planeHelpers.forEach((helper, planeId) => {
      const state = useClippingStore.getState();
      const planeState = state.clippingPlanes.find((p) => p.id === planeId);
      helper.visible = enabled && !!planeState?.enabled && !!planeState?.visible;
    });
  }

  addPresetPlane(preset: 'sagittal' | 'coronal' | 'axial' | 'midSagittal'): string {
    const presets: Record<string, { normal: [number, number, number]; constant: number; color: string }> = {
      sagittal: { normal: [1, 0, 0], constant: 0, color: '#FF6D00' },
      coronal: { normal: [0, 0, 1], constant: 0, color: '#1E88E5' },
      axial: { normal: [0, 1, 0], constant: 0, color: '#00BFA5' },
      midSagittal: { normal: [1, 0, 0], constant: 0, color: '#9C27B0' }
    };

    const config = presets[preset];
    const planeId = this.addPlane(config.normal, config.constant);
    const state = useClippingStore.getState();
    const plane = state.clippingPlanes.find((p) => p.id === planeId);
    if (plane) {
      this.updatePlane(planeId, config.normal, config.constant);
    }
    return planeId;
  }

  animatePlane(
    planeId: string,
    targetConstant: number,
    duration: number = 1000
  ): Promise<void> {
    return new Promise((resolve) => {
      const state = useClippingStore.getState();
      const planeState = state.clippingPlanes.find((p) => p.id === planeId);
      if (!planeState) {
        resolve();
        return;
      }

      const startTime = Date.now();
      const startConstant = planeState.constant;

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentConstant = startConstant + (targetConstant - startConstant) * eased;

        this.updatePlane(planeId, planeState.normal, currentConstant);

        if (progress < 1) {
          this.animationFrameId = requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };

      this.animationFrameId = requestAnimationFrame(animate);
    });
  }

  animateExplosion(
    targetIntensity: number,
    duration: number = 1000
  ): Promise<void> {
    return new Promise((resolve) => {
      const state = useClippingStore.getState();
      const startIntensity = state.explosionView.intensity;
      const startTime = Date.now();

      if (!state.explosionView.enabled) {
        this.setExplosionView(true, startIntensity);
      }

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentIntensity = startIntensity + (targetIntensity - startIntensity) * eased;

        this.setExplosionIntensity(currentIntensity);

        if (progress < 1) {
          this.animationFrameId = requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };

      this.animationFrameId = requestAnimationFrame(animate);
    });
  }

  setAnimationCallback(callback: (update: ClippingUpdate) => void): void {
    this.animationCallback = callback;
  }

  update(): void {
    if (this.animationCallback) {
      this.animationCallback({
        clippingPlanes: this.getThreePlanes(),
        localClippingEnabled: useClippingStore.getState().clippingEnabled
      });
    }
  }

  dispose(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.planeHelpers.forEach((helper) => {
      helper.geometry.dispose();
      (helper.material as THREE.Material).dispose();
    });
    this.planeHelpers.clear();
    this.animationCallback = null;
  }

  getPlaneState(planeId: string): ClippingPlaneState | undefined {
    return useClippingStore.getState().clippingPlanes.find((p) => p.id === planeId);
  }

  getAllPlaneStates(): ClippingPlaneState[] {
    return useClippingStore.getState().clippingPlanes;
  }

  rotatePlane(planeId: string, axis: Axis, angle: number): void {
    const state = useClippingStore.getState();
    const planeState = state.clippingPlanes.find((p) => p.id === planeId);
    if (!planeState) return;

    const normal = new THREE.Vector3(...planeState.normal);
    const rotationAxis = new THREE.Vector3(
      axis === 'x' ? 1 : 0,
      axis === 'y' ? 1 : 0,
      axis === 'z' ? 1 : 0
    );
    normal.applyAxisAngle(rotationAxis, angle);
    normal.normalize();

    this.updatePlane(
      planeId,
      [normal.x, normal.y, normal.z],
      planeState.constant
    );
  }

  translatePlane(planeId: string, delta: number): void {
    const state = useClippingStore.getState();
    const planeState = state.clippingPlanes.find((p) => p.id === planeId);
    if (!planeState) return;

    this.updatePlane(
      planeId,
      planeState.normal,
      planeState.constant + delta
    );
  }

  snapToOrgan(planeId: string, organId: string): void {
    const state = useClippingStore.getState();
    const planeState = state.clippingPlanes.find((p) => p.id === planeId);
    if (!planeState) return;

    useSceneStore.getState();
  }
}

export const clippingController = new ClippingController();
