import * as THREE from 'three';
import type { Organ } from '../types/organ';
import { useSelectionStore, useSystemStore, useQuizStore } from '../store';
import { getOrganById, searchOrgans, getOrgansBySystem } from '../data/organs';

interface PickResult {
  organId: string;
  point: THREE.Vector3;
  distance: number;
  face: THREE.Face | null;
}

interface HoverState {
  organId: string | null;
  position: { x: number; y: number } | null;
}

class Picker {
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2;
  private hoverState: HoverState;
  private enabled: boolean;

  constructor() {
    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 1000;
    (this.raycaster as THREE.Raycaster & { firstHitOnly: boolean }).firstHitOnly = true;
    this.mouse = new THREE.Vector2();
    this.hoverState = { organId: null, position: null };
    this.enabled = true;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  updateMousePosition(clientX: number, clientY: number, container: HTMLElement): void {
    const rect = container.getBoundingClientRect();
    this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.hoverState.position = { x: clientX, y: clientY };
  }

  pick(
    camera: THREE.Camera,
    meshes: THREE.Object3D[],
    recursive: boolean = true
  ): PickResult | null {
    if (!this.enabled) return null;

    this.raycaster.setFromCamera(this.mouse, camera);
    const intersects = this.raycaster.intersectObjects(meshes, recursive);

    if (intersects.length === 0) return null;

    const hit = intersects[0];
    let organId: string | null = null;

    if (hit.object.userData?.organId) {
      organId = hit.object.userData.organId;
    } else {
      let parent: THREE.Object3D | null = hit.object.parent;
      while (parent) {
        if (parent.userData?.organId) {
          organId = parent.userData.organId;
          break;
        }
        parent = parent.parent;
      }
    }

    if (!organId) return null;

    const systemStore = useSystemStore.getState();
    const organ = getOrganById(organId);
    if (organ && !systemStore.isSystemVisible(organ.systemId)) {
      return null;
    }

    return {
      organId,
      point: hit.point.clone(),
      distance: hit.distance,
      face: hit.face || null
    };
  }

  pickAll(
    camera: THREE.Camera,
    meshes: THREE.Object3D[],
    recursive: boolean = true
  ): PickResult[] {
    if (!this.enabled) return [];

    this.raycaster.setFromCamera(this.mouse, camera);
    const intersects = this.raycaster.intersectObjects(meshes, recursive);

    const systemStore = useSystemStore.getState();
    const results: PickResult[] = [];

    for (const hit of intersects) {
      let organId: string | null = null;

      if (hit.object.userData?.organId) {
        organId = hit.object.userData.organId;
      } else {
        let parent: THREE.Object3D | null = hit.object.parent;
        while (parent) {
          if (parent.userData?.organId) {
            organId = parent.userData.organId;
            break;
          }
          parent = parent.parent;
        }
      }

      if (organId) {
        const organ = getOrganById(organId);
        if (organ && systemStore.isSystemVisible(organ.systemId)) {
          results.push({
            organId,
            point: hit.point.clone(),
            distance: hit.distance,
            face: hit.face || null
          });
        }
      }
    }

    return results;
  }

  handleClick(
    camera: THREE.Camera,
    meshes: THREE.Object3D[],
    event: React.MouseEvent
  ): Organ | null {
    if (!this.enabled) return null;

    const result = this.pick(camera, meshes);
    if (!result) {
      if (!event.shiftKey) {
        useSelectionStore.getState().deselectOrgan();
      }
      return null;
    }

    const quizStore = useQuizStore.getState();
    if (quizStore.isActive) {
      const isCorrect = quizStore.submitAnswer(result.organId);
      const lastAnswerCorrect = quizStore.lastAnswerCorrect;

      setTimeout(() => {
        if (quizStore.session && quizStore.session.currentIndex < quizStore.session.totalQuestions - 1) {
          quizStore.showNextQuestion();
        } else {
          quizStore.endQuiz();
        }
      }, lastAnswerCorrect ? 1000 : 2500);

      return getOrganById(result.organId) || null;
    }

    if (event.shiftKey) {
      useSelectionStore.getState().highlightOrgan(result.organId, true);
    } else {
      useSelectionStore.getState().selectOrgan(result.organId);
    }

    return getOrganById(result.organId) || null;
  }

  handleHover(
    camera: THREE.Camera,
    meshes: THREE.Object3D[]
  ): string | null {
    if (!this.enabled) {
      if (this.hoverState.organId) {
        this.hoverState.organId = null;
        useSelectionStore.getState().setHoveredOrgan(null);
      }
      return null;
    }

    const result = this.pick(camera, meshes);
    const hoveredId = result?.organId || null;

    if (hoveredId !== this.hoverState.organId) {
      this.hoverState.organId = hoveredId;
      useSelectionStore.getState().setHoveredOrgan(hoveredId);
    }

    return hoveredId;
  }

  getHoveredOrgan(): Organ | undefined {
    const hoveredId = useSelectionStore.getState().hoveredOrganId;
    return hoveredId ? getOrganById(hoveredId) : undefined;
  }

  getSelectedOrgan(): Organ | undefined {
    return useSelectionStore.getState().getSelectedOrgan();
  }

  search(query: string): Organ[] {
    const results = searchOrgans(query);
    useSelectionStore.getState().performSearch(query);
    return results;
  }

  focusOrgan(organId: string): {
    position: [number, number, number];
    target: [number, number, number];
  } | null {
    const organ = getOrganById(organId);
    if (!organ) return null;

    useSelectionStore.getState().selectOrgan(organId);

    const centerX = (organ.boundingBox.min[0] + organ.boundingBox.max[0]) / 2;
    const centerY = (organ.boundingBox.min[1] + organ.boundingBox.max[1]) / 2;
    const centerZ = (organ.boundingBox.min[2] + organ.boundingBox.max[2]) / 2;

    const sizeX = organ.boundingBox.max[0] - organ.boundingBox.min[0];
    const sizeY = organ.boundingBox.max[1] - organ.boundingBox.min[1];
    const sizeZ = organ.boundingBox.max[2] - organ.boundingBox.min[2];
    const maxSize = Math.max(sizeX, sizeY, sizeZ);

    const cameraDistance = maxSize * 3 + 50;

    return {
      position: [centerX, centerY + maxSize * 0.3, centerZ + cameraDistance],
      target: [centerX, centerY, centerZ]
    };
  }

  getAdjacentOrgans(organId: string): Organ[] {
    const organ = getOrganById(organId);
    if (!organ) return [];

    return organ.adjacentOrgans
      .map(id => getOrganById(id))
      .filter((o): o is Organ => o !== undefined);
  }

  getOrganCenter(organId: string): [number, number, number] | null {
    const organ = getOrganById(organId);
    if (!organ) return null;

    return [
      (organ.boundingBox.min[0] + organ.boundingBox.max[0]) / 2,
      (organ.boundingBox.min[1] + organ.boundingBox.max[1]) / 2,
      (organ.boundingBox.min[2] + organ.boundingBox.max[2]) / 2
    ];
  }

  getOrganBoundingBox(organId: string): THREE.Box3 | null {
    const organ = getOrganById(organId);
    if (!organ) return null;

    return new THREE.Box3(
      new THREE.Vector3(...organ.boundingBox.min),
      new THREE.Vector3(...organ.boundingBox.max)
    );
  }

  getVisibleOrgans(): Organ[] {
    const systemStore = useSystemStore.getState();
    const visibleSystems = systemStore.systems.filter(s => s.visible);

    const organs: Organ[] = [];
    visibleSystems.forEach(system => {
      organs.push(...getOrgansBySystem(system.id));
    });

    return organs;
  }

  clearSelection(): void {
    useSelectionStore.getState().deselectOrgan();
  }

  getHighlightedOrgans(): Organ[] {
    const ids = useSelectionStore.getState().highlightedOrganIds;
    return ids.map(id => getOrganById(id)).filter((o): o is Organ => o !== undefined);
  }

  createPickHelper(): THREE.Mesh {
    const geometry = new THREE.SphereGeometry(0.5, 16, 8);
    const material = new THREE.MeshBasicMaterial({ color: 0x00ff00, transparent: true, opacity: 0.5 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'pickHelper';
    mesh.visible = false;
    return mesh;
  }
}

export const picker = new Picker();
