import { useMemo, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Organ } from './Organ';
import { useSystemStore, useSceneStore } from '../../store';
import { modelLoader } from '../../core';
import { getOrgansBySystem } from '../../data/organs';

interface HumanBodyProps {
  showLabels?: boolean;
}

export function HumanBody({ showLabels = true }: HumanBodyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const systems = useSystemStore((state) => state.systems);
  const setLoadingProgress = useSceneStore((state) => state.setLoadingProgress);
  const setLoading = useSceneStore((state) => state.setLoading);

  const visibleOrgans = useMemo(() => {
    const organs: string[] = [];
    systems.forEach((system) => {
      if (system.visible) {
        const systemOrgans = getOrgansBySystem(system.id);
        systemOrgans.forEach((organ) => {
          if (!organs.includes(organ.id)) {
            organs.push(organ.id);
          }
        });
      }
    });
    return organs;
  }, [systems]);

  useEffect(() => {
    let mounted = true;

    const preloadOrgans = async () => {
      if (visibleOrgans.length === 0) {
        setLoading(false);
        return;
      }

      setLoading(true);
      let loadedCount = 0;

      const loadPromises = visibleOrgans.map(async (organId, index) => {
        try {
          await modelLoader.loadModelStreaming(organId);
          if (mounted) {
            loadedCount++;
            setLoadingProgress((loadedCount / visibleOrgans.length) * 100);
          }
        } catch (error) {
          console.warn(`Failed to preload organ ${organId}:`, error);
          if (mounted) {
            loadedCount++;
            setLoadingProgress((loadedCount / visibleOrgans.length) * 100);
          }
        }
      });

      await Promise.all(loadPromises);

      if (mounted) {
        setLoading(false);
        setLoadingProgress(100);
      }
    };

    preloadOrgans();

    return () => {
      mounted = false;
    };
  }, [visibleOrgans, setLoadingProgress, setLoading]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      const time = clock.getElapsedTime();
      groupRef.current.rotation.y = Math.sin(time * 0.1) * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      {visibleOrgans.map((organId) => (
        <Organ key={organId} organId={organId} showLabels={showLabels} />
      ))}
    </group>
  );
}
