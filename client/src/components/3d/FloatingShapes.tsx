import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HeroGeometryType } from '../../types';

interface FloatingShapesProps {
  geometryType?: HeroGeometryType;
  color: string;
  reflectivity?: number;
  bloomIntensity?: number;
  wireframe?: boolean;
  speed?: number;
  interactive?: boolean;
  theme?: string;
}

// ============================================================================
// 1. MIDNIGHT ORBITAL ECLIPSE 3D SCENE (Celestial Sapphire Frosted Glass Sphere & Radiant Cyan Corona Arc)
// ============================================================================
const MidnightOrbitalEclipse3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const coronaRef = useRef<THREE.Mesh>(null);
  const orbit1Ref = useRef<THREE.Mesh>(null);
  const orbit2Ref = useRef<THREE.Mesh>(null);
  const sphereRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.4) * 0.07;
      groupRef.current.rotation.y = time * 0.06;
    }
    if (coronaRef.current) {
      coronaRef.current.rotation.z = time * 0.12;
    }
    if (orbit1Ref.current) {
      orbit1Ref.current.rotation.x = Math.PI / 3 + Math.sin(time * 0.3) * 0.1;
      orbit1Ref.current.rotation.y = time * 0.18;
    }
    if (orbit2Ref.current) {
      orbit2Ref.current.rotation.x = -Math.PI / 4 + Math.cos(time * 0.25) * 0.08;
      orbit2Ref.current.rotation.z = -time * 0.14;
    }
    if (sphereRef.current) {
      sphereRef.current.rotation.y = time * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={[1.4, 0, -0.2]}>
      {/* Nocturnal Deep Oceanic Cyan & Blue Lights */}
      <ambientLight color="#070b1e" intensity={1.5} />
      <pointLight position={[0, 0, 0]} color="#00f0ff" intensity={5.0} distance={8} />
      <pointLight position={[2, 1, 2]} color="#38bdf8" intensity={3.0} distance={6} />
      <pointLight position={[-2, -1, -2]} color="#1e40af" intensity={2.5} distance={6} />

      {/* Radiant Electric Cyan Eclipse Corona Rim Arc */}
      <mesh ref={coronaRef} position={[0, 0, -0.1]}>
        <torusGeometry args={[1.56, 0.042, 24, 128, Math.PI * 1.4]} />
        <meshStandardMaterial
          color="#00f0ff"
          emissive="#00f0ff"
          emissiveIntensity={1.8}
          roughness={0.1}
          metalness={0.4}
        />
      </mesh>

      {/* Large Dark Frosted Sapphire Celestial Glass Sphere */}
      <mesh ref={sphereRef} castShadow receiveShadow>
        <sphereGeometry args={[1.5, 64, 64]} />
        <meshPhysicalMaterial
          color="#1e3a8a"
          roughness={0.08}
          metalness={0.12}
          transmission={0.92}
          ior={1.56}
          thickness={2.8}
          transparent={true}
          opacity={0.88}
          clearcoat={1.0}
          clearcoatRoughness={0.04}
        />
      </mesh>

      {/* Dual Inclined Translucent Glass Orbital Rings */}
      <mesh ref={orbit1Ref}>
        <torusGeometry args={[2.4, 0.026, 16, 120]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={0.6}
          roughness={0.15}
          metalness={0.7}
        />
      </mesh>
      <mesh ref={orbit2Ref}>
        <torusGeometry args={[2.75, 0.02, 16, 120]} />
        <meshStandardMaterial
          color="#60a5fa"
          emissive="#60a5fa"
          emissiveIntensity={0.5}
          roughness={0.2}
          metalness={0.6}
        />
      </mesh>

      {/* Distant Starlight Cyan Glow Spheres */}
      {[
        { pos: [-1.8, 1.4, -0.6], scale: 0.08 },
        { pos: [1.9, -1.2, 0.4], scale: 0.06 },
        { pos: [-1.2, -1.6, 0.8], scale: 0.07 },
        { pos: [1.6, 1.6, -0.4], scale: 0.09 },
      ].map((star, idx) => (
        <mesh key={idx} position={star.pos as [number, number, number]}>
          <sphereGeometry args={[star.scale, 16, 16]} />
          <meshBasicMaterial color="#00f0ff" />
        </mesh>
      ))}
    </group>
  );
};

// ============================================================================
// 2. OBSIDIAN CRYSTAL 3D SCENE (Matching Image 2 Bottom: Liquid Faceted Black Crystals)
// ============================================================================
const ObsidianCrystal3D: React.FC = () => {
  const crystalGroupRef = useRef<THREE.Group>(null);
  const rock1Ref = useRef<THREE.Mesh>(null);
  const rock2Ref = useRef<THREE.Mesh>(null);
  const rock3Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (crystalGroupRef.current) {
      crystalGroupRef.current.position.y = Math.sin(time * 0.4) * 0.1;
    }
    if (rock1Ref.current) {
      rock1Ref.current.rotation.x = time * 0.08;
      rock1Ref.current.rotation.y = time * 0.1;
    }
    if (rock2Ref.current) {
      rock2Ref.current.rotation.y = -time * 0.12;
      rock2Ref.current.rotation.z = time * 0.06;
    }
    if (rock3Ref.current) {
      rock3Ref.current.rotation.x = -time * 0.07;
      rock3Ref.current.rotation.y = time * 0.09;
    }
  });

  const obsidianMaterial = (
    <meshPhysicalMaterial
      color="#0b0b10"
      roughness={0.07}
      metalness={0.92}
      clearcoat={1.0}
      clearcoatRoughness={0.03}
      reflectivity={1.0}
      flatShading={true}
    />
  );

  return (
    <group ref={crystalGroupRef}>
      {/* Dramatic Specular Rim Lights */}
      <directionalLight position={[6, 8, 4]} intensity={3.0} />
      <pointLight position={[-4, 3, 1]} color="#8b5cf6" intensity={2.5} distance={8} />
      <pointLight position={[5, -3, 0]} color="#3b82f6" intensity={2.2} distance={7} />

      {/* Large Primary Obsidian Crystal */}
      <mesh ref={rock1Ref} position={[1.6, 0.3, -0.6]} scale={[1.8, 1.8, 1.8]} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        {obsidianMaterial}
      </mesh>

      {/* Upper Left Faceted Crystal Block */}
      <mesh ref={rock2Ref} position={[-1.7, 1.3, -1.0]} scale={[1.4, 1.4, 1.4]}>
        <dodecahedronGeometry args={[1, 0]} />
        {obsidianMaterial}
      </mesh>

      {/* Lower Center Crystal Block */}
      <mesh ref={rock3Ref} position={[0.2, -1.5, -0.6]} scale={[1.5, 1.5, 1.5]}>
        <icosahedronGeometry args={[1, 0]} />
        {obsidianMaterial}
      </mesh>

      {/* Far Right Specular Crystal */}
      <mesh position={[2.8, -1.1, -1.2]} scale={[1.1, 1.1, 1.1]} rotation={[0.4, 0.2, 0.8]}>
        <octahedronGeometry args={[1, 0]} />
        {obsidianMaterial}
      </mesh>

      {/* Far Left Ambient Crystal */}
      <mesh position={[-2.6, -0.7, -0.8]} scale={[1.2, 1.2, 1.2]} rotation={[-0.3, 0.5, 0.2]}>
        <dodecahedronGeometry args={[1, 0]} />
        {obsidianMaterial}
      </mesh>
    </group>
  );
};

// ============================================================================
// 3. ROYAL VIOLET HELIX NEXUS 3D SCENE (Intertwined Royal Glass Helix & Faceted Amethyst Gemstones)
// ============================================================================
const RoyalVioletHelixNexus3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const vortex1Ref = useRef<THREE.Mesh>(null);
  const vortex2Ref = useRef<THREE.Mesh>(null);
  const crystal1Ref = useRef<THREE.Mesh>(null);
  const crystal2Ref = useRef<THREE.Mesh>(null);
  const crystal3Ref = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.4) * 0.08;
    }
    if (vortex1Ref.current) {
      vortex1Ref.current.rotation.x = Math.PI / 3 + Math.sin(time * 0.3) * 0.15;
      vortex1Ref.current.rotation.y = time * 0.22;
    }
    if (vortex2Ref.current) {
      vortex2Ref.current.rotation.x = -Math.PI / 3 + Math.cos(time * 0.25) * 0.12;
      vortex2Ref.current.rotation.y = -time * 0.18;
    }
    if (crystal1Ref.current) {
      crystal1Ref.current.rotation.x = time * 0.3;
      crystal1Ref.current.rotation.y = time * 0.4;
      crystal1Ref.current.position.y = 1.1 + Math.sin(time * 0.8) * 0.1;
    }
    if (crystal2Ref.current) {
      crystal2Ref.current.rotation.y = -time * 0.35;
      crystal2Ref.current.rotation.z = time * 0.25;
      crystal2Ref.current.position.y = -1.0 + Math.cos(time * 0.7) * 0.1;
    }
    if (crystal3Ref.current) {
      crystal3Ref.current.rotation.x = -time * 0.25;
      crystal3Ref.current.rotation.z = -time * 0.3;
      crystal3Ref.current.position.x = -1.4 + Math.sin(time * 0.6) * 0.08;
    }
    if (coreRef.current) {
      const s = 1.0 + Math.sin(time * 1.3) * 0.07;
      coreRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group ref={groupRef} position={[1.4, 0, 0]}>
      {/* Royal Ultraviolet & Lavender Lighting */}
      <ambientLight color="#130c2e" intensity={1.5} />
      <pointLight position={[0, 0, 0]} color="#a855f7" intensity={5.0} distance={8} />
      <pointLight position={[2, 1, 2]} color="#c084fc" intensity={3.5} distance={6} />
      <pointLight position={[-2, -1, 1]} color="#6d28d9" intensity={2.5} distance={6} />

      {/* Central Radiant Ultraviolet Core Orb */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.36, 32, 32]} />
        <meshBasicMaterial color="#c084fc" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.6, 24, 24]} />
        <meshBasicMaterial color="#7c3aed" transparent opacity={0.3} />
      </mesh>

      {/* Outer Vortex 1: Translucent Royal Violet Möbius Ring */}
      <mesh ref={vortex1Ref} castShadow>
        <torusGeometry args={[1.7, 0.22, 24, 80]} />
        <meshPhysicalMaterial
          color="#7c3aed"
          roughness={0.1}
          metalness={0.12}
          transmission={0.85}
          ior={1.54}
          thickness={1.8}
          transparent={true}
          opacity={0.85}
          clearcoat={1.0}
          clearcoatRoughness={0.06}
        />
      </mesh>

      {/* Inner Vortex 2: Intertwined Lavender Glass Ring */}
      <mesh ref={vortex2Ref} castShadow>
        <torusGeometry args={[1.35, 0.16, 24, 64]} />
        <meshPhysicalMaterial
          color="#a855f7"
          roughness={0.12}
          metalness={0.1}
          transmission={0.88}
          ior={1.52}
          thickness={1.5}
          transparent={true}
          opacity={0.82}
          clearcoat={0.9}
        />
      </mesh>

      {/* Faceted Amethyst Gemstone 1 (Octahedron, Top-Right) */}
      <mesh ref={crystal1Ref} position={[1.2, 1.1, 0.4]}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshPhysicalMaterial
          color="#c084fc"
          roughness={0.08}
          metalness={0.15}
          transmission={0.88}
          ior={1.62}
          thickness={1.2}
          clearcoat={1.0}
          flatShading={true}
        />
      </mesh>

      {/* Faceted Amethyst Gemstone 2 (Icosahedron, Bottom-Right) */}
      <mesh ref={crystal2Ref} position={[0.9, -1.0, 0.3]}>
        <icosahedronGeometry args={[0.38, 0]} />
        <meshPhysicalMaterial
          color="#8b5cf6"
          roughness={0.1}
          metalness={0.2}
          transmission={0.86}
          ior={1.6}
          thickness={1.1}
          clearcoat={0.95}
          flatShading={true}
        />
      </mesh>

      {/* Faceted Amethyst Gemstone 3 (Octahedron, Left) */}
      <mesh ref={crystal3Ref} position={[-1.4, 0.1, -0.3]}>
        <octahedronGeometry args={[0.32, 0]} />
        <meshPhysicalMaterial
          color="#a78bfa"
          roughness={0.09}
          metalness={0.18}
          transmission={0.9}
          ior={1.6}
          thickness={1.0}
          clearcoat={1.0}
          flatShading={true}
        />
      </mesh>

      {/* Orbiting Pearlescent Lavender Satellite Beads */}
      {[
        { pos: [1.6, 0.3, -0.7], scale: 0.1 },
        { pos: [-1.2, 1.2, 0.6], scale: 0.08 },
        { pos: [-0.6, -1.4, -0.4], scale: 0.11 },
      ].map((pearl, idx) => (
        <mesh key={idx} position={pearl.pos as [number, number, number]}>
          <sphereGeometry args={[pearl.scale, 20, 20]} />
          <meshPhysicalMaterial color="#ddd6fe" roughness={0.2} metalness={0.4} clearcoat={1.0} />
        </mesh>
      ))}
    </group>
  );
};

