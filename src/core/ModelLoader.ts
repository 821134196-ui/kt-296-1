import * as THREE from 'three';
import { GLTFLoader } from 'three-stdlib';
import type { LODLevel, Organ } from '../types/organ';
import { useSceneStore, useSystemStore } from '../store';
import { getOrganById } from '../data/organs';

const LOD_DISTANCE_THRESHOLDS: Record<LODLevel, number> = {
  0: 50,
  1: 150,
  2: Infinity
};

const LOD_GEOMETRY_QUALITY: Record<LODLevel, number> = {
  0: 64,
  1: 32,
  2: 16
};

interface LoadedModel {
  id: string;
  lod: LODLevel;
  mesh: THREE.Mesh | THREE.InstancedMesh;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  lastUsed: number;
}

interface LoadProgress {
  organId: string;
  lod: LODLevel;
  progress: number;
  loaded: boolean;
}

class ModelLoader {
  private gltfLoader: GLTFLoader;
  private cache: Map<string, LoadedModel>;
  private loadingPromises: Map<string, Promise<THREE.Mesh | THREE.InstancedMesh>>;
  private loadQueue: string[];
  private maxConcurrentLoads: number;
  private activeLoads: number;
  private loadProgress: Map<string, LoadProgress>;
  private memoryBudget: number;
  private currentMemoryUsage: number;

  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.cache = new Map();
    this.loadingPromises = new Map();
    this.loadQueue = [];
    this.maxConcurrentLoads = 4;
    this.activeLoads = 0;
    this.loadProgress = new Map();
    this.memoryBudget = 500 * 1024 * 1024;
    this.currentMemoryUsage = 0;
  }

  private getCacheKey(organId: string, lod: LODLevel): string {
    return `${organId}_${lod}`;
  }

  private estimateMemoryUsage(geometry: THREE.BufferGeometry): number {
    let bytes = 0;
    const positions = geometry.getAttribute('position');
    if (positions) bytes += positions.count * positions.itemSize * 4;
    const normals = geometry.getAttribute('normal');
    if (normals) bytes += normals.count * normals.itemSize * 4;
    const uvs = geometry.getAttribute('uv');
    if (uvs) bytes += uvs.count * uvs.itemSize * 4;
    const indices = geometry.getIndex();
    if (indices) bytes += indices.count * 2;
    return bytes;
  }

  private createGeometryFromOrgan(organ: Organ, lod: LODLevel): THREE.BufferGeometry {
    const quality = LOD_GEOMETRY_QUALITY[lod];
    const params = organ.geometryParams;

    switch (organ.geometryType) {
      case 'box':
        return new THREE.BoxGeometry(params.width, params.height, params.depth, quality / 32, quality / 32, quality / 32);
      case 'sphere':
        return new THREE.SphereGeometry(params.radius, quality, quality / 2);
      case 'cylinder':
        return new THREE.CylinderGeometry(params.radiusTop, params.radiusBottom, params.height, quality);
      case 'ellipsoid':
        return new THREE.SphereGeometry(1, quality, quality / 2)
          .scale(params.xRadius, params.yRadius, params.zRadius);
      case 'tube': {
        const defaultControlPoints: [number, number, number][] = [[0, 0, 0], [10, 10, 10], [20, 0, 20]];
        const controlPoints = Array.isArray(params.controlPoints) ? params.controlPoints as [number, number, number][] : defaultControlPoints;
        const curve = new THREE.CatmullRomCurve3(
          controlPoints.map((p: [number, number, number]) => new THREE.Vector3(...p))
        );
        const closed = typeof params.closed === 'boolean' ? params.closed : false;
        return new THREE.TubeGeometry(curve, quality, params.radius ?? 5, 16, closed);
      }
      default:
        return new THREE.SphereGeometry(10, 16, 8);
    }
  }

  private createInstancedMesh(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    instancePositions: [number, number, number][]
  ): THREE.InstancedMesh {
    const instancedMesh = new THREE.InstancedMesh(geometry, material, instancePositions.length);
    const dummy = new THREE.Object3D();

    instancePositions.forEach((pos, i) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(i, dummy.matrix);
    });

    instancedMesh.instanceMatrix.needsUpdate = true;
    return instancedMesh;
  }

  private async loadGLTF(path: string): Promise<THREE.Group> {
    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        path,
        (gltf) => resolve(gltf.scene),
        undefined,
        reject
      );
    });
  }

  private processQueue(): void {
    if (this.activeLoads >= this.maxConcurrentLoads || this.loadQueue.length === 0) {
      return;
    }

    const organId = this.loadQueue.shift();
    if (!organId) return;

    this.activeLoads++;
    this.loadModelForLOD(organId, 2)
      .finally(() => {
        this.activeLoads--;
        this.processQueue();
      });
  }

  async loadModelForLOD(
    organId: string,
    lod: LODLevel
  ): Promise<THREE.Mesh | THREE.InstancedMesh> {
    const cacheKey = this.getCacheKey(organId, lod);

    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      cached.lastUsed = Date.now();
      return cached.mesh;
    }

    if (this.loadingPromises.has(cacheKey)) {
      return this.loadingPromises.get(cacheKey)!;
    }

    const organ = getOrganById(organId);
    if (!organ) {
      throw new Error(`Organ not found: ${organId}`);
    }

    const loadPromise = (async () => {
      useSceneStore.getState().setLoading(true);
      this.loadProgress.set(cacheKey, { organId, lod, progress: 0, loaded: false });

      try {
        let mesh: THREE.Mesh | THREE.InstancedMesh;

        if (organ.lodPaths && organ.lodPaths[lod]) {
          const scene = await this.loadGLTF(organ.lodPaths[lod]!);
          const firstChild = scene.children[0] as THREE.Mesh;
          if (firstChild) {
            mesh = organ.isInstanced && organ.instancePositions
              ? this.createInstancedMesh(firstChild.geometry, firstChild.material as THREE.Material, organ.instancePositions)
              : firstChild;
          } else {
            throw new Error('GLTF model has no children');
          }
        } else {
          const geometry = this.createGeometryFromOrgan(organ, lod);
          const material = new THREE.MeshStandardMaterial({
            color: organ.color,
            metalness: 0.1,
            roughness: 0.7,
            transparent: true,
            opacity: 1
          });

          mesh = organ.isInstanced && organ.instancePositions
            ? this.createInstancedMesh(geometry, material, organ.instancePositions)
            : new THREE.Mesh(geometry, material);
        }

        mesh.name = organId;
        mesh.userData = { organId, lod, type: organ.geometryType, isInstanced: organ.isInstanced };

        const memoryUsage = this.estimateMemoryUsage(mesh.geometry as THREE.BufferGeometry);
        if (this.currentMemoryUsage + memoryUsage > this.memoryBudget) {
          this.cleanupOldModels(memoryUsage);
        }

        this.cache.set(cacheKey, {
          id: cacheKey,
          lod,
          mesh,
          geometry: mesh.geometry as THREE.BufferGeometry,
          material: mesh.material as THREE.Material,
          lastUsed: Date.now()
        });
        this.currentMemoryUsage += memoryUsage;

        this.loadProgress.set(cacheKey, { organId, lod, progress: 100, loaded: true });

        const totalProgress = Array.from(this.loadProgress.values()).reduce(
          (acc, p) => acc + p.progress,
          0
        ) / this.loadProgress.size;
        useSceneStore.getState().setLoadingProgress(totalProgress);

        if (this.loadProgress.size > 0 && Array.from(this.loadProgress.values()).every(p => p.loaded)) {
          useSceneStore.getState().setLoading(false);
          this.loadProgress.clear();
        }

        return mesh;
      } catch (error) {
        console.error(`Failed to load model ${organId} at LOD ${lod}:`, error);
        this.loadProgress.delete(cacheKey);
        throw error;
      }
    })();

    this.loadingPromises.set(cacheKey, loadPromise);
    return loadPromise;
  }

  async loadModelStreaming(organId: string): Promise<THREE.Mesh | THREE.InstancedMesh> {
    const mesh2 = await this.loadModelForLOD(organId, 2);

    this.loadModelForLOD(organId, 1).then(() => {
      if (useSceneStore.getState().targetLOD >= 1) {
        useSceneStore.getState().setCurrentLOD(1);
      }
    }).catch(() => {});

    this.loadModelForLOD(organId, 0).then(() => {
      if (useSceneStore.getState().targetLOD >= 0) {
        useSceneStore.getState().setCurrentLOD(0);
      }
    }).catch(() => {});

    return mesh2;
  }

  queueLoad(organId: string): void {
    if (!this.loadQueue.includes(organId)) {
      this.loadQueue.push(organId);
      this.processQueue();
    }
  }

  determineLOD(cameraDistance: number, organId: string): LODLevel {
    const organ = getOrganById(organId);
    if (!organ) return 2;

    const size = Math.max(
      organ.boundingBox.max[0] - organ.boundingBox.min[0],
      organ.boundingBox.max[1] - organ.boundingBox.min[1],
      organ.boundingBox.max[2] - organ.boundingBox.min[2]
    );
    const effectiveDistance = cameraDistance / Math.max(size, 1);

    if (effectiveDistance < LOD_DISTANCE_THRESHOLDS[0]) return 0;
    if (effectiveDistance < LOD_DISTANCE_THRESHOLDS[1]) return 1;
    return 2;
  }

  preloadBySystem(systemId: string): void {
    const system = useSystemStore.getState().systems.find(s => s.id === systemId);
    if (system) {
      system.organs.forEach(organId => this.queueLoad(organId));
    }
  }

  private cleanupOldModels(requiredBytes: number): void {
    const sortedModels = Array.from(this.cache.values()).sort(
      (a, b) => a.lastUsed - b.lastUsed
    );

    for (const model of sortedModels) {
      if (this.currentMemoryUsage <= this.memoryBudget - requiredBytes) break;

      const memoryUsage = this.estimateMemoryUsage(model.geometry);
      model.geometry.dispose();
      if (Array.isArray(model.material)) {
        model.material.forEach(m => m.dispose());
      } else {
        model.material.dispose();
      }
      this.cache.delete(model.id);
      this.loadingPromises.delete(model.id);
      this.currentMemoryUsage -= memoryUsage;
    }
  }

  unloadModel(organId: string): void {
    ([0, 1, 2] as LODLevel[]).forEach(lod => {
      const cacheKey = this.getCacheKey(organId, lod);
      const model = this.cache.get(cacheKey);
      if (model) {
        model.geometry.dispose();
        if (Array.isArray(model.material)) {
          model.material.forEach(m => m.dispose());
        } else {
          model.material.dispose();
        }
        const memoryUsage = this.estimateMemoryUsage(model.geometry);
        this.currentMemoryUsage -= memoryUsage;
        this.cache.delete(cacheKey);
      }
      this.loadingPromises.delete(cacheKey);
    });
  }

  getLoadProgress(organId: string): number {
    const progress = Array.from(this.loadProgress.values())
      .find(p => p.organId === organId);
    return progress?.progress ?? 0;
  }

  clearAll(): void {
    this.cache.forEach(model => {
      model.geometry.dispose();
      if (Array.isArray(model.material)) {
        model.material.forEach(m => m.dispose());
      } else {
        model.material.dispose();
      }
    });
    this.cache.clear();
    this.loadingPromises.clear();
    this.loadQueue = [];
    this.loadProgress.clear();
    this.currentMemoryUsage = 0;
    useSceneStore.getState().setLoading(false);
    useSceneStore.getState().setLoadingProgress(0);
  }

  getStats(): {
    cacheSize: number;
    memoryUsage: number;
    activeLoads: number;
    queueLength: number;
  } {
    return {
      cacheSize: this.cache.size,
      memoryUsage: this.currentMemoryUsage,
      activeLoads: this.activeLoads,
      queueLength: this.loadQueue.length
    };
  }
}

export const modelLoader = new ModelLoader();
