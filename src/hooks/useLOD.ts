import { useState, useEffect, useRef, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LODLevel } from '../types/organ';
import { useSceneStore } from '../store';
import { modelLoader } from '../core';

interface UseLODOptions {
  organId: string;
  autoLOD?: boolean;
  targetLOD?: LODLevel;
  thresholds?: { near: number; medium: number; far: number };
}

interface UseLODResult {
  currentLOD: LODLevel;
  targetLOD: LODLevel;
  autoLOD: boolean;
  distance: number;
  isLoading: boolean;
  setTargetLOD: (lod: LODLevel) => void;
  setAutoLOD: (auto: boolean) => void;
}

const DEFAULT_THRESHOLDS = { near: 50, medium: 150, far: Infinity };

export function useLOD({
  organId,
  autoLOD: initialAutoLOD,
  targetLOD: initialTargetLOD,
  thresholds = DEFAULT_THRESHOLDS
}: UseLODOptions): UseLODResult {
  const { camera } = useThree();
  const organRef = useRef<THREE.Object3D | null>(null);
  const [currentLOD, setCurrentLOD] = useState<LODLevel>(2);
  const [isLoading, setIsLoading] = useState(false);
  const [distance, setDistance] = useState(0);

  const storeAutoLOD = useSceneStore((state) => state.autoLOD);
  const storeTargetLOD = useSceneStore((state) => state.targetLOD);
  const storeSetTargetLOD = useSceneStore((state) => state.setTargetLOD);
  const storeSetAutoLOD = useSceneStore((state) => state.setAutoLOD);
  const storeSetCurrentLOD = useSceneStore((state) => state.setCurrentLOD);

  const autoLOD = initialAutoLOD ?? storeAutoLOD;
  const targetLOD = initialTargetLOD ?? storeTargetLOD;

  const determineLOD = useCallback(
    (cameraDistance: number): LODLevel => {
      if (cameraDistance < thresholds.near) return 0;
      if (cameraDistance < thresholds.medium) return 1;
      return 2;
    },
    [thresholds]
  );

  useEffect(() => {
    if (!autoLOD) {
      if (currentLOD !== targetLOD) {
        setIsLoading(true);
        modelLoader
          .loadModelForLOD(organId, targetLOD)
          .then(() => {
            setCurrentLOD(targetLOD);
            storeSetCurrentLOD(targetLOD);
          })
          .catch(() => {})
          .finally(() => {
            setIsLoading(false);
          });
      }
    }
  }, [autoLOD, targetLOD, organId, currentLOD, storeSetCurrentLOD]);

  useFrame(() => {
    if (!organRef.current || !autoLOD) return;

    const position = new THREE.Vector3();
    organRef.current.getWorldPosition(position);
    const newDistance = camera.position.distanceTo(position);

    if (Math.abs(newDistance - distance) > 5) {
      setDistance(newDistance);

      const newLOD = Math.min(determineLOD(newDistance), targetLOD) as LODLevel;
      if (newLOD !== currentLOD) {
        setIsLoading(true);
        modelLoader
          .loadModelForLOD(organId, newLOD)
          .then(() => {
            setCurrentLOD(newLOD);
            storeSetCurrentLOD(newLOD);
          })
          .catch(() => {})
          .finally(() => {
            setIsLoading(false);
          });
      }
    }
  });

  const setTargetLOD = useCallback(
    (lod: LODLevel) => {
      storeSetTargetLOD(lod);
    },
    [storeSetTargetLOD]
  );

  const setAutoLOD = useCallback(
    (auto: boolean) => {
      storeSetAutoLOD(auto);
    },
    [storeSetAutoLOD]
  );

  return {
    currentLOD,
    targetLOD,
    autoLOD,
    distance,
    isLoading,
    setTargetLOD,
    setAutoLOD
  };
}