// ============================================================================
// 4. GLASSMORPHISM 3D SCENE (Matching Image: 3 Parallel Iridescent Glass Ribbons)
// ============================================================================
const GlassmorphismRibbons3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);

  // Generate 3D ribbon curve & geometry
  const ribbonGeometry = useMemo(() => {
    const centerPoints = [
      new THREE.Vector3(-4.2, 2.6, -0.4),
      new THREE.Vector3(-3.0, 1.6, -0.1),
      new THREE.Vector3(-1.6, 1.7, -0.5),
      new THREE.Vector3(0.0, 1.6, -0.8),
      new THREE.Vector3(1.4, 1.2, -0.5),
      new THREE.Vector3(2.3, 0.4, 0.0),
      new THREE.Vector3(2.8, -0.8, 0.3),
      new THREE.Vector3(3.3, -2.0, 0.6),
      new THREE.Vector3(3.9, -3.2, 0.9),
    ];

    const curve = new THREE.CatmullRomCurve3(centerPoints, false, 'catmullrom', 0.5);
    const tubularSegments = 140;
    const frames = curve.computeFrenetFrames(tubularSegments, false);

    const ribbonWidth = 0.38;
    const ribbonThickness = 0.06;

    const vertices: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= tubularSegments; i++) {
      const t = i / tubularSegments;
      const pt = curve.getPointAt(t);
      const N = frames.normals[i];
      const B = frames.binormals[i];

      const corners = [
        new THREE.Vector3().copy(pt).addScaledVector(N, -ribbonWidth / 2).addScaledVector(B, -ribbonThickness / 2),
        new THREE.Vector3().copy(pt).addScaledVector(N, ribbonWidth / 2).addScaledVector(B, -ribbonThickness / 2),
        new THREE.Vector3().copy(pt).addScaledVector(N, ribbonWidth / 2).addScaledVector(B, ribbonThickness / 2),
        new THREE.Vector3().copy(pt).addScaledVector(N, -ribbonWidth / 2).addScaledVector(B, ribbonThickness / 2),
      ];

      for (let c = 0; c < 4; c++) {
        vertices.push(corners[c].x, corners[c].y, corners[c].z);
        uvs.push(t, c / 4);
      }
    }

    for (let i = 0; i < tubularSegments; i++) {
      for (let j = 0; j < 4; j++) {
        const nextJ = (j + 1) % 4;
        const a = i * 4 + j;
        const b = (i + 1) * 4 + j;
        const c = (i + 1) * 4 + nextJ;
        const d = i * 4 + nextJ;

        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.4) * 0.08;
      groupRef.current.position.x = Math.cos(time * 0.3) * 0.05;
      groupRef.current.rotation.z = Math.sin(time * 0.25) * 0.02;
    }
  });

  const glassMaterial = (tint: string = '#e0f2fe') => (
    <meshPhysicalMaterial
      color={tint}
      roughness={0.03}
      metalness={0.05}
      transmission={0.96}
      ior={1.52}
      thickness={1.6}
      transparent={true}
      opacity={0.88}
      clearcoat={1.0}
      clearcoatRoughness={0.02}
      reflectivity={0.95}
      side={THREE.DoubleSide}
    />
  );

  return (
    <group ref={groupRef} position={[0, 0, -0.4]}>
      {/* Studio Lighting producing iridescent highlights */}
      <ambientLight intensity={0.95} color="#e0ecfb" />
      <directionalLight position={[0, 6, 4]} intensity={2.2} color="#ffffff" />
      {/* Cyan caustic rim light */}
      <pointLight position={[-4, 3, 2]} color="#38bdf8" intensity={3.0} distance={14} />
      {/* Magenta/violet caustic rim light */}
      <pointLight position={[5, -2, 3]} color="#f472b6" intensity={2.6} distance={14} />
      {/* Periwinkle under-fill light */}
      <pointLight position={[0, -4, 2]} color="#93c5fd" intensity={1.8} distance={12} />

      {/* Ribbon 1: Front / Rightmost */}
      <mesh geometry={ribbonGeometry} position={[0.32, -0.08, 0.22]} castShadow receiveShadow>
        {glassMaterial('#e0f2fe')}
      </mesh>

      {/* Ribbon 2: Center */}
      <mesh geometry={ribbonGeometry} position={[0, 0, 0]} castShadow receiveShadow>
        {glassMaterial('#dbeafe')}
      </mesh>

      {/* Ribbon 3: Back / Leftmost */}
      <mesh geometry={ribbonGeometry} position={[-0.32, 0.08, -0.22]} castShadow receiveShadow>
        {glassMaterial('#ede9fe')}
      </mesh>
    </group>
  );
};

// ============================================================================
// 5. CREATIVE CREATOR 3D SCENE (Matching Image: Jenny Wilson Personal Creator)
// ============================================================================
const CreativeCreator3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const yellowDiscRef = useRef<THREE.Mesh>(null);
  const purpleArcRef = useRef<THREE.Mesh>(null);
  const accentPearlRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.5) * 0.08;
      groupRef.current.rotation.y = Math.sin(time * 0.3) * 0.05;
    }
    if (yellowDiscRef.current) {
      yellowDiscRef.current.rotation.z = time * 0.08;
    }
    if (purpleArcRef.current) {
      purpleArcRef.current.rotation.z = -time * 0.06;
    }
    if (accentPearlRef.current) {
      accentPearlRef.current.position.y = 1.45 + Math.sin(time * 0.8) * 0.1;
    }
  });

  // 6x8 Dotted Grid matrix coordinates matching the background of Jenny Wilson's portrait
  const gridDots = useMemo(() => {
    const dots: [number, number, number][] = [];
    const rows = 8;
    const cols = 6;
    const startX = -1.6;
    const startY = -0.5;
    const step = 0.22;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dots.push([startX + c * step, startY + r * step, -0.6]);
      }
    }
    return dots;
  }, []);

  return (
    <group ref={groupRef} position={[1.6, -0.1, 0]}>
      {/* Studio Directional and Ambient Lights */}
      <directionalLight position={[4, 6, 5]} intensity={2.5} color="#ffffff" />
      <directionalLight position={[-4, 2, 3]} intensity={1.4} color="#fef3c7" />
      <ambientLight intensity={0.8} color="#ffffff" />

      {/* 1. 3D Dotted Grid Matrix behind avatar */}
      <group>
        {gridDots.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.024, 12, 12]} />
            <meshStandardMaterial color="#475569" roughness={0.3} metalness={0.2} />
          </mesh>
        ))}
      </group>

      {/* 2. 3D Sunshine Yellow Disc at Bottom-Left of Portrait */}
      <mesh
        ref={yellowDiscRef}
        position={[-0.55, -0.75, 0.15]}
        rotation={[0.2, -0.15, 0]}
        castShadow
      >
        <cylinderGeometry args={[1.35, 1.35, 0.22, 64]} />
        <meshPhysicalMaterial
          color="#fbbf24"
          roughness={0.18}
          metalness={0.08}
          clearcoat={0.9}
          clearcoatRoughness={0.06}
        />
      </mesh>

      {/* 3. 3D Royal Purple Crescent Wedge / Arc along Bottom-Right */}
      <mesh
        ref={purpleArcRef}
        position={[0.7, -0.45, 0.25]}
        rotation={[0.15, 0.25, -0.45]}
        castShadow
      >
        <torusGeometry args={[1.25, 0.36, 24, 64, Math.PI * 0.92]} />
        <meshPhysicalMaterial
          color="#7c3aed"
          roughness={0.16}
          metalness={0.15}
          clearcoat={0.95}
          clearcoatRoughness={0.05}
        />
      </mesh>

      {/* 4. Floating Yellow Crescent Accent at Top-Left */}
      <mesh position={[-0.85, 1.35, 0.2]} rotation={[0, 0, 0.4]}>
        <torusGeometry args={[0.32, 0.07, 16, 32, Math.PI * 1.2]} />
        <meshPhysicalMaterial color="#fbbf24" roughness={0.2} clearcoat={0.8} />
      </mesh>

      {/* 5. Floating Dark Accent Pearl at Top-Right */}
      <mesh ref={accentPearlRef} position={[1.85, 1.45, 0.2]}>
        <sphereGeometry args={[0.15, 24, 24]} />
        <meshPhysicalMaterial color="#1e293b" roughness={0.15} metalness={0.8} clearcoat={1.0} />
      </mesh>

      {/* 6. Coral-to-Pink Floating Orb */}
      <mesh position={[1.2, -1.2, 0.4]}>
        <sphereGeometry args={[0.28, 24, 24]} />
        <meshPhysicalMaterial color="#f43f5e" roughness={0.15} metalness={0.1} clearcoat={0.9} />
      </mesh>
    </group>
  );
};

