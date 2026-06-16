import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Organ as OrganType, LODLevel } from '../../types/organ';
import { useSystemStore, useSelectionStore, useSceneStore } from '../../store';
import { clippingController, quizManager } from '../../core';
import { getOrganById } from '../../data/organs';

interface OrganProps {
  organId: string;
  showLabels?: boolean;
}

export function Organ({ organId, showLabels = true }: OrganProps) {
  const organ = useMemo(() => getOrganById(organId), [organId]);
  const meshRef = useRef<THREE.Mesh>(null);
  const instancedMeshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const labelRef = useRef<THREE.Sprite>(null);

  const [currentLOD, setCurrentLOD] = useState<LODLevel>(2);
  const [isLoaded, setIsLoaded] = useState(false);

  const systemOpacity = useSystemStore((state) => state.getSystemOpacity(organ?.systemId || ''));
  const systemVisible = useSystemStore((state) => state.isSystemVisible(organ?.systemId || ''));
  const selectedOrganId = useSelectionStore((state) => state.selectedOrganId);
  const highlightedIds = useSelectionStore((state) => state.highlightedOrganIds);
  const hoveredId = useSelectionStore((state) => state.hoveredOrganId);
  const autoLOD = useSceneStore((state) => state.autoLOD);
  const targetLOD = useSceneStore((state) => state.targetLOD);
  const hideNames = quizManager.shouldHideOrganNames();

  const isSelected = selectedOrganId === organId;
  const isHighlighted = highlightedIds.includes(organId);
  const isHovered = hoveredId === organId;

  const finalOpacity = useMemo(() => {
    if (!systemVisible) return 0;
    let opacity = systemOpacity;
    if (isSelected || isHighlighted) opacity = Math.max(opacity, 0.9);
    if (isHovered) opacity = Math.min(opacity + 0.1, 1);
    return opacity;
  }, [systemVisible, systemOpacity, isSelected, isHighlighted, isHovered]);

  const baseColor = useMemo(() => {
    if (!organ) return '#666666';
    if (isSelected) return '#00BFA5';
    if (isHighlighted && !isSelected) return '#1E88E5';
    return organ.color;
  }, [organ, isSelected, isHighlighted]);

  const emissive = useMemo(() => {
    if (isSelected) return '#00BFA5';
    if (isHovered) return '#1E88E5';
    return '#000000';
  }, [isSelected, isHovered]);

  const geometry = useMemo(() => {
    if (!organ) return null;

    const quality = currentLOD === 0 ? 64 : currentLOD === 1 ? 32 : 16;
    const params = organ.geometryParams;

    switch (organ.geometryType) {
      case 'box':
        return new THREE.BoxGeometry(
          params.width,
          params.height,
          params.depth,
          Math.max(1, quality / 32),
          Math.max(1, quality / 32),
          Math.max(1, quality / 32)
        );
      case 'sphere':
        return new THREE.SphereGeometry(params.radius, quality, quality / 2);
      case 'cylinder':
        return new THREE.CylinderGeometry(
          params.radiusTop,
          params.radiusBottom,
          params.height,
          quality
        );
      case 'ellipsoid':
        return new THREE.SphereGeometry(1, quality, quality / 2)
          .scale(params.xRadius, params.yRadius, params.zRadius);
      case 'tube': {
        const controlPoints = (params.controlPoints || []) as [number, number, number][];
        if (controlPoints.length < 2) {
          console.warn(`Tube geometry for ${organ.id} has fewer than 2 control points, using sphere fallback`);
          return new THREE.SphereGeometry(params.radius || 10, quality, quality / 2);
        }
        const curve = new THREE.CatmullRomCurve3(
          controlPoints.map((p: [number, number, number]) => new THREE.Vector3(...p))
        );
        return new THREE.TubeGeometry(curve, quality, params.radius, 16, Boolean(params.closed));
      }
      case 'torus':
        return new THREE.TorusGeometry(params.radius, params.tube, quality / 4, quality);
      default:
        return new THREE.SphereGeometry(10, 16, 8);
    }
  }, [organ, currentLOD]);

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: baseColor,
      metalness: 0.1,
      roughness: 0.7,
      transparent: true,
      opacity: finalOpacity,
      emissive: emissive,
      emissiveIntensity: isSelected || isHovered ? 0.3 : 0,
      side: THREE.DoubleSide
    });
  }, [baseColor, finalOpacity, emissive, isSelected, isHovered]);

  useEffect(() => {
    if (!geometry || !organ) return;

    const clippingPlanes = clippingController.getThreePlanes();
    if (clippingPlanes.length > 0) {
      material.clippingPlanes = clippingPlanes;
      material.clipShadows = true;
    } else {
      material.clippingPlanes = [];
      material.clipShadows = false;
    }

    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material, organ]);

  useFrame(({ camera }) => {
    if (!organ || !groupRef.current) return;

    if (autoLOD) {
      const center = new THREE.Vector3(...organ.position);
      const distance = camera.position.distanceTo(center);
      const size = Math.max(
        organ.boundingBox.max[0] - organ.boundingBox.min[0],
        organ.boundingBox.max[1] - organ.boundingBox.min[1],
        organ.boundingBox.max[2] - organ.boundingBox.min[2]
      );
      const effectiveDistance = distance / Math.max(size, 1);

      let newLOD: LODLevel = 2;
      if (effectiveDistance < 50) newLOD = 0;
      else if (effectiveDistance < 150) newLOD = 1;

      if (newLOD !== currentLOD && newLOD <= targetLOD) {
        setCurrentLOD(newLOD);
      }
    }

    const explosionOffset = clippingController.calculateExplosionOffset(
      organ.position,
      [0, 50, 0]
    );

    groupRef.current.position.set(
      organ.position[0] + explosionOffset[0],
      organ.position[1] + explosionOffset[1],
      organ.position[2] + explosionOffset[2]
    );

    if (labelRef.current && !hideNames && showLabels) {
      const distance = camera.position.distanceTo(labelRef.current.position);
      const scale = Math.max(0.5, distance * 0.015);
      labelRef.current.scale.set(3 * scale, 0.75 * scale, 1);
    }
  });

  const labelTexture = useMemo(() => {
    if (!organ || hideNames) return null;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = 256;
    canvas.height = 64;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(10, 22, 40, 0.85)';
    ctx.strokeStyle = isSelected ? '#00BFA5' : isHovered ? '#1E88E5' : '#1E3A5F';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(4, 4, 248, 56, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(organ.name, 128, 28);

    ctx.fillStyle = '#8FA5C2';
    ctx.font = 'italic 11px "JetBrains Mono", monospace';
    ctx.fillText(organ.nameLatin, 128, 48);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return texture;
  }, [organ, hideNames, isSelected, isHovered]);

  useEffect(() => {
    return () => {
      labelTexture?.dispose();
    };
  }, [labelTexture]);

  if (!organ || !geometry || !systemVisible) return null;

  if (organ.isInstanced && organ.instancePositions) {
    return (
      <group ref={groupRef} position={organ.position}>
        <instancedMesh
          ref={instancedMeshRef}
          args={[geometry, material, organ.instancePositions.length]}
          userData={{ organId, isInstanced: true }}
          castShadow
          receiveShadow
        >
          {organ.instancePositions.map((pos, i) => {
            const dummy = new THREE.Object3D();
            dummy.position.set(pos[0], pos[1], pos[2]);
            dummy.updateMatrix();
            instancedMeshRef.current?.setMatrixAt(i, dummy.matrix);
            return null;
          })}
        </instancedMesh>
        {labelTexture && showLabels && !hideNames && (
          <sprite ref={labelRef} position={[0, organ.boundingBox.max[1] - organ.position[1] + 10, 0]}>
            <spriteMaterial
              map={labelTexture}
              transparent
              depthTest={false}
              opacity={finalOpacity}
            />
          </sprite>
        )}
      </group>
    );
  }

  return (
    <group ref={groupRef} position={organ.position}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        userData={{ organId, isInstanced: false }}
        castShadow
        receiveShadow
      />
      {labelTexture && showLabels && !hideNames && (
        <sprite ref={labelRef} position={[0, organ.boundingBox.max[1] - organ.position[1] + 10, 0]}>
          <spriteMaterial
            map={labelTexture}
            transparent
            depthTest={false}
            opacity={finalOpacity}
          />
        </sprite>
      )}
    </group>
  );
}
