import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleFieldProps {
  count?: number;
  color?: string;
  speed?: number;
  interactive?: boolean;
}

export const ParticleField: React.FC<ParticleFieldProps> = ({
  count = 150,
  color = '#10b981',
  speed = 1,
  interactive = true,
}) => {
  const pointsRef = useRef<THREE.Points>(null);

  if (count <= 0) return null;

  const [positions, scales] = useMemo(() => {
    const safeCount = Math.max(1, count);
    const pos = new Float32Array(safeCount * 3);
    const sc = new Float32Array(safeCount);
    for (let i = 0; i < safeCount * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 22;
      pos[i + 1] = (Math.random() - 0.5) * 22;
      pos[i + 2] = (Math.random() - 0.5) * 16;
      sc[i / 3] = Math.random();
    }
    return [pos, sc];
  }, [count]);

  useFrame((state) => {
    if (pointsRef.current) {
      const time = state.clock.getElapsedTime();
      const s = speed || 1;
      pointsRef.current.rotation.y = time * 0.03 * s;
      pointsRef.current.rotation.x = Math.sin(time * 0.02 * s) * 0.1;

      if (interactive) {
        pointsRef.current.rotation.x += (state.pointer.y * 0.15 - pointsRef.current.rotation.x) * 0.04;
        pointsRef.current.rotation.y += (state.pointer.x * 0.15 - pointsRef.current.rotation.y) * 0.04;
      }
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-scale"
          args={[scales, 1]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.065}
        color={color}
        transparent={true}
        opacity={0.7}
        sizeAttenuation={true}
      />
    </points>
  );
};