// ============================================================================
// 6. NEOMORPHISM MOUNTAIN 3D SCENE (Matching User Reference Image: Sunset Mountain Range, Warm Peach Sky & Floating Soft Clay Knobs)
// ============================================================================
const NeomorphismMountain3D: React.FC = () => {
  const sceneGroupRef = useRef<THREE.Group>(null);
  const sunOrbRef = useRef<THREE.Mesh>(null);
  const knobTopRef = useRef<THREE.Group>(null);
  const knobRightRef = useRef<THREE.Group>(null);
  const dialNavyRef = useRef<THREE.Group>(null);
  const portholeRef = useRef<THREE.Mesh>(null);
  const mistParticlesRef = useRef<THREE.Points>(null);

  // Generate subtle drifting peach/mist particles
  const particlePositions = useMemo(() => {
    const count = 70;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = Math.random() * 6 - 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    }
    return positions;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (sceneGroupRef.current) {
      // Gentle breathing camera/scene parallax
      sceneGroupRef.current.position.y = Math.sin(time * 0.4) * 0.08;
    }
    if (knobTopRef.current) {
      // Bobbing terracotta knob "0"
      knobTopRef.current.position.y = 1.35 + Math.sin(time * 0.8) * 0.1;
      knobTopRef.current.rotation.z = time * 0.08;
    }
    if (knobRightRef.current) {
      // Bobbing terracotta knob "28"
      knobRightRef.current.position.y = 1.1 + Math.cos(time * 0.7) * 0.09;
      knobRightRef.current.rotation.y = time * 0.12;
    }
    if (dialNavyRef.current) {
      // Floating slate navy circular widget
      dialNavyRef.current.position.y = -0.65 + Math.sin(time * 0.6) * 0.07;
      dialNavyRef.current.rotation.z = Math.sin(time * 0.3) * 0.05;
    }
    if (portholeRef.current) {
      // Floating warm clay porthole frame
      portholeRef.current.rotation.z = time * 0.05;
    }
    if (sunOrbRef.current) {
      // Gentle sun pulse
      const s = 1.0 + Math.sin(time * 0.9) * 0.03;
      sunOrbRef.current.scale.set(s, s, s);
    }
    if (mistParticlesRef.current) {
      mistParticlesRef.current.rotation.y = time * 0.02;
    }
  });

  return (
    <group ref={sceneGroupRef} position={[0.2, 0, 0]}>
      {/* 1. WARM SUNSET LIGHTING RIG */}
      {/* Golden-peach directional sunlight casting facet contrast */}
      <directionalLight
        position={[4, 5, 2]}
        color="#ffc79e"
        intensity={2.8}
        castShadow
      />
      {/* Ambient peach horizon bounce */}
      <ambientLight color="#fbf0e6" intensity={1.2} />
      {/* Cool slate sky fill light from left */}
      <pointLight position={[-6, 3, 2]} color="#93a8c2" intensity={1.6} distance={15} />
      {/* Warm terracotta rim light from bottom */}
      <pointLight position={[2, -4, 3]} color="#df8c66" intensity={1.8} distance={10} />

      {/* 2. GLOWING SUNSET SUN ORB */}
      <group position={[0.6, 1.4, -3.2]}>
        {/* Core Sun */}
        <mesh ref={sunOrbRef}>
          <sphereGeometry args={[0.55, 32, 32]} />
          <meshBasicMaterial color="#fff4eb" />
        </mesh>
        {/* Warm Golden Corona Glow */}
        <mesh scale={[1.35, 1.35, 1.35]}>
          <sphereGeometry args={[0.55, 32, 32]} />
          <meshBasicMaterial color="#fca772" transparent opacity={0.38} />
        </mesh>
        {/* Distant Aura Ring */}
        <mesh scale={[2.0, 2.0, 2.0]}>
          <sphereGeometry args={[0.55, 24, 24]} />
          <meshBasicMaterial color="#f7cfb2" transparent opacity={0.18} />
        </mesh>
        {/* Point light in sun */}
        <pointLight color="#ffd2ad" intensity={4.5} distance={14} />
      </group>

      {/* 3. 3D FACETED MOUNTAIN RANGE (Low-poly faceted peaks matching image) */}
      <group position={[0, -0.6, -1.2]}>
        {/* A. Main Central Majestic Peak */}
        <group position={[0.4, 0.2, -1.0]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[1.75, 3.4, 7, 2]} />
            <meshStandardMaterial
              color="#df9d7e"
              roughness={0.65}
              metalness={0.05}
              flatShading={true}
            />
          </mesh>
          {/* Snow Cap on Central Peak */}
          <mesh position={[0, 1.05, 0]}>
            <coneGeometry args={[0.65, 1.3, 7]} />
            <meshStandardMaterial
              color="#ffffff"
              roughness={0.3}
              metalness={0.05}
              flatShading={true}
            />
          </mesh>
        </group>

        {/* B. Secondary Mountain Peak (Left) */}
        <group position={[-1.6, -0.25, -0.7]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[1.35, 2.7, 6, 2]} />
            <meshStandardMaterial
              color="#cfa28a"
              roughness={0.7}
              metalness={0.05}
              flatShading={true}
            />
          </mesh>
          {/* Snow Cap on Left Peak */}
          <mesh position={[0, 0.85, 0]}>
            <coneGeometry args={[0.5, 1.0, 6]} />
            <meshStandardMaterial
              color="#ffffff"
              roughness={0.3}
              metalness={0.05}
              flatShading={true}
            />
          </mesh>
        </group>

        {/* C. Distant Misty Peak (Far Left Backdrop) */}
        <group position={[-0.6, 0.4, -2.4]}>
          <mesh>
            <coneGeometry args={[2.1, 4.2, 7, 1]} />
            <meshStandardMaterial
              color="#e6bfab"
              roughness={0.8}
              transparent
              opacity={0.85}
              flatShading={true}
            />
          </mesh>
          <mesh position={[0, 1.3, 0]}>
            <coneGeometry args={[0.7, 1.6, 7]} />
            <meshStandardMaterial
              color="#ffffff"
              roughness={0.4}
              transparent
              opacity={0.88}
              flatShading={true}
            />
          </mesh>
        </group>

        {/* D. Right Fore Peak */}
        <group position={[1.8, -0.45, -0.5]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[1.1, 2.2, 6, 2]} />
            <meshStandardMaterial
              color="#dca58c"
              roughness={0.65}
              metalness={0.05}
              flatShading={true}
            />
          </mesh>
          <mesh position={[0, 0.7, 0]}>
            <coneGeometry args={[0.42, 0.8, 6]} />
            <meshStandardMaterial
              color="#ffffff"
              roughness={0.3}
              flatShading={true}
            />
          </mesh>
        </group>

        {/* E. Soft Rolling Foothill Base */}
        <mesh position={[0, -1.4, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 6, 16, 12]} />
          <meshStandardMaterial
            color="#f7ede4"
            roughness={0.85}
            metalness={0.02}
          />
        </mesh>

        {/* F. Stylized Low-Poly Pine Trees Cluster along foothills */}
        {[
          { pos: [-1.9, -1.0, 0.2], scale: 0.38 },
          { pos: [-1.6, -1.05, 0.35], scale: 0.48 },
          { pos: [-1.3, -1.15, 0.4], scale: 0.32 },
          { pos: [-1.0, -1.2, 0.5], scale: 0.42 },
          { pos: [1.2, -1.25, 0.4], scale: 0.36 },
          { pos: [1.5, -1.2, 0.3], scale: 0.44 },
        ].map((tree, idx) => (
          <group key={idx} position={tree.pos as [number, number, number]} scale={[tree.scale, tree.scale, tree.scale]}>
            {/* Trunk */}
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry args={[0.08, 0.1, 0.6, 6]} />
              <meshStandardMaterial color="#4a3e36" roughness={0.9} />
            </mesh>
            {/* Foliage Tiers */}
            <mesh position={[0, 0.7, 0]}>
              <coneGeometry args={[0.55, 0.7, 6]} />
              <meshStandardMaterial color="#2d3b36" roughness={0.8} flatShading />
            </mesh>
            <mesh position={[0, 1.1, 0]}>
              <coneGeometry args={[0.42, 0.6, 6]} />
              <meshStandardMaterial color="#354540" roughness={0.8} flatShading />
            </mesh>
            <mesh position={[0, 1.45, 0]}>
              <coneGeometry args={[0.28, 0.5, 6]} />
              <meshStandardMaterial color="#3d4f49" roughness={0.8} flatShading />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. FLOATING NEUMORPHIC 3D CLAY ELEMENTS (Matching image dials & knobs) */}
      {/* A. Top-Left Terracotta Knob "0" */}
      <group ref={knobTopRef} position={[-1.85, 1.35, 0.4]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.18, 48]} />
          <meshPhysicalMaterial
            color="#df8c66"
            roughness={0.28}
            metalness={0.08}
            clearcoat={0.4}
            clearcoatRoughness={0.15}
          />
        </mesh>
        {/* Soft Bevel Ring */}
        <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.4, 0.02, 16, 48]} />
          <meshStandardMaterial color="#f0ab8d" roughness={0.3} />
        </mesh>
      </group>

      {/* B. Top-Right Terracotta Knob "28" */}
      <group ref={knobRightRef} position={[1.75, 1.1, 0.35]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.52, 0.52, 0.22, 48]} />
          <meshPhysicalMaterial
            color="#e29470"
            roughness={0.28}
            metalness={0.08}
            clearcoat={0.4}
            clearcoatRoughness={0.15}
          />
        </mesh>
        {/* Inner Indicator Disc */}
        <mesh position={[0, 0.115, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.28, 0.34, 32]} />
          <meshBasicMaterial color="#f9cfbe" />
        </mesh>
      </group>

      {/* C. Deep Slate Navy Circular Widget ("9000 48s" high-contrast dial) */}
      <group ref={dialNavyRef} position={[-1.8, -0.65, 0.45]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.62, 0.62, 0.14, 48]} />
          <meshPhysicalMaterial
            color="#223142"
            roughness={0.22}
            metalness={0.15}
            clearcoat={0.5}
          />
        </mesh>
        {/* Warm Terracotta Progress Arc */}
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0.6]}>
          <ringGeometry args={[0.48, 0.55, 32, 1, 0, Math.PI * 1.35]} />
          <meshBasicMaterial color="#df8c66" />
        </mesh>
        {/* Small White Center Pill */}
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.06, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* D. Circular Extruded Neumorphic Porthole Ring (Framing Right View) */}
      <mesh
        ref={portholeRef}
        position={[1.5, -0.4, 0.2]}
        rotation={[0.15, -0.2, 0]}
        castShadow
      >
        <torusGeometry args={[1.15, 0.12, 24, 64]} />
        <meshPhysicalMaterial
          color="#faf7f2"
          roughness={0.32}
          metalness={0.05}
          clearcoat={0.35}
        />
      </mesh>

      {/* E. Subtle Drifting Peach Sunset Particles */}
      <points ref={mistParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.055}
          color="#fca876"
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};

