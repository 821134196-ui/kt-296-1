import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAnnotationStore } from '../../store';
import { annotationManager } from '../../core';
import { getOrganById } from '../../data/organs';

export function AnnotationVisuals() {
  const groupRef = useRef<THREE.Group>(null);
  const annotations = useAnnotationStore((state) => state.annotations);
  const showAnnotations = useAnnotationStore((state) => state.showAnnotations);
  const showLeaderLines = useAnnotationStore((state) => state.showLeaderLines);
  const selectedAnnotationId = useAnnotationStore((state) => state.selectedAnnotationId);

  const annotationObjects = useMemo(() => {
    return annotations.map((annotation) => {
      const organ = getOrganById(annotation.organId);
      if (!organ) return null;

      const leaderLineEnd = new THREE.Vector3(...annotation.leaderLineEnd);

      const labelCanvas = document.createElement('canvas');
      const labelCtx = labelCanvas.getContext('2d')!;
      labelCanvas.width = 256;
      labelCanvas.height = 64;

      labelCtx.fillStyle = 'rgba(10, 22, 40, 0.9)';
      labelCtx.strokeStyle = selectedAnnotationId === annotation.id ? '#00BFA5' : annotation.color;
      labelCtx.lineWidth = 2;
      labelCtx.beginPath();
      labelCtx.roundRect(4, 4, 248, 56, 8);
      labelCtx.fill();
      labelCtx.stroke();

      labelCtx.fillStyle = '#ffffff';
      labelCtx.font = 'bold 14px "Noto Sans SC", sans-serif';
      labelCtx.textAlign = 'center';
      labelCtx.fillText(annotation.title, 128, 28);

      labelCtx.fillStyle = '#8FA5C2';
      labelCtx.font = '11px "Noto Sans SC", sans-serif';
      labelCtx.fillText(annotation.content.substring(0, 25) + '...', 128, 48);

      const labelTexture = new THREE.CanvasTexture(labelCanvas);
      labelTexture.minFilter = THREE.LinearFilter;
      labelTexture.magFilter = THREE.LinearFilter;

      const anchorPoint = new THREE.Vector3(...annotation.anchorPoint);
      const lineGeometry = new THREE.BufferGeometry().setFromPoints([
        anchorPoint,
        leaderLineEnd
      ]);
      const lineMaterial = new THREE.LineBasicMaterial({
        color: annotation.color,
        transparent: true,
        opacity: 0.8
      });

      return {
        id: annotation.id,
        organId: annotation.organId,
        anchorPoint,
        leaderLineEnd,
        labelTexture,
        lineGeometry,
        lineMaterial,
        color: annotation.color,
        isSelected: selectedAnnotationId === annotation.id
      };
    }).filter(Boolean);
  }, [annotations, selectedAnnotationId]);

  useEffect(() => {
    return () => {
      annotationObjects.forEach((obj) => {
        if (obj) {
          obj.labelTexture.dispose();
          obj.lineGeometry.dispose();
          obj.lineMaterial.dispose();
        }
      });
    };
  }, [annotationObjects]);

  useFrame(({ camera }) => {
    if (groupRef.current) {
      groupRef.current.children.forEach((child, index) => {
        const anno = annotationObjects[index];
        if (!anno) return;

        if (child.type === 'Sprite') {
          const distance = camera.position.distanceTo(child.position);
          const scale = Math.max(0.5, distance * 0.02);
          child.scale.set(4 * scale, 1 * scale, 1);
        }
      });
    }
  });

  if (!showAnnotations) return null;

  return (
    <group ref={groupRef}>
      {annotationObjects.map((anno, index) => {
        if (!anno) return null;

        return (
          <group key={anno.id}>
            {showLeaderLines && (
              <primitive
                object={new THREE.LineSegments(
                  anno.lineGeometry,
                  anno.lineMaterial
                )}
              />
            )}
            <mesh position={anno.anchorPoint}>
              <sphereGeometry args={[1.5, 16, 8]} />
              <meshBasicMaterial color={anno.color} />
            </mesh>
            <sprite position={anno.leaderLineEnd}>
              <spriteMaterial
                map={anno.labelTexture}
                transparent
                depthTest={false}
              />
            </sprite>
          </group>
        );
      })}
    </group>
  );
}
