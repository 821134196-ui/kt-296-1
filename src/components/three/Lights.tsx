import { useMemo } from 'react';
import { useSceneStore } from '../../store';

export function Lights() {
  const shadowsEnabled = useSceneStore((state) => state.shadowsEnabled);

  const lightConfig = useMemo(() => ({
    ambient: { intensity: 0.4, color: '#ffffff' },
    directional: {
      intensity: 1.2,
      color: '#ffffff',
      position: [100, 150, 100] as [number, number, number],
      castShadow: shadowsEnabled
    },
    fill1: {
      intensity: 0.5,
      color: '#87CEEB',
      position: [-100, 80, -80] as [number, number, number]
    },
    fill2: {
      intensity: 0.3,
      color: '#FFE4B5',
      position: [80, -50, -100] as [number, number, number]
    },
    rim: {
      intensity: 0.4,
      color: '#E8DCC4',
      position: [-50, 100, 120] as [number, number, number]
    }
  }), [shadowsEnabled]);

  return (
    <>
      <ambientLight intensity={lightConfig.ambient.intensity} color={lightConfig.ambient.color} />

      <directionalLight
        position={lightConfig.directional.position}
        intensity={lightConfig.directional.intensity}
        color={lightConfig.directional.color}
        castShadow={lightConfig.directional.castShadow}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={500}
        shadow-camera-left={-150}
        shadow-camera-right={150}
        shadow-camera-top={150}
        shadow-camera-bottom={-150}
        shadow-bias={-0.0001}
      />

      <pointLight
        position={lightConfig.fill1.position}
        intensity={lightConfig.fill1.intensity}
        color={lightConfig.fill1.color}
        distance={300}
      />

      <pointLight
        position={lightConfig.fill2.position}
        intensity={lightConfig.fill2.intensity}
        color={lightConfig.fill2.color}
        distance={300}
      />

      <pointLight
        position={lightConfig.rim.position}
        intensity={lightConfig.rim.intensity}
        color={lightConfig.rim.color}
        distance={300}
      />

      <hemisphereLight
        args={['#87CEEB', '#1a1a2e', 0.3]}
        position={[0, 200, 0]}
      />
    </>
  );
}