// ============================================================================
// 7. PURE SOFT CLAY INFOGRAPHIC 3D SCENE (Matching media_1789279457666.png)
// Kinetic 3D Stepped Horizontal Porcelain Pills, Circular Clay Token Buttons & Studio Lighting
// ============================================================================
const PureClayInfographic3D: React.FC = () => {
  const rootGroupRef = useRef<THREE.Group>(null);
  const pillRefs = useRef<(THREE.Group | null)[]>([]);
  const buttonRefs = useRef<(THREE.Group | null)[]>([]);
  const spineRef = useRef<THREE.Mesh>(null);

  // 4 Infographic Rows Configuration matching reference image
  const pillConfigs = useMemo(() => [
    { y: 1.45, x: 0.95, z: -0.35, len: 2.3, radius: 0.36 },
    { y: 0.50, x: 1.15, z: -0.15, len: 2.5, radius: 0.36 },
    { y: -0.45, x: 0.90, z: 0.05, len: 2.3, radius: 0.36 },
    { y: -1.40, x: 1.10, z: 0.25, len: 2.5, radius: 0.36 },
  ], []);

  const buttonConfigs = useMemo(() => [
    { y: 1.45, x: -1.45, z: 0.15, type: 'arrow' },
    { y: 0.50, x: -1.35, z: 0.30, type: 'chart' },
    { y: -0.45, x: -1.50, z: 0.20, type: 'doc' },
    { y: -1.40, x: -1.38, z: 0.35, type: 'menu' },
  ], []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (rootGroupRef.current) {
      // Gentle breathing parallax
      rootGroupRef.current.position.y = Math.sin(time * 0.4) * 0.06;
      rootGroupRef.current.rotation.y = Math.sin(time * 0.25) * 0.04;
    }

    // Kinetic ripple wave across horizontal pill capsules
    pillRefs.current.forEach((ref, idx) => {
      if (ref) {
        ref.position.y = pillConfigs[idx].y + Math.sin(time * 0.85 + idx * 0.65) * 0.07;
        ref.rotation.z = Math.sin(time * 0.6 + idx * 0.5) * 0.025;
        ref.position.z = pillConfigs[idx].z + Math.cos(time * 0.7 + idx * 0.6) * 0.04;
      }
    });

    // Bobbing circular clay token buttons with phase offset
    buttonRefs.current.forEach((ref, idx) => {
      if (ref) {
        ref.position.y = buttonConfigs[idx].y + Math.cos(time * 0.8 + idx * 0.7) * 0.08;
        ref.rotation.y = Math.sin(time * 0.5 + idx * 0.4) * 0.06;
      }
    });

    if (spineRef.current) {
      spineRef.current.position.y = Math.sin(time * 0.4) * 0.03;
    }
  });

  return (
    <group ref={rootGroupRef} position={[0.1, 0, 0]}>
      {/* 1. CLEAN MONOCHROMATIC STUDIO LIGHTING */}
      <ambientLight color="#ffffff" intensity={1.3} />
      <directionalLight
        position={[6, 9, 5]}
        color="#ffffff"
        intensity={2.4}
        castShadow
      />
      {/* Soft slate bounce light for neumorphic depth */}
      <directionalLight
        position={[-6, -4, 3]}
        color="#cfd4da"
        intensity={1.2}
      />
      <pointLight position={[0, 0, 5]} color="#343a40" intensity={0.5} distance={12} />

      {/* 2. 4 KINETIC HORIZONTAL PORCELAIN PILL CAPSULES */}
      {pillConfigs.map((cfg, idx) => (
        <group
          key={`pill-${idx}`}
          ref={(el) => { pillRefs.current[idx] = el; }}
          position={[cfg.x, cfg.y, cfg.z]}
        >
          {/* Main Rounded Clay Pill Capsule */}
          <mesh castShadow receiveShadow rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[cfg.radius, cfg.len, 24, 32]} />
            <meshPhysicalMaterial
              color="#f0f3f6"
              roughness={0.42}
              metalness={0.04}
              clearcoat={0.35}
              clearcoatRoughness={0.2}
            />
          </mesh>

          {/* Subtle Inset Groove along capsule spine */}
          <mesh position={[0, 0, cfg.radius * 0.95]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.025, cfg.len * 0.85, 16]} />
            <meshStandardMaterial color="#cfd4da" roughness={0.6} />
          </mesh>

          {/* Minimalist Header Accent Dot */}
          <mesh position={[-cfg.len * 0.35, 0, cfg.radius * 0.98]}>
            <sphereGeometry args={[0.04, 16, 16]} />
            <meshBasicMaterial color="#343a40" />
          </mesh>
        </group>
      ))}

      {/* 3. 4 CIRCULAR EXTRUDED CLAY BUTTON KNOBS WITH EMBOSSED ICONS */}
      {buttonConfigs.map((btn, idx) => (
        <group
          key={`btn-${idx}`}
          ref={(el) => { buttonRefs.current[idx] = el; }}
          position={[btn.x, btn.y, btn.z]}
        >
          {/* Main Circular Clay Token Disc */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.48, 0.48, 0.22, 48]} />
            <meshPhysicalMaterial
              color="#eff2f5"
              roughness={0.38}
              metalness={0.05}
              clearcoat={0.4}
              clearcoatRoughness={0.2}
            />
          </mesh>

          {/* Outer Bevel Contour Ring */}
          <mesh position={[0, 0.115, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.46, 0.022, 16, 48]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>

          {/* EMBOSSED MINIMAL CHARCOAL ICONS (Matching reference image) */}
          {btn.type === 'arrow' && (
            // Upward Arrow Icon
            <group position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              {/* Arrow Stem */}
              <mesh position={[0, -0.06, 0]}>
                <boxGeometry args={[0.06, 0.14, 0.02]} />
                <meshBasicMaterial color="#343a40" />
              </mesh>
              {/* Arrow Head */}
              <mesh position={[0, 0.07, 0]} rotation={[0, 0, Math.PI]}>
                <coneGeometry args={[0.11, 0.14, 3]} />
                <meshBasicMaterial color="#343a40" />
              </mesh>
            </group>
          )}

          {btn.type === 'chart' && (
            // 3-Bar Chart Icon
            <group position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <mesh position={[-0.10, -0.04, 0]}>
                <boxGeometry args={[0.06, 0.12, 0.02]} />
                <meshBasicMaterial color="#343a40" />
              </mesh>
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[0.06, 0.22, 0.02]} />
                <meshBasicMaterial color="#343a40" />
              </mesh>
              <mesh position={[0.10, -0.01, 0]}>
                <boxGeometry args={[0.06, 0.18, 0.02]} />
                <meshBasicMaterial color="#343a40" />
              </mesh>
            </group>
          )}

          {btn.type === 'doc' && (
            // Document Stripes Icon
            <group position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.18, 0.24, 0.015]} />
                <meshBasicMaterial color="#343a40" />
              </mesh>
              <mesh position={[0, 0.05, 0.01]}>
                <boxGeometry args={[0.12, 0.025, 0.01]} />
                <meshBasicMaterial color="#eff2f5" />
              </mesh>
              <mesh position={[0, 0, 0.01]}>
                <boxGeometry args={[0.12, 0.025, 0.01]} />
                <meshBasicMaterial color="#eff2f5" />
              </mesh>
              <mesh position={[0, -0.05, 0.01]}>
                <boxGeometry args={[0.12, 0.025, 0.01]} />
                <meshBasicMaterial color="#eff2f5" />
              </mesh>
            </group>
          )}

          {btn.type === 'menu' && (
            // Hamburger Menu Icon
            <group position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <mesh position={[0, 0.06, 0]}>
                <boxGeometry args={[0.18, 0.035, 0.02]} />
                <meshBasicMaterial color="#343a40" />
              </mesh>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.18, 0.035, 0.02]} />
                <meshBasicMaterial color="#343a40" />
              </mesh>
              <mesh position={[0, -0.06, 0]}>
                <boxGeometry args={[0.18, 0.035, 0.02]} />
                <meshBasicMaterial color="#343a40" />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* 4. SLENDER STEPPED VERTICAL SPINE LINKING THE LEVELS */}
      <mesh ref={spineRef} position={[-0.22, 0.05, -0.1]}>
        <cylinderGeometry args={[0.018, 0.018, 3.4, 16]} />
        <meshStandardMaterial color="#cfd4da" roughness={0.7} />
      </mesh>

      {/* 4 Milestone Connector Beads along spine */}
      {[1.45, 0.50, -0.45, -1.40].map((yPos, idx) => (
        <mesh key={`bead-${idx}`} position={[-0.22, yPos, -0.08]}>
          <sphereGeometry args={[0.055, 24, 24]} />
          <meshStandardMaterial color="#343a40" roughness={0.4} />
        </mesh>
      ))}

      {/* 5. FLOATING ACCENT MATTE PORCELAIN CLAY ORBS */}
      {[
        { pos: [-2.2, 0.8, -0.6], scale: 0.18 },
        { pos: [2.5, 0.9, 0.2], scale: 0.22 },
        { pos: [2.2, -1.1, -0.4], scale: 0.16 },
        { pos: [-1.9, -1.2, 0.1], scale: 0.14 },
      ].map((orb, idx) => (
        <mesh key={`orb-${idx}`} position={orb.pos as [number, number, number]} scale={[orb.scale, orb.scale, orb.scale]}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshPhysicalMaterial
            color="#eff2f5"
            roughness={0.4}
            metalness={0.05}
            clearcoat={0.3}
          />
        </mesh>
      ))}
    </group>
  );
};

// ============================================================================
// LUX GLASS PRISM ATRIUM 3D SCENE (Ultra-frosted architectural slabs, warm amber caustic core & brushed gold rings)
// ============================================================================
const LuxGlassPrismAtrium3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const monolith1Ref = useRef<THREE.Mesh>(null);
  const monolith2Ref = useRef<THREE.Mesh>(null);
  const monolith3Ref = useRef<THREE.Mesh>(null);
  const goldRingRef = useRef<THREE.Mesh>(null);
  const amberCoreRef = useRef<THREE.Mesh>(null);
  const emeraldDropRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.35) * 0.08;
    }
    if (monolith1Ref.current) {
      monolith1Ref.current.rotation.y = time * 0.08;
      monolith1Ref.current.position.y = Math.sin(time * 0.5) * 0.06;
    }
    if (monolith2Ref.current) {
      monolith2Ref.current.rotation.y = -time * 0.07;
      monolith2Ref.current.position.y = 0.2 + Math.cos(time * 0.45) * 0.07;
    }
    if (monolith3Ref.current) {
      monolith3Ref.current.rotation.y = time * 0.06;
      monolith3Ref.current.position.y = -0.2 + Math.sin(time * 0.4 + 1.5) * 0.05;
    }
    if (goldRingRef.current) {
      goldRingRef.current.rotation.x = Math.PI / 3 + Math.sin(time * 0.3) * 0.1;
      goldRingRef.current.rotation.z = time * 0.15;
    }
    if (amberCoreRef.current) {
      const pulse = 1.0 + Math.sin(time * 1.2) * 0.08;
      amberCoreRef.current.scale.set(pulse, pulse, pulse);
    }
    if (emeraldDropRef.current) {
      emeraldDropRef.current.rotation.y = time * 0.25;
      emeraldDropRef.current.rotation.x = time * 0.15;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      {/* Pristine Luxury Lighting: Warm Golden Sunshine + Diffuse Frosted Ambient */}
      <ambientLight color="#fffbeb" intensity={1.4} />
      <directionalLight position={[4, 6, 3]} color="#fef3c7" intensity={2.8} castShadow />
      <pointLight position={[0, 0, 0]} color="#f59e0b" intensity={4.0} distance={7} />
      <pointLight position={[-3, -2, 2]} color="#10b981" intensity={1.8} distance={6} />
      <pointLight position={[2, 3, 2]} color="#fbbf24" intensity={2.2} distance={6} />

      {/* Monolith 1: Tall Vertical Architectural Frosted Glass Slab (Center-Right) */}
      <mesh ref={monolith1Ref} position={[0.2, 0, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 2.8, 0.22]} />
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.08}
          metalness={0.04}
          transmission={0.96}
          ior={1.52}
          thickness={2.2}
          transparent={true}
          opacity={0.88}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          reflectivity={0.9}
        />
      </mesh>

      {/* Monolith 2: Angled Secondary Frosted Glass Slab (Left) */}
      <mesh ref={monolith2Ref} position={[-0.9, 0.2, -0.4]} rotation={[0.1, 0.4, -0.08]}>
        <boxGeometry args={[0.9, 2.2, 0.18]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          roughness={0.12}
          metalness={0.02}
          transmission={0.94}
          ior={1.5}
          thickness={1.8}
          transparent={true}
          opacity={0.82}
          clearcoat={0.9}
        />
      </mesh>

      {/* Monolith 3: Slender Foreground Floating Glass Pillar */}
      <mesh ref={monolith3Ref} position={[1.1, -0.3, 0.5]} rotation={[-0.08, -0.3, 0.1]}>
        <boxGeometry args={[0.65, 1.8, 0.16]} />
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.06}
          metalness={0.06}
          transmission={0.98}
          ior={1.55}
          thickness={2.4}
          transparent={true}
          opacity={0.9}
          clearcoat={1.0}
        />
      </mesh>

      {/* Internal Luminous Amber Caustic Core Orb */}
      <mesh ref={amberCoreRef} position={[0.1, -0.1, -0.1]}>
        <sphereGeometry args={[0.38, 32, 32]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>
      <mesh position={[0.1, -0.1, -0.1]}>
        <sphereGeometry args={[0.65, 24, 24]} />
        <meshBasicMaterial color="#ea580c" transparent opacity={0.22} />
      </mesh>

      {/* Brushed Brass / Gold Architectural Ring hovering around the monoliths */}
      <mesh ref={goldRingRef} position={[0.1, 0.4, 0]}>
        <torusGeometry args={[1.65, 0.028, 20, 80]} />
        <meshStandardMaterial
          color="#d97706"
          metalness={0.9}
          roughness={0.25}
          emissive="#78350f"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Suspended Mint Emerald Botanical Crystal */}
      <mesh ref={emeraldDropRef} position={[-1.3, -0.9, 0.3]} scale={[0.26, 0.46, 0.26]}>
        <octahedronGeometry args={[1, 0]} />
        <meshPhysicalMaterial
          color="#10b981"
          roughness={0.05}
          metalness={0.15}
          transmission={0.88}
          ior={1.62}
          thickness={1.5}
          clearcoat={1.0}
        />
      </mesh>

      {/* Orbiting Frosted Glass Spheres & Prisms */}
      {[
        { pos: [1.7, 1.2, -0.4], scale: 0.14 },
        { pos: [-0.6, 1.4, 0.6], scale: 0.11 },
        { pos: [1.5, -1.3, -0.2], scale: 0.16 },
      ].map((bead, idx) => (
        <mesh key={idx} position={bead.pos as [number, number, number]}>
          <sphereGeometry args={[bead.scale, 24, 24]} />
          <meshPhysicalMaterial
            color="#fffbeb"
            roughness={0.1}
            transmission={0.95}
            ior={1.5}
            thickness={1.2}
            clearcoat={1.0}
          />
        </mesh>
      ))}
    </group>
  );
};

