import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { FloatingShapes } from './FloatingShapes';
import { ParticleField } from './ParticleField';
import { ColorPalette, HeroGeometryType } from '../../types';

interface Hero3DCanvasProps {
  colors: ColorPalette;
  geometryType?: HeroGeometryType;
  particleCount?: number;
  interactiveParticles?: boolean;
  bloomIntensity?: number;
  glassReflectivity?: number;
  wireframe?: boolean;
  speed?: number;
  geometryColor?: string;
  particleColor?: string;
  theme?: string;
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({
  colors,
  geometryType = 'torusKnot',
  particleCount = 150,
  interactiveParticles = true,
  bloomIntensity = 0.8,
  glassReflectivity = 0.85,
  wireframe = false,
  speed = 1,
  geometryColor,
  particleColor,
  theme,
}) => {
  const activeBloom = bloomIntensity ?? 0.8;
  const activeGeomColor = geometryColor || colors.primary;
  const activeParticleColor = particleColor || colors.secondary || colors.glow || '#10b981';

  return (
    <div
      className="sticky top-0 left-0 w-full h-screen pointer-events-none z-0 -mb-[100vh] overflow-hidden"
      style={{
        transform: 'translateZ(0)',
        willChange: 'transform',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 50 }}
        dpr={[1, 1.25]}
        performance={{ min: 0.5 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          depth: true,
          stencil: false,
        }}
      >
        <ambientLight intensity={0.7 * activeBloom} />
        <directionalLight position={[10, 10, 5]} intensity={1.1 * activeBloom} />
        <pointLight position={[-10, -5, -5]} color={colors.accent || '#818cf8'} intensity={1.4 * activeBloom} />
        <pointLight position={[5, 5, 5]} color={activeGeomColor} intensity={2.0 * activeBloom} />

        <Suspense fallback={null}>
          <FloatingShapes
            geometryType={geometryType}
            color={activeGeomColor}
            reflectivity={glassReflectivity}
            bloomIntensity={activeBloom}
            wireframe={wireframe}
            speed={speed}
            interactive={interactiveParticles}
            theme={theme}
          />
          {particleCount > 0 && (
            <ParticleField
              count={particleCount}
              color={activeParticleColor}
              speed={speed}
              interactive={interactiveParticles}
            />
          )}
        </Suspense>
      </Canvas>
    </div>
  );
};
