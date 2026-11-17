import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SaturnMesh: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const sphereRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.08;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.4, 0.2, 0.35]}>
      {/* Central Pearlescent Glossy Sphere (bright white/silver with clearcoat) */}
      <mesh ref={sphereRef}>
        <sphereGeometry args={[0.82, 64, 64]} />
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.18}
          metalness={0.15}
          clearcoat={1.0}
          clearcoatRoughness={0.08}
          reflectivity={0.95}
        />
      </mesh>

      {/* Saturn Orbital Golden Glass Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[1.32, 0.075, 24, 64]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={0.6}
          roughness={0.1}
          metalness={0.2}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* Secondary Inner Fine Luminous Ring */}
      <mesh rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[1.16, 0.02, 16, 64]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.8}
          roughness={0.1}
          metalness={0.4}
          transparent
          opacity={0.85}
        />
      </mesh>
    </group>
  );
};

export const SaturnOrbCanvas: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => {
  return (
    <div className={`relative flex items-center justify-center pointer-events-none ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 3.2], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 8, 5]} intensity={2.2} color="#ffffff" />
        <pointLight position={[-5, -4, -3]} intensity={1.8} color="#f59e0b" />
        <pointLight position={[3, 3, 2]} intensity={1.4} color="#38bdf8" />
        <SaturnMesh />
      </Canvas>
    </div>
  );
};

export default SaturnOrbCanvas;