// ============================================================================
// SPATIAL HOLOGRAM FIELD 3D SCENE (VisionOS Floating Translucent Glass Panels & Triple Concentric Gyro Gimbal)
// ============================================================================
const SpatialHologramField3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const panel1Ref = useRef<THREE.Group>(null);
  const panel2Ref = useRef<THREE.Group>(null);
  const coreNodeRef = useRef<THREE.Mesh>(null);
  const gridFloorRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.4) * 0.07;
    }
    // Triple Gimbal concentric counter-rotation
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = time * 0.22;
      ring1Ref.current.rotation.y = time * 0.18;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -time * 0.26;
      ring2Ref.current.rotation.z = time * 0.15;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x = -time * 0.16;
      ring3Ref.current.rotation.z = -time * 0.2;
    }
    // Floating spatial UI glass cards
    if (panel1Ref.current) {
      panel1Ref.current.position.y = 0.35 + Math.sin(time * 0.7) * 0.08;
      panel1Ref.current.rotation.y = -0.25 + Math.sin(time * 0.3) * 0.05;
    }
    if (panel2Ref.current) {
      panel2Ref.current.position.y = -0.45 + Math.cos(time * 0.6) * 0.07;
      panel2Ref.current.rotation.y = 0.28 + Math.cos(time * 0.35) * 0.05;
    }
    if (coreNodeRef.current) {
      const s = 1.0 + Math.sin(time * 1.5) * 0.12;
      coreNodeRef.current.scale.set(s, s, s);
    }
    if (gridFloorRef.current) {
      gridFloorRef.current.rotation.z = time * 0.03;
    }
  });

  return (
    <group ref={groupRef} position={[1.4, 0, 0]}>
      {/* Spatial Computing Electric Atmosphere */}
      <ambientLight color="#0a0e27" intensity={1.5} />
      <pointLight position={[0, 0, 0]} color="#38bdf8" intensity={5.0} distance={7} />
      <pointLight position={[2, 2, 2]} color="#818cf8" intensity={3.5} distance={6} />
      <pointLight position={[-2, -1, 1]} color="#c084fc" intensity={2.8} distance={6} />

      {/* Central Spatial Energy Node */}
      <mesh ref={coreNodeRef} position={[0, 0, 0]}>
        <sphereGeometry args={[0.24, 32, 32]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.48, 24, 24]} />
        <meshBasicMaterial color="#818cf8" transparent opacity={0.25} />
      </mesh>

      {/* Ring 1: Outer Electric Cyan Gyro Ring */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.85, 0.024, 16, 96]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={1.2}
          roughness={0.15}
          metalness={0.8}
        />
      </mesh>

      {/* Ring 2: Middle Vibrant Indigo Gyro Ring */}
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.5, 0.022, 16, 80]} />
        <meshStandardMaterial
          color="#818cf8"
          emissive="#818cf8"
          emissiveIntensity={0.9}
          roughness={0.2}
          metalness={0.7}
        />
      </mesh>

      {/* Ring 3: Inner Violet Gyro Ring */}
      <mesh ref={ring3Ref}>
        <torusGeometry args={[1.15, 0.02, 16, 64]} />
        <meshStandardMaterial
          color="#c084fc"
          emissive="#c084fc"
          emissiveIntensity={0.7}
          roughness={0.2}
          metalness={0.6}
        />
      </mesh>

      {/* Panel 1: VisionOS Spatial Glass Window (Top-Right Depth) */}
      <group ref={panel1Ref} position={[0.7, 0.35, 0.5]} rotation={[0.08, -0.25, 0.04]}>
        {/* Frosted Glass Body */}
        <mesh>
          <boxGeometry args={[1.5, 0.95, 0.04]} />
          <meshPhysicalMaterial
            color="#0f172a"
            roughness={0.08}
            metalness={0.15}
            transmission={0.9}
            ior={1.5}
            thickness={1.2}
            transparent={true}
            opacity={0.85}
            clearcoat={1.0}
          />
        </mesh>
        {/* Luminous Specular Border Wireframe */}
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(1.5, 0.95, 0.04)]} />
          <lineBasicMaterial color="#38bdf8" transparent opacity={0.7} />
        </lineSegments>
        {/* Holographic Header Pill Line */}
        <mesh position={[-0.35, 0.3, 0.03]}>
          <boxGeometry args={[0.5, 0.04, 0.01]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[0.2, 0.3, 0.03]}>
          <boxGeometry args={[0.2, 0.04, 0.01]} />
          <meshBasicMaterial color="#818cf8" />
        </mesh>
      </group>

      {/* Panel 2: VisionOS Secondary Floating Card (Bottom-Left Depth) */}
      <group ref={panel2Ref} position={[-0.8, -0.45, -0.3]} rotation={[-0.06, 0.28, -0.03]}>
        <mesh>
          <boxGeometry args={[1.3, 0.8, 0.04]} />
          <meshPhysicalMaterial
            color="#1e1b4b"
            roughness={0.1}
            metalness={0.2}
            transmission={0.88}
            ior={1.48}
            thickness={1.1}
            transparent={true}
            opacity={0.8}
            clearcoat={1.0}
          />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(1.3, 0.8, 0.04)]} />
          <lineBasicMaterial color="#818cf8" transparent opacity={0.65} />
        </lineSegments>
        {/* Mini Content Holographic Bars */}
        <mesh position={[-0.2, 0.15, 0.03]}>
          <boxGeometry args={[0.6, 0.035, 0.01]} />
          <meshBasicMaterial color="#a78bfa" />
        </mesh>
        <mesh position={[-0.1, 0.02, 0.03]}>
          <boxGeometry args={[0.4, 0.03, 0.01]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} />
        </mesh>
      </group>

      {/* Perspective Spatial Radar Grid / Floor */}
      <mesh ref={gridFloorRef} position={[0, -1.6, 0]} rotation={[-Math.PI / 2.5, 0, 0]}>
        <ringGeometry args={[0.6, 2.6, 32, 4]} />
        <meshBasicMaterial color="#38bdf8" wireframe={true} transparent opacity={0.22} />
      </mesh>

      {/* Floating Spatial Micro Data Beads */}
      {[
        { pos: [-1.4, 0.9, -0.5], scale: 0.06, color: '#38bdf8' },
        { pos: [1.6, -1.0, 0.3], scale: 0.07, color: '#c084fc' },
        { pos: [-0.9, -1.2, 0.6], scale: 0.05, color: '#818cf8' },
        { pos: [1.5, 1.2, -0.2], scale: 0.08, color: '#38bdf8' },
      ].map((node, idx) => (
        <mesh key={idx} position={node.pos as [number, number, number]}>
          <sphereGeometry args={[node.scale, 16, 16]} />
          <meshBasicMaterial color={node.color} />
        </mesh>
      ))}
    </group>
  );
};

// ============================================================================
// CYBER MATRIX TERMINAL 3D SCENE (Central Cyber Microchip, 3D Code Brackets & Digital Data Streams)
// ============================================================================
const CyberMatrixTerminal3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const processorRef = useRef<THREE.Group>(null);
  const leftBracketRef = useRef<THREE.Group>(null);
  const rightBracketRef = useRef<THREE.Group>(null);
  const gridFloorRef = useRef<THREE.Mesh>(null);
  const dataStreamsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.4) * 0.06;
    }
    // Rotating isometric cyber processor
    if (processorRef.current) {
      processorRef.current.rotation.y = time * 0.2;
      processorRef.current.rotation.x = Math.PI / 8 + Math.sin(time * 0.3) * 0.05;
    }
    // Gentle bobbing code brackets
    if (leftBracketRef.current) {
      leftBracketRef.current.position.y = Math.sin(time * 0.6) * 0.08;
      leftBracketRef.current.rotation.z = Math.sin(time * 0.4) * 0.04;
    }
    if (rightBracketRef.current) {
      rightBracketRef.current.position.y = -Math.sin(time * 0.6) * 0.08;
      rightBracketRef.current.rotation.z = -Math.sin(time * 0.4) * 0.04;
    }
    // Rotating matrix grid floor
    if (gridFloorRef.current) {
      gridFloorRef.current.rotation.z = -time * 0.04;
    }
    // Cascading data streams
    if (dataStreamsRef.current) {
      dataStreamsRef.current.children.forEach((child, i) => {
        child.position.y = ((child.position.y - 0.02 - i * 0.003 + 2.5) % 4.0) - 1.8;
      });
    }
  });

  return (
    <group ref={groupRef} position={[1.4, 0, 0]}>
      {/* Dark Cyber Terminal Lighting */}
      <ambientLight color="#022c22" intensity={1.6} />
      <pointLight position={[0, 0, 0]} color="#10b981" intensity={5.5} distance={7} />
      <pointLight position={[2, 2, 2]} color="#06b6d4" intensity={3.5} distance={6} />
      <pointLight position={[-2, -2, 1]} color="#34d399" intensity={2.5} distance={6} />

      {/* Central 3D Cybernetic Processor Core */}
      <group ref={processorRef} position={[0, 0, 0]}>
        {/* Main Obsidian Processor Die */}
        <mesh castShadow>
          <boxGeometry args={[1.3, 0.22, 1.3]} />
          <meshStandardMaterial
            color="#090d16"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
        {/* Wireframe Matrix Edges */}
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(1.305, 0.225, 1.305)]} />
          <lineBasicMaterial color="#10b981" transparent opacity={0.8} />
        </lineSegments>

        {/* Central Luminous Core Crystal */}
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.55, 0.06, 0.55]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={1.8}
            roughness={0.1}
          />
        </mesh>

        {/* Chip Pins / Connector Leads on 4 sides */}
        {[-0.5, -0.25, 0, 0.25, 0.5].map((pos, idx) => (
          <React.Fragment key={idx}>
            {/* North Pins */}
            <mesh position={[pos, 0, 0.72]}>
              <boxGeometry args={[0.08, 0.05, 0.16]} />
              <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.8} metalness={0.8} />
            </mesh>
            {/* South Pins */}
            <mesh position={[pos, 0, -0.72]}>
              <boxGeometry args={[0.08, 0.05, 0.16]} />
              <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.8} metalness={0.8} />
            </mesh>
            {/* East Pins */}
            <mesh position={[0.72, 0, pos]}>
              <boxGeometry args={[0.16, 0.05, 0.08]} />
              <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.8} metalness={0.8} />
            </mesh>
            {/* West Pins */}
            <mesh position={[-0.72, 0, pos]}>
              <boxGeometry args={[0.16, 0.05, 0.08]} />
              <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.8} metalness={0.8} />
            </mesh>
          </React.Fragment>
        ))}
      </group>

      {/* Left 3D Neon Code Bracket: "{" */}
      <group ref={leftBracketRef} position={[-1.4, 0.1, 0.2]}>
        {/* Upper Arm */}
        <mesh position={[0.12, 0.7, 0]}>
          <boxGeometry args={[0.35, 0.07, 0.07]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.5} />
        </mesh>
        {/* Upper Vertical Spine */}
        <mesh position={[-0.05, 0.4, 0]}>
          <boxGeometry args={[0.07, 0.65, 0.07]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.5} />
        </mesh>
        {/* Middle Nose Point */}
        <mesh position={[-0.18, 0, 0]}>
          <boxGeometry args={[0.22, 0.07, 0.07]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={2.0} />
        </mesh>
        {/* Lower Vertical Spine */}
        <mesh position={[-0.05, -0.4, 0]}>
          <boxGeometry args={[0.07, 0.65, 0.07]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.5} />
        </mesh>
        {/* Lower Arm */}
        <mesh position={[0.12, -0.7, 0]}>
          <boxGeometry args={[0.35, 0.07, 0.07]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* Right 3D Neon Code Bracket: "}" */}
      <group ref={rightBracketRef} position={[1.4, -0.1, 0.2]}>
        {/* Upper Arm */}
        <mesh position={[-0.12, 0.7, 0]}>
          <boxGeometry args={[0.35, 0.07, 0.07]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={1.5} />
        </mesh>
        {/* Upper Vertical Spine */}
        <mesh position={[0.05, 0.4, 0]}>
          <boxGeometry args={[0.07, 0.65, 0.07]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={1.5} />
        </mesh>
        {/* Middle Nose Point */}
        <mesh position={[0.18, 0, 0]}>
          <boxGeometry args={[0.22, 0.07, 0.07]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={2.0} />
        </mesh>
        {/* Lower Vertical Spine */}
        <mesh position={[0.05, -0.4, 0]}>
          <boxGeometry args={[0.07, 0.65, 0.07]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={1.5} />
        </mesh>
        {/* Lower Arm */}
        <mesh position={[-0.12, -0.7, 0]}>
          <boxGeometry args={[0.35, 0.07, 0.07]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* Cascading Matrix Digital Stream Bars */}
      <group ref={dataStreamsRef}>
        {[
          { x: -0.7, z: -0.4, len: 0.5, color: '#10b981' },
          { x: 0.8, z: -0.6, len: 0.7, color: '#34d399' },
          { x: -1.0, z: 0.5, len: 0.4, color: '#06b6d4' },
          { x: 0.5, z: 0.6, len: 0.6, color: '#10b981' },
          { x: -0.2, z: -0.8, len: 0.45, color: '#06b6d4' },
          { x: 1.1, z: 0.2, len: 0.35, color: '#34d399' },
        ].map((stream, idx) => (
          <mesh key={idx} position={[stream.x, (idx * 0.6) - 1.2, stream.z]}>
            <cylinderGeometry args={[0.016, 0.016, stream.len, 8]} />
            <meshStandardMaterial
              color={stream.color}
              emissive={stream.color}
              emissiveIntensity={1.8}
            />
          </mesh>
        ))}
      </group>

      {/* Cyber Grid Floor */}
      <mesh ref={gridFloorRef} position={[0, -1.5, 0]} rotation={[-Math.PI / 2.4, 0, 0]}>
        <planeGeometry args={[5, 5, 12, 12]} />
        <meshBasicMaterial color="#10b981" wireframe={true} transparent opacity={0.25} />
      </mesh>
    </group>
  );
};

// ============================================================================
// HELPER MATERIAL & SCENE PROPS
// ============================================================================
interface SceneProps {
  color: string;
  reflectivity?: number;
  bloomIntensity?: number;
  wireframe?: boolean;
  speed?: number;
  interactive?: boolean;
}

const getGlassMat = (color: string, reflectivity = 0.85, bloomIntensity = 0.8, wireframe = false) => ({
  color,
  emissive: color,
  emissiveIntensity: Math.max(0.08, (bloomIntensity || 0.8) * 0.35),
  roughness: Math.max(0.04, 1 - (reflectivity || 0.85)),
  metalness: (reflectivity || 0.85) * 0.38,
  transmission: wireframe ? 0 : Math.min(0.95, (reflectivity || 0.85)),
  ior: 1.55,
  thickness: 1.6,
  transparent: true,
  opacity: wireframe ? 0.85 : 0.92,
  clearcoat: reflectivity || 0.85,
  clearcoatRoughness: 0.06,
  wireframe: wireframe || false,
});

const getGlowMat = (color: string, bloomIntensity = 0.8, wireframe = false) => ({
  color,
  emissive: color,
  emissiveIntensity: (bloomIntensity || 0.8) * 0.85,
  roughness: 0.2,
  metalness: 0.7,
  wireframe: wireframe || false,
  transparent: true,
  opacity: 0.85,
});

// 1. QUANTUM TESSERACT (4D Hypercube Projection)
const QuantumTesseractScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const outerBoxRef = useRef<THREE.Mesh>(null);
  const innerBoxRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.25 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.3 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.position.y = Math.sin(time * 0.7 * s) * 0.12;
    }
    if (outerBoxRef.current) {
      outerBoxRef.current.rotation.x = time * 0.2 * s;
      outerBoxRef.current.rotation.y = time * 0.25 * s;
    }
    if (innerBoxRef.current) {
      innerBoxRef.current.rotation.x = -time * 0.35 * s;
      innerBoxRef.current.rotation.y = -time * 0.4 * s;
      innerBoxRef.current.rotation.z = time * 0.2 * s;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = time * 0.6 * s;
      const scale = 0.4 + Math.sin(time * 2 * s) * 0.08;
      coreRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[2, 2, 2]} color={color} intensity={2 * (bloomIntensity || 1)} distance={7} />
      <pointLight position={[-2, -2, -2]} color="#ffffff" intensity={1 * (bloomIntensity || 1)} distance={6} />
      <mesh ref={outerBoxRef}>
        <boxGeometry args={[2.2, 2.2, 2.2]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} opacity={0.65} />
      </mesh>
      <mesh>
        <boxGeometry args={[2.22, 2.22, 2.22]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.4} />
      </mesh>
      <mesh ref={innerBoxRef}>
        <boxGeometry args={[1.1, 1.1, 1.1]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={coreRef}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};

// 2. CYBER VORTEX (Galactic Black Hole Vortex)
const CyberVortexScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const ring3 = useRef<THREE.Mesh>(null);
  const diskRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x = Math.PI / 3.2 + (state.pointer.y * 0.2);
      groupRef.current.rotation.y = (state.pointer.x * 0.25);
    }
    if (ring1.current) ring1.current.rotation.z = time * 0.8 * s;
    if (ring2.current) ring2.current.rotation.z = -time * 0.6 * s;
    if (ring3.current) ring3.current.rotation.z = time * 1.1 * s;
    if (diskRef.current) diskRef.current.rotation.z = -time * 0.4 * s;
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 1]} color={color} intensity={3 * (bloomIntensity || 1)} distance={8} />
      <mesh>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshBasicMaterial color="#05050a" />
      </mesh>
      <mesh ref={diskRef}>
        <ringGeometry args={[0.75, 2.6, 64]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={(bloomIntensity || 1) * 0.9} wireframe={wireframe} transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring1}>
        <torusGeometry args={[1.2, 0.04, 16, 80]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={ring2}>
        <torusGeometry args={[1.8, 0.035, 16, 90]} />
        <meshStandardMaterial {...getGlowMat('#ffffff', bloomIntensity * 0.7, wireframe)} />
      </mesh>
      <mesh ref={ring3}>
        <torusGeometry args={[2.3, 0.03, 16, 100]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity * 0.5, wireframe)} />
      </mesh>
    </group>
  );
};

