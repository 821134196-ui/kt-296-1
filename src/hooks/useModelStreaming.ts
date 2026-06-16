import { useState, useEffect, useCallback, useRef } from 'react';
import type { LODLevel } from '../types/organ';
import { modelLoader } from '../core';

interface UseModelStreamingOptions {
  organId: string;
  preloadLOD?: LODLevel;
  streaming?: boolean;
  priority?: 'high' | 'medium' | 'low';
}

interface UseModelStreamingResult {
  isLoading: boolean;
  loadedLOD: LODLevel | null;
  loadProgress: number;
  error: Error | null;
  load: (lod?: LODLevel) => Promise<void>;
  unload: () => void;
  reload: () => void;
}

export function useModelStreaming({
  organId,
  preloadLOD = 2,
  streaming = true,
  priority = 'medium'
}: UseModelStreamingOptions): UseModelStreamingResult {
  const [isLoading, setIsLoading] = useState(false);
  const [loadedLOD, setLoadedLOD] = useState<LODLevel | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [error, setError] = useState<Error | null>(null);
  const isMounted = useRef(true);
  const loadingLOD = useRef<LODLevel | null>(null);

  useEffect(() => {
    isMounted.current = true;

    if (preloadLOD !== null) {
      loadModel(preloadLOD);
    }

    return () => {
      isMounted.current = false;
      if (streaming) {
        modelLoader.unloadModel(organId);
      }
    };
  }, [organId, preloadLOD, streaming]);

  const loadModel = useCallback(
    async (lod: LODLevel = 2) => {
      if (loadingLOD.current === lod) return;

      loadingLOD.current = lod;
      setIsLoading(true);
      setError(null);
      setLoadProgress(0);

      try {
        if (streaming) {
          await modelLoader.loadModelStreaming(organId);
        } else {
          await modelLoader.loadModelForLOD(organId, lod);
        }

        if (isMounted.current) {
          setLoadedLOD(lod);
          setLoadProgress(100);
        }
      } catch (err) {
        if (isMounted.current) {
          setError(err instanceof Error ? err : new Error('Failed to load model'));
        }
      } finally {
        if (isMounted.current) {
          setIsLoading(false);
          loadingLOD.current = null;
        }
      }
    },
    [organId, streaming]
  );

  const unload = useCallback(() => {
    modelLoader.unloadModel(organId);
    setLoadedLOD(null);
    setLoadProgress(0);
    setError(null);
  }, [organId]);

  const reload = useCallback(() => {
    unload();
    loadModel(preloadLOD);
  }, [unload, loadModel, preloadLOD]);

  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      const progress = modelLoader.getLoadProgress(organId);
      if (isMounted.current && progress > 0) {
        setLoadProgress(progress);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isLoading, organId]);

  return {
    isLoading,
    loadedLOD,
    loadProgress,
    error,
    load: loadModel,
    unload,
    reload
  };
}
