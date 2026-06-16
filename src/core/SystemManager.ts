import type { AnatomicalSystem } from '../types/system';
import { useSystemStore } from '../store';
import { getOrgansBySystem } from '../data/organs';

class SystemManager {
  getSystems(): AnatomicalSystem[] {
    return useSystemStore.getState().systems;
  }

  getSystemById(systemId: string): AnatomicalSystem | undefined {
    return useSystemStore.getState().systems.find(s => s.id === systemId);
  }

  getVisibleSystems(): AnatomicalSystem[] {
    return useSystemStore.getState().systems.filter(s => s.visible);
  }

  getFocusedSystem(): AnatomicalSystem | undefined {
    const focusedId = useSystemStore.getState().focusedSystemId;
    return focusedId ? this.getSystemById(focusedId) : undefined;
  }

  getSystemOpacity(systemId: string): number {
    return useSystemStore.getState().getSystemOpacity(systemId);
  }

  setSystemOpacity(systemId: string, opacity: number): void {
    useSystemStore.getState().setSystemOpacity(systemId, Math.max(0, Math.min(1, opacity)));
  }

  setSystemVisibility(systemId: string, visible: boolean): void {
    useSystemStore.getState().setSystemVisibility(systemId, visible);
  }

  toggleSystem(systemId: string): void {
    useSystemStore.getState().toggleSystem(systemId);
  }

  focusSystem(systemId: string): void {
    useSystemStore.getState().focusSystem(systemId);
  }

  unfocusSystem(): void {
    useSystemStore.getState().unfocusSystem();
  }

  enableSoloMode(systemId: string): void {
    useSystemStore.getState().enableSoloMode(systemId);
  }

  disableSoloMode(): void {
    useSystemStore.getState().disableSoloMode();
  }

  isInSoloMode(): boolean {
    return useSystemStore.getState().soloMode;
  }

  showAll(): void {
    useSystemStore.getState().showAllSystems();
  }

  hideAll(): void {
    useSystemStore.getState().hideAllSystems();
  }

  reset(): void {
    useSystemStore.getState().resetSystems();
  }

  getOrganSystem(organId: string): AnatomicalSystem | undefined {
    return useSystemStore.getState().systems.find(system =>
      system.organs.includes(organId)
    );
  }

  getSystemOrgansCount(systemId: string): number {
    const organs = getOrgansBySystem(systemId);
    return organs.length;
  }

  getSystemLoadedProgress(systemId: string): number {
    const system = this.getSystemById(systemId);
    if (!system) return 0;
    return system.loadingProgress;
  }

  isSystemVisible(systemId: string): boolean {
    return useSystemStore.getState().isSystemVisible(systemId);
  }

  fadeAllTo(opacity: number): void {
    const systems = useSystemStore.getState().systems;
    systems.forEach(system => {
      useSystemStore.getState().setSystemOpacity(system.id, opacity);
    });
  }

  fadeInSystem(systemId: string, duration: number = 500): Promise<void> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      const startOpacity = this.getSystemOpacity(systemId);

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const newOpacity = startOpacity + (1 - startOpacity) * eased;

        this.setSystemOpacity(systemId, newOpacity);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };

      requestAnimationFrame(animate);
    });
  }

  fadeOutSystem(systemId: string, duration: number = 500): Promise<void> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      const startOpacity = this.getSystemOpacity(systemId);

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const newOpacity = startOpacity * (1 - eased);

        this.setSystemOpacity(systemId, newOpacity);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          this.setSystemVisibility(systemId, false);
          this.setSystemOpacity(systemId, 1);
          resolve();
        }
      };

      requestAnimationFrame(animate);
    });
  }

  isolateSystem(systemId: string): void {
    const systems = useSystemStore.getState().systems;
    systems.forEach(system => {
      const shouldBeVisible = system.id === systemId;
      this.setSystemVisibility(system.id, shouldBeVisible);
    });
    this.focusSystem(systemId);
  }

  cycleVisibility(systemIds: string[]): void {
    const visibleSystems = systemIds.filter(id => this.isSystemVisible(id));

    if (visibleSystems.length === systemIds.length) {
      systemIds.forEach((id, index) => {
        if (index !== 0) {
          this.setSystemVisibility(id, false);
        }
      });
    } else if (visibleSystems.length === 0) {
      systemIds.forEach(id => {
        this.setSystemVisibility(id, true);
      });
    } else {
      const lastVisibleIndex = systemIds.findIndex(id => id === visibleSystems[visibleSystems.length - 1]);
      const nextIndex = (lastVisibleIndex + 1) % systemIds.length;

      systemIds.forEach((id, index) => {
        this.setSystemVisibility(id, index <= nextIndex);
      });
    }
  }

  getSystemColor(systemId: string): string {
    const system = this.getSystemById(systemId);
    return system?.color || '#666666';
  }

  getSystemName(systemId: string): string {
    const system = this.getSystemById(systemId);
    return system?.name || 'Unknown';
  }

  getSystemNameLatin(systemId: string): string {
    const system = this.getSystemById(systemId);
    return system?.nameLatin || '';
  }
}

export const systemManager = new SystemManager();
