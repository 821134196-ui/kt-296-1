import * as THREE from 'three';
import { useSceneStore, useSystemStore, useClippingStore } from '../store';
import type { CameraPreset } from '../types/system';

interface ViewState {
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  visibleSystems: string[];
  systemOpacities: Record<string, number>;
  clippingPlanes: Array<{
    normal: [number, number, number];
    constant: number;
    enabled: boolean;
  }>;
  explosionView: {
    enabled: boolean;
    intensity: number;
    axis: 'x' | 'y' | 'z';
  };
  selectedOrganId: string | null;
  timestamp: number;
  version: string;
}

interface ScreenshotOptions {
  width?: number;
  height?: number;
  format?: 'png' | 'jpeg';
  quality?: number;
  includeUI?: boolean;
  watermark?: boolean;
}

class ShareManager {
  private readonly VERSION = '1.0.0';
  private readonly BASE_URL = window.location.origin + window.location.pathname;
  private containerRef: React.RefObject<HTMLDivElement> | null = null;

  setContainerRef(ref: React.RefObject<HTMLDivElement>): void {
    this.containerRef = ref;
  }

  async captureScreenshot(): Promise<string> {
    if (!this.containerRef?.current) {
      throw new Error('Container ref not set');
    }

    const canvas = this.containerRef.current.querySelector('canvas');
    if (!canvas) {
      throw new Error('Canvas not found');
    }

    return canvas.toDataURL('image/png');
  }

  async takeScreenshot(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
    options: ScreenshotOptions = {}
  ): Promise<string> {
    const {
      width = renderer.domElement.width,
      height = renderer.domElement.height,
      format = 'png',
      quality = 0.92,
      includeUI = false,
      watermark = true
    } = options;

    const originalSize = renderer.getSize(new THREE.Vector2());
    const originalClearAlpha = renderer.getClearAlpha();

    renderer.setSize(width, height, false);
    renderer.setClearAlpha(1);

    renderer.render(scene, camera);

    let dataURL: string;

    if (includeUI) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;

      ctx.drawImage(renderer.domElement, 0, 0, width, height);

      if (watermark) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '12px "Noto Sans SC", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('© Anatomy 3D Viewer', width - 10, height - 10);
      }

