import { useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Lights } from './Lights';
import { HumanBody } from './HumanBody';
import { Controls } from './Controls';
import { ClippingPlanes } from './ClippingPlanes';
import { AnnotationVisuals } from './AnnotationVisuals';
import { useSceneStore, useClippingStore, useAnnotationStore } from '../../store';
import { shareManager, quizManager } from '../../core';

interface SceneProps {
  containerRef: React.RefObject<HTMLDivElement>;
}

function SceneContent({ containerRef }: SceneProps) {
  const { scene, camera, gl } = useThree();
  const backgroundStyle = useSceneStore((state) => state.backgroundStyle);
  const postProcessingEnabled = useSceneStore((state) => state.postProcessingEnabled);
  const shadowsEnabled = useSceneStore((state) => state.shadowsEnabled);
  const showAnnotations = useAnnotationStore((state) => state.showAnnotations);

  useEffect(() => {
    gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    gl.shadowMap.enabled = shadowsEnabled;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
  }, [gl, shadowsEnabled]);

  useEffect(() => {
    const colors: Record<string, THREE.Color> = {
      dark: new THREE.Color('#0A1628'),
      light: new THREE.Color('#F5F7FA'),
      gradient: new THREE.Color('#0A1628')
    };

    if (scene) {
      scene.background = colors[backgroundStyle] || colors.dark;
    }
  }, [backgroundStyle, scene]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        const perspectiveCamera = camera as THREE.PerspectiveCamera;
        perspectiveCamera.aspect = clientWidth / clientHeight;
        perspectiveCamera.updateProjectionMatrix();
        gl.setSize(clientWidth, clientHeight);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, [containerRef, camera, gl]);

  useEffect(() => {
    shareManager.applyURLViewStateIfPresent();
  }, []);

  useEffect(() => {
    return () => {
      quizManager.dispose();
    };
  }, []);

  return (
    <>
      <Lights />
      <gridHelper args={[400, 20, '#1E3A5F', '#0F2744']} position={[0, -0.5, 0]} />
      <axesHelper args={[50]} position={[-180, -0.5, -180]} />
      <HumanBody showLabels={!quizManager.shouldHideOrganNames()} />
      {showAnnotations && <AnnotationVisuals />}
      <ClippingPlanes />
      <Controls containerRef={containerRef} />
    </>
  );
}

export function ThreeScene({ containerRef }: SceneProps) {
  const isLoading = useSceneStore((state) => state.isLoading);
  const loadingProgress = useSceneStore((state) => state.loadingProgress);

  return (
    <div className="relative w-full h-full">
      <Canvas
        camera={{
          position: [0, 50, 350],
          fov: 50,
          near: 0.1,
          far: 1000
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        }}
        dpr={[1, 2]}
      >
        <fog attach="fog" args={['#0A1628', 300, 600]} />
        <SceneContent containerRef={containerRef} />
      </Canvas>

      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-primary-950/80 backdrop-blur-sm z-50">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-500 border-t-accent-500 rounded-full animate-spin mx-auto mb-4" />
            <h3 className="text-white text-lg font-semibold mb-2">加载中...</h3>
            <div className="w-64 h-2 bg-primary-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-300"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
            <p className="text-primary-300 text-sm mt-2">{Math.round(loadingProgress)}%</p>
          </div>
        </div>
      )}
    </div>
  );
}
