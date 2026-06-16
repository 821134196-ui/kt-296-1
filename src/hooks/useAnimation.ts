import { useRef, useEffect, useCallback, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type EasingFunction = (t: number) => number;

const easings: Record<string, EasingFunction> = {
  linear: (t) => t,
  easeIn: (t) => t * t,
  easeOut: (t) => 1 - Math.pow(1 - t, 3),
  easeInOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  elastic: (t) => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
  bounce: (t) => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  }
};

interface AnimationConfig {
  duration: number;
  easing?: keyof typeof easings | EasingFunction;
  delay?: number;
  loop?: boolean;
  yoyo?: boolean;
}

interface UseAnimationResult<T> {
  value: T;
  isPlaying: boolean;
  progress: number;
  play: () => void;
  pause: () => void;
  stop: () => void;
  reset: () => void;
  seek: (progress: number) => void;
}

export function useAnimation<T extends number | number[]>(
  from: T,
  to: T,
  config: AnimationConfig = { duration: 1000 }
): UseAnimationResult<T> {
  const { duration, easing = 'easeOut', delay = 0, loop = false, yoyo = false } = config;

  const [value, setValue] = useState<T>(from);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const startTimeRef = useRef<number | null>(null);
  const pauseTimeRef = useRef<number | null>(null);
  const directionRef = useRef<1 | -1>(1);
  const fromRef = useRef<T>(from);
  const toRef = useRef<T>(to);

  const easingFn = typeof easing === 'string' ? easings[easing] : easing;

  const interpolate = useCallback(
    (start: T, end: T, t: number): T => {
      if (typeof start === 'number' && typeof end === 'number') {
        return (start + (end - start) * t) as T;
      }
      if (Array.isArray(start) && Array.isArray(end)) {
        return start.map((s, i) => s + (end[i] - s) * t) as T;
      }
      return start;
    },
    []
  );

  const play = useCallback(() => {
    if (pauseTimeRef.current !== null) {
      startTimeRef.current = performance.now() - (pauseTimeRef.current - (startTimeRef.current || 0));
      pauseTimeRef.current = null;
    } else {
      startTimeRef.current = performance.now() + delay;
      directionRef.current = 1;
    }
    setIsPlaying(true);
  }, [delay]);

  const pause = useCallback(() => {
    pauseTimeRef.current = performance.now();
    setIsPlaying(false);
  }, []);

  const stop = useCallback(() => {
    startTimeRef.current = null;
    pauseTimeRef.current = null;
    directionRef.current = 1;
    setIsPlaying(false);
    setProgress(0);
    setValue(fromRef.current);
  }, []);

  const reset = useCallback(() => {
    stop();
  }, [stop]);

  const seek = useCallback(
    (newProgress: number) => {
      const clampedProgress = Math.max(0, Math.min(1, newProgress));
      const easedProgress = easingFn(clampedProgress);
      setValue(interpolate(fromRef.current, toRef.current, easedProgress));
      setProgress(clampedProgress);
    },
    [easingFn, interpolate]
  );

  useFrame(() => {
    if (!isPlaying || startTimeRef.current === null) return;

    const now = performance.now();
    const elapsed = now - startTimeRef.current;

    if (elapsed < 0) return;

    let t = elapsed / duration;

    if (t >= 1) {
      if (loop) {
        if (yoyo) {
          directionRef.current = directionRef.current === 1 ? -1 : 1;
          startTimeRef.current = now;
          t = 0;
        } else {
          startTimeRef.current = now;
          t = 0;
        }
      } else {
        t = 1;
        setIsPlaying(false);
      }
    }

    const progressT = directionRef.current === 1 ? t : 1 - t;
    const easedProgress = easingFn(progressT);

    setValue(interpolate(fromRef.current, toRef.current, easedProgress));
    setProgress(progressT);
  });

  useEffect(() => {
    fromRef.current = from;
    toRef.current = to;
  }, [from, to]);

  return {
    value,
    isPlaying,
    progress,
    play,
    pause,
    stop,
    reset,
    seek
  };
}

export function useCameraAnimation() {
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<{
    startPosition: THREE.Vector3;
    startTarget: THREE.Vector3;
    endPosition: THREE.Vector3;
    endTarget: THREE.Vector3;
    startTime: number;
    duration: number;
  } | null>(null);

  const animateTo = useCallback(
    (
      camera: THREE.PerspectiveCamera,
      controls: { target: THREE.Vector3; update: () => void },
      targetPosition: [number, number, number],
      targetLookAt: [number, number, number],
      duration: number = 1000
    ): Promise<void> => {
      return new Promise((resolve) => {
        animationRef.current = {
          startPosition: camera.position.clone(),
          startTarget: controls.target.clone(),
          endPosition: new THREE.Vector3(...targetPosition),
          endTarget: new THREE.Vector3(...targetLookAt),
          startTime: performance.now(),
          duration
        };
        setIsAnimating(true);

        const animate = () => {
          if (!animationRef.current) {
            resolve();
            return;
          }

          const { startPosition, startTarget, endPosition, endTarget, startTime, duration } = animationRef.current;
          const elapsed = performance.now() - startTime;
          const t = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);

          camera.position.lerpVectors(startPosition, endPosition, eased);
          controls.target.lerpVectors(startTarget, endTarget, eased);
          controls.update();

          if (t < 1) {
            requestAnimationFrame(animate);
          } else {
            animationRef.current = null;
            setIsAnimating(false);
            resolve();
          }
        };

        requestAnimationFrame(animate);
      });
    },
    []
  );

  const cancel = useCallback(() => {
    animationRef.current = null;
    setIsAnimating(false);
  }, []);

  return {
    animateTo,
    cancel,
    isAnimating
  };
}