// 3. NEURAL SYNAPSE (AI Neural Brain Synapse Cluster)
const NeuralSynapseScene: React.FC<SceneProps> = ({ color, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const nodes = useMemo(() => [
    [0, 1.4, 0], [1.2, 0.7, 0.5], [-1.2, 0.7, -0.5],
    [0.9, -0.6, 1.1], [-0.9, -0.6, -1.1], [1.4, -0.2, -0.8],
    [-1.4, -0.2, 0.8], [0, -1.3, 0.4], [0.5, 0.2, -1.3],
    [-0.5, 0.2, 1.3], [0, 0, 0]
  ] as [number, number, number][], []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current) {
      if (interactive) {
        groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
        groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      }
      groupRef.current.rotation.y += 0.005 * s;
      groupRef.current.position.y = Math.sin(time * 0.5 * s) * 0.1;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 0]} color={color} intensity={2.5 * (bloomIntensity || 1)} distance={6} />
      {nodes.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[idx === nodes.length - 1 ? 0.35 : 0.18, 16, 16]} />
          <meshStandardMaterial {...getGlowMat(idx === nodes.length - 1 ? '#ffffff' : color, bloomIntensity, wireframe)} />
        </mesh>
      ))}
      {/* Synaptic interconnecting ring */}
      <mesh rotation={[Math.PI / 4, 0, 0]}>
        <torusGeometry args={[1.7, 0.02, 12, 64]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={(bloomIntensity || 1) * 0.5} wireframe={wireframe} />
      </mesh>
    </group>
  );
};

// 4. CRYSTALLINE LOTUS (Origami Sacred Geometry Lotus)
const CrystallineLotusScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const petalsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x = Math.PI / 4 + (state.pointer.y * 0.2);
      groupRef.current.rotation.y = time * 0.2 * s + (state.pointer.x * 0.25);
    }
    if (petalsRef.current) {
      const breath = 1 + Math.sin(time * 1.2 * s) * 0.08;
      petalsRef.current.scale.set(breath, breath, breath);
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 1.5, 0]} color={color} intensity={2.5 * (bloomIntensity || 1)} distance={6} />
      <group ref={petalsRef}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const angle = (i * Math.PI * 2) / 8;
          return (
            <group key={i} rotation={[0, angle, Math.PI / 4.5]}>
              <mesh position={[0, 0.9, 0]}>
                <coneGeometry args={[0.42, 1.7, 3]} />
                <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
              </mesh>
            </group>
          );
        })}
        {/* Inner Tier Petals */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i * Math.PI * 2) / 6 + Math.PI / 8;
          return (
            <group key={`in-${i}`} rotation={[0, angle, Math.PI / 6]}>
              <mesh position={[0, 0.6, 0]}>
                <coneGeometry args={[0.3, 1.2, 3]} />
                <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
              </mesh>
            </group>
          );
        })}
        {/* Core Seed Jewel */}
        <mesh position={[0, 0, 0]}>
          <dodecahedronGeometry args={[0.45, 0]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
};

// 5. FLOATING MONOLITH (Sci-Fi Quantum Monolith)
const FloatingMonolithScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const monolithRef = useRef<THREE.Mesh>(null);
  const shardGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.position.y = Math.sin(time * 0.5 * s) * 0.15;
    }
    if (monolithRef.current) {
      monolithRef.current.rotation.y = time * 0.15 * s;
    }
    if (shardGroupRef.current) {
      shardGroupRef.current.rotation.y = -time * 0.3 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[2, 0, 2]} color={color} intensity={2 * (bloomIntensity || 1)} distance={6} />
      {/* Central Beveled Monolith */}
      <mesh ref={monolithRef}>
        <boxGeometry args={[0.9, 2.7, 0.35]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
      </mesh>
      {/* Orbiting Levitating Shard Slabs */}
      <group ref={shardGroupRef}>
        {[-0.8, -0.2, 0.5, 1.1].map((yPos, idx) => (
          <mesh key={idx} position={[Math.cos(idx * 1.5) * 1.4, yPos, Math.sin(idx * 1.5) * 1.4]} rotation={[0.2 * idx, idx, 0]}>
            <boxGeometry args={[0.35, 0.6, 0.12]} />
            <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
          </mesh>
        ))}
      </group>
      {/* Vertical Laser Guideline Accent */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 4.5, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
      </mesh>
    </group>
  );
};

// 6. GYROSCOPE CHRONOS (Celestial Astrolabe Gyroscope)
const GyroscopeChronosScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const ring3 = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
    }
    if (ring1.current) ring1.current.rotation.x = time * 0.35 * s;
    if (ring2.current) ring2.current.rotation.y = time * 0.45 * s;
    if (ring3.current) ring3.current.rotation.z = time * 0.6 * s;
    if (coreRef.current) {
      coreRef.current.rotation.x = -time * 0.5 * s;
      coreRef.current.rotation.y = time * 0.8 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 0]} color={color} intensity={3 * (bloomIntensity || 1)} distance={6} />
      <mesh ref={ring1}>
        <torusGeometry args={[2.0, 0.045, 16, 90]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={ring2}>
        <torusGeometry args={[1.55, 0.04, 16, 90]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={ring3}>
        <torusGeometry args={[1.15, 0.035, 16, 90]} />
        <meshStandardMaterial {...getGlowMat('#ffffff', bloomIntensity * 0.8, wireframe)} />
      </mesh>
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={(bloomIntensity || 1) * 1.2} />
      </mesh>
    </group>
  );
};

// 7. DIGITAL PRISM (Refractive Octahedral Prism Pyramid)
const DigitalPrismScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const prismRef = useRef<THREE.Mesh>(null);
  const sat1 = useRef<THREE.Mesh>(null);
  const sat2 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.position.y = Math.sin(time * 0.6 * s) * 0.12;
    }
    if (prismRef.current) {
      prismRef.current.rotation.y = time * 0.25 * s;
    }
    if (sat1.current) {
      sat1.current.position.x = Math.cos(time * 0.8 * s) * 1.8;
      sat1.current.position.z = Math.sin(time * 0.8 * s) * 1.8;
      sat1.current.rotation.x = time * s;
    }
    if (sat2.current) {
      sat2.current.position.x = -Math.cos(time * 0.8 * s) * 1.8;
      sat2.current.position.z = -Math.sin(time * 0.8 * s) * 1.8;
      sat2.current.rotation.y = -time * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 0]} color={color} intensity={2.5 * (bloomIntensity || 1)} distance={6} />
      <mesh ref={prismRef} scale={[1.1, 1.8, 1.1]}>
        <octahedronGeometry args={[1.3, 0]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={sat1}>
        <octahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={sat2}>
        <octahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial {...getGlowMat('#ffffff', bloomIntensity * 0.8, wireframe)} />
      </mesh>
    </group>
  );
};

