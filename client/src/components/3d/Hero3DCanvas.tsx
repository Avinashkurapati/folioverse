import React, { Suspense, useState, useEffect } from 'react';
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
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      if (el) setContainerWidth(el.offsetWidth);
    };
    update();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isNarrow = containerWidth < 680;
  const isMobile = containerWidth < 480;
  const isTablet = containerWidth >= 480 && containerWidth < 1024;

  const activeBloom = bloomIntensity ?? 0.8;
  const activeGeomColor = geometryColor || colors.primary;
  const activeParticleColor = particleColor || colors.secondary || colors.glow || '#10b981';

  // Responsive camera and particle density optimizations
  const cameraPosition: [number, number, number] = isNarrow
    ? [0, 0.2, 8.5]
    : isTablet
    ? [0, 0.15, 6.2]
    : [0, 0, 5.5];

  const optimizedParticleCount = isNarrow
    ? Math.min(particleCount, 25)
    : isTablet
    ? Math.min(particleCount, 60)
    : particleCount;

  const isCenteredTheme = theme === 'glassmorphism';
  const targetX = isNarrow ? (isCenteredTheme ? 0 : -1.45) : 0;

  return (
    <div
      ref={containerRef}
      className="sticky top-0 left-0 w-full h-[100dvh] pointer-events-none z-0 -mb-[100dvh] overflow-hidden"
      style={{
        transform: 'translateZ(0)',
        willChange: 'transform',
      }}
    >
      <Canvas
        camera={{ position: cameraPosition, fov: isNarrow ? 48 : 50 }}
        dpr={isMobile ? [1, 1.1] : [1, 1.25]}
        performance={{ min: 0.5 }}
        gl={{
          alpha: true,
          antialias: !isMobile,
          powerPreference: isMobile ? 'default' : 'high-performance',
          depth: true,
          stencil: false,
        }}
      >
        <ambientLight intensity={0.7 * activeBloom} />
        <directionalLight position={[10, 10, 5]} intensity={1.1 * activeBloom} />
        <pointLight position={[-10, -5, -5]} color={colors.accent || '#818cf8'} intensity={1.4 * activeBloom} />
        <pointLight position={[5, 5, 5]} color={activeGeomColor} intensity={2.0 * activeBloom} />

        <Suspense fallback={null}>
          {/* On narrow containers, center the 3D scene smoothly in the background so it never clips or overlaps side content */}
          <group
            position={[targetX, isNarrow ? 0.2 : 0, isNarrow ? -1.0 : 0]}
            scale={isNarrow ? 0.55 : 1}
          >
            <FloatingShapes
              geometryType={geometryType}
              color={activeGeomColor}
              reflectivity={glassReflectivity}
              bloomIntensity={activeBloom}
              wireframe={wireframe}
              speed={speed}
              interactive={interactiveParticles && !isMobile}
              theme={theme}
            />
          </group>

          {optimizedParticleCount > 0 && (
            <ParticleField
              count={optimizedParticleCount}
              color={activeParticleColor}
              speed={speed}
              interactive={interactiveParticles && !isMobile}
            />
          )}
        </Suspense>
      </Canvas>
    </div>
  );
};