      dataURL = canvas.toDataURL(`image/${format}`, quality);
    } else {
      dataURL = renderer.domElement.toDataURL(`image/${format}`, quality);
    }

    renderer.setSize(originalSize.x, originalSize.y, false);
    renderer.setClearAlpha(originalClearAlpha);

    return dataURL;
  }

  downloadScreenshot(dataURL: string, filename?: string): void {
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = filename || `anatomy-screenshot-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async copyScreenshotToClipboard(dataURL: string): Promise<boolean> {
    try {
      const response = await fetch(dataURL);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob })
      ]);
      return true;
    } catch (error) {
      console.error('Failed to copy screenshot to clipboard:', error);
      return false;
    }
  }

  captureViewState(): ViewState {
    const sceneStore = useSceneStore.getState();
    const systemStore = useSystemStore.getState();
    const clippingStore = useClippingStore.getState();

    const visibleSystems = systemStore.systems
      .filter((s) => s.visible)
      .map((s) => s.id);

    const systemOpacities: Record<string, number> = {};
    systemStore.systems.forEach((s) => {
      if (s.opacity !== 1) {
        systemOpacities[s.id] = s.opacity;
      }
    });

    return {
      cameraPosition: sceneStore.cameraPosition,
      cameraTarget: sceneStore.cameraTarget,
      visibleSystems,
      systemOpacities,
      clippingPlanes: clippingStore.clippingPlanes.map((p) => ({
        normal: p.normal,
        constant: p.constant,
        enabled: p.enabled
      })),
      explosionView: {
        enabled: clippingStore.explosionView.enabled,
        intensity: clippingStore.explosionView.intensity,
        axis: clippingStore.explosionView.axis
      },
      selectedOrganId: null,
      timestamp: Date.now(),
      version: this.VERSION
    };
  }

  generateShareLink(viewState?: ViewState): string {
    const state = viewState || this.captureViewState();
    const encoded = btoa(JSON.stringify(state));
    return `${this.BASE_URL}?view=${encoded}`;
  }

  parseShareLink(url: string): ViewState | null {
    try {
      const urlObj = new URL(url);
      const encoded = urlObj.searchParams.get('view');
      if (!encoded) return null;

      const decoded = atob(encoded);
      const state = JSON.parse(decoded) as ViewState;

      if (state.version !== this.VERSION) {
        console.warn('View state version mismatch, some features may not work');
      }

      return state;
    } catch (error) {
      console.error('Failed to parse share link:', error);
      return null;
    }
  }

  async applyViewState(state: ViewState): Promise<{
    cameraPosition: [number, number, number];
    cameraTarget: [number, number, number];
  }> {
    const systemStore = useSystemStore.getState();
    const clippingStore = useClippingStore.getState();
    const sceneStore = useSceneStore.getState();

    systemStore.systems.forEach((s) => {
      const shouldBeVisible = state.visibleSystems.includes(s.id);
      systemStore.setSystemVisibility(s.id, shouldBeVisible);
      const opacity = state.systemOpacities[s.id] ?? 1;
      systemStore.setSystemOpacity(s.id, opacity);
    });

    clippingStore.clearClippingPlanes();
    if (state.clippingPlanes.length > 0) {
      clippingStore.setClippingEnabled(true);
      state.clippingPlanes.forEach((p) => {
        const planeId = clippingStore.addClippingPlane(p.normal, p.constant);
        if (!p.enabled) {
          clippingStore.toggleClippingPlane(planeId);
        }
      });
    }

    clippingStore.setExplosionView(
      state.explosionView.enabled,
      state.explosionView.intensity,
      state.explosionView.axis
    );

    sceneStore.setCameraPosition(state.cameraPosition);
    sceneStore.setCameraTarget(state.cameraTarget);

    return {
      cameraPosition: state.cameraPosition,
      cameraTarget: state.cameraTarget
    };
  }

  async copyShareLinkToClipboard(link?: string): Promise<boolean> {
    try {
      const shareLink = link || this.generateShareLink();
      await navigator.clipboard.writeText(shareLink);
      return true;
    } catch (error) {
      console.error('Failed to copy share link to clipboard:', error);
      return false;
    }
  }

  exportViewState(state?: ViewState): string {
    const viewState = state || this.captureViewState();
    return JSON.stringify(viewState, null, 2);
  }

  importViewState(json: string): ViewState | null {
    try {
      const state = JSON.parse(json) as ViewState;
      if (!state.cameraPosition || !state.cameraTarget) {
        throw new Error('Invalid view state');
      }
      return state;
    } catch (error) {
      console.error('Failed to import view state:', error);
      return null;
    }
  }

  saveViewStateToLocalStorage(name: string, state?: ViewState): void {
    try {
      const viewState = state || this.captureViewState();
      const savedViews = this.getSavedViews();
      savedViews[name] = viewState;
      localStorage.setItem('anatomy_saved_views', JSON.stringify(savedViews));
    } catch (error) {
      console.error('Failed to save view state:', error);
    }
  }

  getSavedViews(): Record<string, ViewState> {
    try {
      const data = localStorage.getItem('anatomy_saved_views');
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  deleteSavedView(name: string): void {
    try {
      const savedViews = this.getSavedViews();
      delete savedViews[name];
      localStorage.setItem('anatomy_saved_views', JSON.stringify(savedViews));
    } catch (error) {
      console.error('Failed to delete saved view:', error);
    }
  }

  loadSavedView(name: string): ViewState | null {
    const savedViews = this.getSavedViews();
    return savedViews[name] || null;
  }

  exportAnnotations(): string {
    const annotations = useSceneStore.getState();
    return JSON.stringify(annotations, null, 2);
  }

  async shareToSocial(
    platform: 'twitter' | 'facebook' | 'weibo' | 'wechat',
    dataURL: string,
    text: string = 'Check out this 3D anatomy view!'
  ): Promise<void> {
    const shareURL = this.generateShareLink();

    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareURL)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareURL)}&quote=${encodeURIComponent(text)}`,
      weibo: `https://service.weibo.com/share/share.php?url=${encodeURIComponent(shareURL)}&title=${encodeURIComponent(text)}`,
      wechat: ''
    };

    if (platform === 'wechat') {
      console.log('WeChat sharing requires QR code generation');
      return;
    }

    window.open(shareUrls[platform], '_blank', 'width=600,height=400');
  }

  createPreset(
    id: string,
    name: string,
    description: string = ''
  ): CameraPreset {
    const state = this.captureViewState();
    return {
      id,
      name,
      shortName: name.substring(0, 4),
      description,
      position: state.cameraPosition,
      target: state.cameraTarget,
      cameraPosition: state.cameraPosition,
      cameraTarget: state.cameraTarget,
      icon: 'camera',
      thumbnail: null
    };
  }

  async createGIF(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
    duration: number = 3000,
    fps: number = 15
  ): Promise<string | null> {
    console.log('GIF creation would require a GIF encoder library');
    return null;
  }

  async createVideo(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
    duration: number = 5000
  ): Promise<string | null> {
    try {
      const stream = renderer.domElement.captureStream(30);
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9'
      });

      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

      return new Promise((resolve) => {
        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          resolve(url);
        };

        mediaRecorder.start();

        setTimeout(() => {
          mediaRecorder.stop();
        }, duration);
      });
    } catch (error) {
      console.error('Failed to create video:', error);
      return null;
    }
  }

  formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  compressViewState(state: ViewState): string {
    return btoa(JSON.stringify(state));
  }

  decompressViewState(compressed: string): ViewState | null {
    try {
      return JSON.parse(atob(compressed));
    } catch {
      return null;
    }
  }

  getShortLink(viewState?: ViewState): Promise<string> {
    console.log('Short link generation would require a URL shortener service');
    return Promise.resolve(this.generateShareLink(viewState));
  }

  checkURLForViewState(): ViewState | null {
    const url = window.location.href;
    return this.parseShareLink(url);
  }

  async applyURLViewStateIfPresent(): Promise<boolean> {
    const state = this.checkURLForViewState();
    if (state) {
      await this.applyViewState(state);
      return true;
    }
    return false;
  }
}

export const shareManager = new ShareManager();