// 8. TOPOLOGICAL KLEIN (Klein Bottle / Mobius Ribbon)
const TopologicalKleinScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.position.y = Math.sin(time * 0.5 * s) * 0.12;
    }
    if (knotRef.current) {
      knotRef.current.rotation.x = time * 0.25 * s;
      knotRef.current.rotation.y = time * 0.3 * s;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x = -time * 0.15 * s;
      ringRef.current.rotation.z = time * 0.2 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[2, 2, 2]} color={color} intensity={2 * (bloomIntensity || 1)} distance={7} />
      <mesh ref={knotRef}>
        <torusKnotGeometry args={[1.3, 0.32, 128, 32, 3, 4]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={ringRef}>
        <torusGeometry args={[2.2, 0.025, 16, 100]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity * 0.6, wireframe)} />
      </mesh>
    </group>
  );
};

// 9. MATRIX DATA CUBE (3x3x3 Rubik Quantum Grid)
const MatrixDataCubeScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const cubes = useMemo(() => {
    const coords: [number, number, number][] = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          coords.push([x, y, z]);
        }
      }
    }
    return coords;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current) {
      if (interactive) {
        groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
        groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      }
      groupRef.current.rotation.x += 0.005 * s;
      groupRef.current.rotation.y += 0.008 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 0]} color={color} intensity={3 * (bloomIntensity || 1)} distance={6} />
      {cubes.map(([x, y, z], idx) => {
        const isCenter = x === 0 && y === 0 && z === 0;
        return (
          <mesh key={idx} position={[x * 0.65, y * 0.65, z * 0.65]}>
            <boxGeometry args={[0.38, 0.38, 0.38]} />
            {isCenter ? (
              <meshBasicMaterial color="#ffffff" />
            ) : (
              <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
            )}
          </mesh>
        );
      })}
    </group>
  );
};

// 10. GEODESIC DOME (Buckminster Geodesic Bio-Dome)
const GeodesicDomeScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const domeRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.position.y = Math.sin(time * 0.6 * s) * 0.12;
    }
    if (domeRef.current) {
      domeRef.current.rotation.y = time * 0.15 * s;
      domeRef.current.rotation.x = Math.sin(time * 0.2 * s) * 0.1;
    }
    if (coreRef.current) {
      const pulse = 0.85 + Math.sin(time * 1.5 * s) * 0.08;
      coreRef.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 0]} color={color} intensity={3 * (bloomIntensity || 1)} distance={6} />
      <mesh ref={domeRef}>
        <icosahedronGeometry args={[1.75, 2]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.77, 2]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.4} />
      </mesh>
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.85, 32, 32]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity * 1.1, wireframe)} />
      </mesh>
    </group>
  );
};

// 11. WARP TUNNEL (Hyperspace Warp Tunnel)
const WarpTunnelScene: React.FC<SceneProps> = ({ color, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const rings = [0, 1, 2, 3, 4, 5];

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x = state.pointer.y * 0.2;
      groupRef.current.rotation.y = state.pointer.x * 0.25;
    }
    if (groupRef.current) {
      groupRef.current.rotation.z = time * 0.25 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, -2]} color={color} intensity={3 * (bloomIntensity || 1)} distance={8} />
      {rings.map((i) => (
        <mesh key={i} position={[0, 0, -i * 0.8 + 1.2]} rotation={[0, 0, i * 0.3]}>
          <torusGeometry args={[1.6 - i * 0.12, 0.035, 3, 6]} />
          <meshStandardMaterial {...getGlowMat(color, bloomIntensity * (1 - i * 0.12), wireframe)} />
        </mesh>
      ))}
      <mesh position={[0, 0, -3.5]}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};

// 12. STARGATE PORTAL (Chevron Stargate Event Horizon)
const StargatePortalScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const horizonRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
    }
    if (ringRef.current) ringRef.current.rotation.z = time * 0.15 * s;
    if (horizonRef.current) {
      const wave = 1 + Math.sin(time * 2 * s) * 0.04;
      horizonRef.current.scale.set(wave, wave, 1);
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 1]} color={color} intensity={2.5 * (bloomIntensity || 1)} distance={6} />
      <mesh ref={ringRef}>
        <torusGeometry args={[1.85, 0.14, 16, 64]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity * 0.8, wireframe)} />
      </mesh>
      <mesh ref={horizonRef}>
        <ringGeometry args={[0.01, 1.72, 48]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const angle = (i * Math.PI * 2) / 8;
        return (
          <mesh key={i} position={[Math.cos(angle) * 1.85, Math.sin(angle) * 1.85, 0.08]}>
            <boxGeometry args={[0.15, 0.15, 0.15]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        );
      })}
    </group>
  );
};

// 13. STELLATED POLYHEDRON (Kepler-Poinsot Stellated Star)
const StellatedPolyhedronScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current) {
      if (interactive) {
        groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
        groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      }
      groupRef.current.rotation.x += 0.008 * s;
      groupRef.current.rotation.y += 0.012 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[2, 2, 2]} color={color} intensity={2.5 * (bloomIntensity || 1)} distance={6} />
      <mesh>
        <dodecahedronGeometry args={[1.0, 0]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
        const phi = Math.acos(-1 + (2 * i) / 12);
        const theta = Math.sqrt(12 * Math.PI) * phi;
        const x = Math.cos(theta) * Math.sin(phi);
        const y = Math.sin(theta) * Math.sin(phi);
        const z = Math.cos(phi);
        return (
          <group key={i} position={[x * 0.8, y * 0.8, z * 0.8]}>
            <mesh>
              <coneGeometry args={[0.35, 1.2, 3]} />
              <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// 14. TWISTED TOROID (Mobius Twisted Toroidal Helix)
const TwistedToroidScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
    }
    if (meshRef.current) {
      meshRef.current.rotation.x = time * 0.25 * s;
      meshRef.current.rotation.y = time * 0.3 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[2, 2, 2]} color={color} intensity={2 * (bloomIntensity || 1)} distance={7} />
      <mesh ref={meshRef}>
        <torusKnotGeometry args={[1.2, 0.22, 150, 24, 2, 9]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
      </mesh>
      <mesh rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.0, 0.02, 16, 90]} />
        <meshStandardMaterial {...getGlowMat('#ffffff', bloomIntensity * 0.5, wireframe)} />
      </mesh>
    </group>
  );
};

// 15. ORBITAL CONSTELLATION (Golden Ratio Planetary Astrolabe)
const OrbitalConstellationScene: React.FC<SceneProps> = ({ color, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const orb1 = useRef<THREE.Mesh>(null);
  const orb2 = useRef<THREE.Mesh>(null);
  const orb3 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x = state.pointer.y * 0.2;
      groupRef.current.rotation.y = state.pointer.x * 0.25;
    }
    if (orb1.current) {
      orb1.current.position.x = Math.cos(time * 0.8 * s) * 1.5;
      orb1.current.position.z = Math.sin(time * 0.8 * s) * 1.5;
    }
    if (orb2.current) {
      orb2.current.position.x = Math.cos(-time * 0.6 * s) * 2.1;
      orb2.current.position.y = Math.sin(-time * 0.6 * s) * 0.7;
      orb2.current.position.z = Math.sin(-time * 0.6 * s) * 2.1;
    }
    if (orb3.current) {
      orb3.current.position.y = Math.cos(time * 1.1 * s) * 1.8;
      orb3.current.position.z = Math.sin(time * 1.1 * s) * 1.8;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 0]} color={color} intensity={3 * (bloomIntensity || 1)} distance={6} />
      <mesh>
        <sphereGeometry args={[0.55, 32, 32]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity * 1.2, wireframe)} />
      </mesh>
      <mesh rotation={[Math.PI / 4, 0, 0]}>
        <torusGeometry args={[1.5, 0.02, 16, 80]} />
        <meshBasicMaterial color={color} transparent opacity={0.4} />
      </mesh>
      <mesh rotation={[-Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.1, 0.02, 16, 80]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
      </mesh>
      <mesh ref={orb1}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={orb2}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial {...getGlowMat('#ffffff', bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={orb3}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
      </mesh>
    </group>
  );
};

// 16. CYBER CITY GRID (Cyberpunk Isometric Skyline)
const CyberCityGridScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const towers = useMemo(() => {
    const arr = [];
    for (let x = -2; x <= 1; x++) {
      for (let z = -2; z <= 1; z++) {
        arr.push({ x: x * 0.75 + 0.37, z: z * 0.75 + 0.37, baseH: 0.8 + ((x * z + 5) % 4) * 0.45 });
      }
    }
    return arr;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x = Math.PI / 5 + (state.pointer.y * 0.15);
      groupRef.current.rotation.y = Math.PI / 4 + (state.pointer.x * 0.2);
    }
    if (groupRef.current) {
      groupRef.current.position.y = -0.3 + Math.sin(time * 0.5 * s) * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 2, 0]} color={color} intensity={2.5 * (bloomIntensity || 1)} distance={6} />
      {towers.map((t, idx) => (
        <group key={idx} position={[t.x, t.baseH / 2, t.z]}>
          <mesh>
            <boxGeometry args={[0.5, t.baseH, 0.5]} />
            <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
          </mesh>
          <mesh position={[0, t.baseH / 2 + 0.08, 0]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.5, 3.5, 8, 8]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.3} />
      </mesh>
    </group>
  );
};

// 17. SOUNDWAVE TERRAIN (3D Audio Frequency Harmonic Landscape)
const SoundwaveTerrainScene: React.FC<SceneProps> = ({ color, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x = Math.PI / 3.8 + (state.pointer.y * 0.15);
      groupRef.current.rotation.y = (state.pointer.x * 0.2);
    }
    if (meshRef.current) {
      meshRef.current.rotation.z = time * 0.1 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 1.5, 0]} color={color} intensity={2.5 * (bloomIntensity || 1)} distance={7} />
      <mesh ref={meshRef}>
        <planeGeometry args={[3.6, 3.6, 24, 24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={(bloomIntensity || 1) * 0.6} wireframe={wireframe || true} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// 18. DNA HELIX (Bioluminescent Double Helix Nexus)
const DNAHelixScene: React.FC<SceneProps> = ({ color, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const rungs = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 14; i++) {
      const y = (i - 7) * 0.22;
      const angle = i * 0.45;
      arr.push({ y, angle });
    }
    return arr;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current) {
      if (interactive) {
        groupRef.current.rotation.x = state.pointer.y * 0.2;
        groupRef.current.rotation.y = time * 0.4 * s + (state.pointer.x * 0.25);
      } else {
        groupRef.current.rotation.y = time * 0.4 * s;
      }
      groupRef.current.position.y = Math.sin(time * 0.6 * s) * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 0]} color={color} intensity={2.5 * (bloomIntensity || 1)} distance={6} />
      {rungs.map((r, idx) => {
        const x1 = Math.cos(r.angle) * 0.9;
        const z1 = Math.sin(r.angle) * 0.9;
        const x2 = -x1;
        const z2 = -z1;
        return (
          <group key={idx} position={[0, r.y, 0]}>
            <mesh position={[x1, 0, z1]}>
              <sphereGeometry args={[0.13, 16, 16]} />
              <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
            </mesh>
            <mesh position={[x2, 0, z2]}>
              <sphereGeometry args={[0.13, 16, 16]} />
              <meshStandardMaterial {...getGlowMat('#ffffff', bloomIntensity * 0.8, wireframe)} />
            </mesh>
            <mesh rotation={[0, -r.angle, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, 1.8, 8]} />
              <meshBasicMaterial color={color} transparent opacity={0.65} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// 19. FRACTAL PYRAMID (Sierpinski Recursive Tetrahedron)
const FractalPyramidScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const tetras = [
    [0, 1.1, 0],
    [-0.9, -0.6, 0.7],
    [0.9, -0.6, 0.7],
    [0, -0.6, -1.0],
  ] as [number, number, number][];

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current) {
      if (interactive) {
        groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
        groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      }
      groupRef.current.rotation.y += 0.01 * s;
      groupRef.current.position.y = Math.sin(time * 0.7 * s) * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 0]} color={color} intensity={3 * (bloomIntensity || 1)} distance={6} />
      {tetras.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <tetrahedronGeometry args={[0.85, 0]} />
          <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0]}>
        <octahedronGeometry args={[0.4, 0]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};

// 20. FLOATING ASTEROIDS (Zero-Gravity Asteroid Field)
const FloatingAsteroidsScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const asteroids = [
    { pos: [0, 0, 0], size: 1.1, speedM: 1 },
    { pos: [-1.6, 0.8, -0.5], size: 0.45, speedM: 1.4 },
    { pos: [1.7, -0.7, 0.4], size: 0.5, speedM: 0.9 },
    { pos: [0.9, 1.4, -0.7], size: 0.35, speedM: 1.2 },
    { pos: [-1.2, -1.2, 0.6], size: 0.4, speedM: 1.5 },
  ] as { pos: [number, number, number]; size: number; speedM: number }[];

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.position.y = Math.sin(time * 0.5 * s) * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[2, 2, 2]} color={color} intensity={2.5 * (bloomIntensity || 1)} distance={6} />
      {asteroids.map((ast, idx) => (
        <mesh key={idx} position={ast.pos}>
          <dodecahedronGeometry args={[ast.size, 1]} />
          <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
        </mesh>
      ))}
    </group>
  );
};

