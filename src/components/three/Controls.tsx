import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useSceneStore, useClippingStore } from '../../store';
import { picker, clippingController } from '../../core';

interface ControlsProps {
  containerRef: React.RefObject<HTMLDivElement>;
}

export function Controls({ containerRef }: ControlsProps) {
  const { camera, scene, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const {
    cameraPosition,
    cameraTarget,
    setCameraPosition,
    setCameraTarget
  } = useSceneStore();
  const { clippingPlanes, clippingEnabled } = useClippingStore();

  useEffect(() => {
    if (!controlsRef.current) return;

    const controls = controlsRef.current;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.enableRotate = true;
    controls.minDistance = 30;
    controls.maxDistance = 600;
    controls.minPolarAngle = 0.1;
    controls.maxPolarAngle = Math.PI - 0.1;
    controls.zoomSpeed = 0.8;
    controls.rotateSpeed = 0.6;
    controls.panSpeed = 0.8;

    controls.target.set(...cameraTarget);
    camera.position.set(...cameraPosition);
    controls.update();

    return () => {
      controls.dispose();
    };
  }, []);

  useEffect(() => {
    if (!controlsRef.current) return;

    const controls = controlsRef.current;
    controls.target.set(...cameraTarget);
    camera.position.set(...cameraPosition);
    controls.update();
  }, [cameraPosition, cameraTarget, camera]);

  useFrame(() => {
    if (controlsRef.current) {
      controlsRef.current.update();

      const pos = camera.position;
      const target = controlsRef.current.target;

      if (
        Math.abs(pos.x - cameraPosition[0]) > 0.1 ||
        Math.abs(pos.y - cameraPosition[1]) > 0.1 ||
        Math.abs(pos.z - cameraPosition[2]) > 0.1 ||
        Math.abs(target.x - cameraTarget[0]) > 0.1 ||
        Math.abs(target.y - cameraTarget[1]) > 0.1 ||
        Math.abs(target.z - cameraTarget[2]) > 0.1
      ) {
        setCameraPosition([pos.x, pos.y, pos.z]);
        setCameraTarget([target.x, target.y, target.z]);
      }
    }
  });

  useEffect(() => {
    if (!containerRef.current || !controlsRef.current) return;

    const container = containerRef.current;

    const handleMouseMove = (e: MouseEvent) => {
      picker.updateMousePosition(e.clientX, e.clientY, container);
      const meshes = scene.children.filter(
        (child) => child.type === 'Mesh' || child.type === 'InstancedMesh' || child.type === 'Group'
      );
      picker.handleHover(camera, meshes);
    };

    const handleClick = (e: MouseEvent) => {
      const meshes = scene.children.filter(
        (child) => child.type === 'Mesh' || child.type === 'InstancedMesh' || child.type === 'Group'
      );
      picker.handleClick(camera, meshes, e as unknown as React.MouseEvent);
    };

    const handleWheel = (e: WheelEvent) => {
      e.stopPropagation();
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('click', handleClick);
    container.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('click', handleClick);
      container.removeEventListener('wheel', handleWheel);
    };
  }, [containerRef, camera, scene]);

  useEffect(() => {
    gl.localClippingEnabled = clippingEnabled;
  }, [clippingEnabled, gl]);

  return (
    <OrbitControls
      ref={controlsRef}
      args={[camera, gl.domElement]}
    />
  );
}
