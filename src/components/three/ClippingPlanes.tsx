import { useMemo, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useClippingStore } from '../../store';
import { clippingController } from '../../core';

export function ClippingPlanes() {
  const groupRef = useRef<THREE.Group>(null);
  const clippingPlanes = useClippingStore((state) => state.clippingPlanes);
  const clippingEnabled = useClippingStore((state) => state.clippingEnabled);
  const showPlaneControls = useClippingStore((state) => state.showPlaneControls);

  const planes = useMemo(() => {
    return clippingPlanes
      .filter((p) => p.enabled && clippingEnabled)
      .map((planeState) => ({
        ...planeState,
        plane: new THREE.Plane(
          new THREE.Vector3(...planeState.normal),
          planeState.constant
        )
      }));
  }, [clippingPlanes, clippingEnabled]);

  useEffect(() => {
    clippingController.setClippingEnabled(clippingEnabled);
  }, [clippingEnabled]);

  useFrame(() => {
    clippingController.update();
  });

  if (!showPlaneControls || !clippingEnabled) return null;

  return (
    <group ref={groupRef}>
      {planes.map((planeState) => (
        <primitive
          key={planeState.id}
          object={
            new THREE.PlaneHelper(
              planeState.plane,
              200,
              new THREE.Color(planeState.color).getHex()
            )
          }
        />
      ))}
    </group>
  );
}