// 21. HEX SHIELD (Honeycomb Hexagonal Energy Forcefield)
const HexShieldScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const shieldRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.25 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.3 - groupRef.current.rotation.y) * 0.05;
    }
    if (shieldRef.current) {
      shieldRef.current.rotation.y = time * 0.2 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 1]} color={color} intensity={3 * (bloomIntensity || 1)} distance={6} />
      <mesh ref={shieldRef}>
        <sphereGeometry args={[1.75, 12, 12]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity, true)} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.55, 32, 32]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} opacity={0.6} />
      </mesh>
    </group>
  );
};

// 22. PRISMATIC CORE (Multi-Beam Laser Fusion Reactor)
const PrismaticCoreScene: React.FC<SceneProps> = ({ color, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const coilRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
    }
    if (coilRef.current) coilRef.current.rotation.z = time * 0.8 * s;
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 0]} color={color} intensity={3.5 * (bloomIntensity || 1)} distance={7} />
      <mesh>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh ref={coilRef}>
        <torusGeometry args={[1.6, 0.08, 16, 64]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
      </mesh>
      {[-0.9, 0.9].map((x, i) => (
        <mesh key={i} position={[x, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 3.2, 8]} />
          <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
        </mesh>
      ))}
    </group>
  );
};

// 23. INFINITE RINGS (Nested Fibonacci Ring Cascade)
const InfiniteRingsScene: React.FC<SceneProps> = ({ color, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRefs = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)];

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x = state.pointer.y * 0.2;
      groupRef.current.rotation.y = state.pointer.x * 0.25;
    }
    ringRefs.forEach((r, idx) => {
      if (r.current) {
        r.current.rotation.x = time * 0.25 * (idx + 1) * s;
        r.current.rotation.y = time * 0.2 * (5 - idx) * s;
      }
    });
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 0, 0]} color={color} intensity={2.5 * (bloomIntensity || 1)} distance={6} />
      {[0.7, 1.1, 1.5, 1.9, 2.3].map((rad, idx) => (
        <mesh key={idx} ref={ringRefs[idx]}>
          <torusGeometry args={[rad, 0.03, 16, 80]} />
          <meshStandardMaterial {...getGlowMat(idx % 2 === 0 ? color : '#ffffff', bloomIntensity * (1 - idx * 0.1), wireframe)} />
        </mesh>
      ))}
    </group>
  );
};

// 24. FACETED GEMSTONE (Brilliant-Cut Diamond Solitaire)
const FacetedGemstoneScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const gemRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.position.y = Math.sin(time * 0.6 * s) * 0.12;
    }
    if (gemRef.current) {
      gemRef.current.rotation.y = time * 0.25 * s;
      gemRef.current.rotation.x = Math.PI / 8;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[2, 2, 2]} color={color} intensity={3 * (bloomIntensity || 1)} distance={7} />
      <pointLight position={[-2, -2, -2]} color="#ffffff" intensity={2 * (bloomIntensity || 1)} distance={6} />
      <mesh ref={gemRef}>
        <octahedronGeometry args={[1.6, 1]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
      </mesh>
      <mesh rotation={[Math.PI / 4, 0, 0]}>
        <torusGeometry args={[2.2, 0.02, 16, 90]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity * 0.5, wireframe)} />
      </mesh>
    </group>
  );
};

// 25. TORUS KNOT (Classic Glass Torus Knot)
const TorusKnotScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.position.y = Math.sin(time * 0.6 * s) * 0.15;
    }
    if (meshRef.current) {
      meshRef.current.rotation.x = time * 0.22 * s;
      meshRef.current.rotation.y = time * 0.28 * s;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = Math.PI / 2.2 + Math.sin(time * 0.4 * s) * 0.2;
      ring1Ref.current.rotation.y = time * 0.15 * s;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = -Math.PI / 3 + Math.cos(time * 0.35 * s) * 0.15;
      ring2Ref.current.rotation.z = -time * 0.18 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[2, 2, 2]} color={color} intensity={2 * (bloomIntensity || 1)} distance={8} />
      <pointLight position={[-2, -2, -2]} color="#ffffff" intensity={1 * (bloomIntensity || 1)} distance={6} />
      <mesh ref={meshRef}>
        <torusKnotGeometry args={[1.2, 0.38, 128, 32]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={ring1Ref} scale={[1.85, 1.85, 1.85]}>
        <torusGeometry args={[1.35, 0.035, 16, 120]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={ring2Ref} scale={[2.1, 2.1, 2.1]}>
        <torusGeometry args={[1.4, 0.025, 16, 120]} />
        <meshStandardMaterial {...getGlowMat('#ffffff', bloomIntensity * 0.6, wireframe)} />
      </mesh>
    </group>
  );
};

// 26. FLOATING CUBES (Isometric Floating Cubes)
const CubesScene: React.FC<SceneProps> = ({ color, reflectivity, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const cube1 = useRef<THREE.Mesh>(null);
  const cube2 = useRef<THREE.Mesh>(null);
  const cube3 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x += (state.pointer.y * 0.2 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (state.pointer.x * 0.25 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.position.y = Math.sin(time * 0.6 * s) * 0.12;
    }
    if (cube1.current) {
      cube1.current.rotation.x = time * 0.2 * s;
      cube1.current.rotation.y = time * 0.3 * s;
    }
    if (cube2.current) {
      cube2.current.rotation.x = -time * 0.25 * s;
      cube2.current.rotation.z = time * 0.35 * s;
    }
    if (cube3.current) {
      cube3.current.rotation.y = time * 0.4 * s;
      cube3.current.rotation.z = -time * 0.2 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[2, 2, 2]} color={color} intensity={2 * (bloomIntensity || 1)} distance={7} />
      <mesh ref={cube1} position={[0, 0, 0]}>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshPhysicalMaterial {...getGlassMat(color, reflectivity, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={cube2} position={[-1.2, -0.9, -0.6]}>
        <boxGeometry args={[0.75, 0.75, 0.75]} />
        <meshStandardMaterial {...getGlowMat(color, bloomIntensity, wireframe)} />
      </mesh>
      <mesh ref={cube3} position={[1.1, 0.9, 0.5]}>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
        <meshStandardMaterial {...getGlowMat('#ffffff', bloomIntensity * 0.7, wireframe)} />
      </mesh>
    </group>
  );
};

// 27. WAVE MESH (Digital Undulating Ocean Wave)
const WaveMeshScene: React.FC<SceneProps> = ({ color, bloomIntensity, wireframe, speed = 1, interactive = true }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const s = speed;
    if (groupRef.current && interactive) {
      groupRef.current.rotation.x = Math.PI / 3.4 + (state.pointer.y * 0.15);
      groupRef.current.rotation.y = (state.pointer.x * 0.2);
    }
    if (meshRef.current) {
      meshRef.current.rotation.z = time * 0.12 * s;
    }
  });

  return (
    <group ref={groupRef} position={[1.5, 0, 0]}>
      <pointLight position={[0, 2, 0]} color={color} intensity={3 * (bloomIntensity || 1)} distance={8} />
      <mesh ref={meshRef}>
        <planeGeometry args={[4.2, 4.2, 24, 24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={(bloomIntensity || 1) * 0.7} wireframe={wireframe || true} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// ============================================================================
// MAIN COMPONENT DISPATCHER
// ============================================================================
export const FloatingShapes: React.FC<FloatingShapesProps> = ({
  geometryType = 'torusKnot',
  color,
  reflectivity = 0.85,
  bloomIntensity = 0.8,
  wireframe = false,
  speed = 1,
  interactive = true,
  theme,
}) => {
  // If user explicitly chose 'themeCustom', use theme's hand-crafted bespoke 3D art scene
  if (geometryType === 'themeCustom') {
    if (theme === 'pure-clay') return <PureClayInfographic3D />;
    if (theme === 'neomorphism') return <NeomorphismMountain3D />;
    if (theme === 'midnight-glass') return <MidnightOrbitalEclipse3D />;
    if (theme === 'obsidian-crystal') return <ObsidianCrystal3D />;
    if (theme === 'royal-violet') return <RoyalVioletHelixNexus3D />;
    if (theme === 'glass') return <GlassmorphismRibbons3D />;
    if (theme === 'creative-creator') return <CreativeCreator3D />;
    if (theme === 'lux-glass') return <LuxGlassPrismAtrium3D />;
    if (theme === 'spatial-ui') return <SpatialHologramField3D />;
    if (theme === 'developer') return <CyberMatrixTerminal3D />;
  }

  const props: SceneProps = { color, reflectivity, bloomIntensity, wireframe, speed, interactive };

  // Dispatch to the matching dedicated 3D background scene
  switch (geometryType) {
    case 'quantumTesseract':
      return <QuantumTesseractScene {...props} />;
    case 'cyberVortex':
      return <CyberVortexScene {...props} />;
    case 'neuralSynapse':
      return <NeuralSynapseScene {...props} />;
    case 'crystallineLotus':
      return <CrystallineLotusScene {...props} />;
    case 'floatingMonolith':
      return <FloatingMonolithScene {...props} />;
    case 'gyroscopeChronos':
      return <GyroscopeChronosScene {...props} />;
    case 'digitalPrism':
      return <DigitalPrismScene {...props} />;
    case 'topologicalKlein':
      return <TopologicalKleinScene {...props} />;
    case 'matrixDataCube':
      return <MatrixDataCubeScene {...props} />;
    case 'geodesicDome':
    case 'icosahedron':
      return <GeodesicDomeScene {...props} />;
    case 'warpTunnel':
      return <WarpTunnelScene {...props} />;
    case 'stargatePortal':
      return <StargatePortalScene {...props} />;
    case 'stellatedPolyhedron':
    case 'dodecahedron':
    case 'blobs':
      return <StellatedPolyhedronScene {...props} />;
    case 'twistedToroid':
      return <TwistedToroidScene {...props} />;
    case 'orbitalConstellation':
      return <OrbitalConstellationScene {...props} />;
    case 'cyberCityGrid':
      return <CyberCityGridScene {...props} />;
    case 'soundwaveTerrain':
      return <SoundwaveTerrainScene {...props} />;
    case 'dnaHelix':
    case 'helix':
      return <DNAHelixScene {...props} />;
    case 'fractalPyramid':
      return <FractalPyramidScene {...props} />;
    case 'floatingAsteroids':
      return <FloatingAsteroidsScene {...props} />;
    case 'hexShield':
      return <HexShieldScene {...props} />;
    case 'prismaticCore':
      return <PrismaticCoreScene {...props} />;
    case 'infiniteRings':
    case 'rings':
      return <InfiniteRingsScene {...props} />;
    case 'facetedGemstone':
      return <FacetedGemstoneScene {...props} />;
    case 'cubes':
      return <CubesScene {...props} />;
    case 'waveMesh':
      return <WaveMeshScene {...props} />;
    case 'torusKnot':
    default:
      return <TorusKnotScene {...props} />;
  }
};
