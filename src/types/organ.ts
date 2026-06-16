export type LODLevel = 0 | 1 | 2;

export interface OrganLODPaths {
  lod0: string;
  lod1: string;
  lod2: string;
}

export interface Organ {
  id: string;
  name: string;
  nameLatin: string;
  systemId: string;
  description: string;
  function: string;
  relatedDiseases: string[];
  adjacentOrgans: string[];
  position: [number, number, number];
  boundingBox: {
    min: [number, number, number];
    max: [number, number, number];
  };
  lodPaths: OrganLODPaths;
  color: string;
  isInstanced?: boolean;
  instanceCount?: number;
  instancePositions?: [number, number, number][];
  geometryType?: 'box' | 'sphere' | 'cylinder' | 'ellipsoid' | 'tube' | 'torus' | 'custom';
  geometryParams?: Record<string, any>;
  currentLOD?: LODLevel;
  loadingState?: 'idle' | 'loading' | 'loaded' | 'error';
}

export interface OrganHighlight {
  organId: string;
  color?: string;
  pulse?: boolean;
  opacity?: number;
}

export interface OrganSearchResult {
  organ: Organ;
  matchScore: number;
  matchedFields: string[];
}
