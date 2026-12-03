import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars, Float } from '@react-three/drei';
import * as THREE from 'three';
import NetflixLogo3D from './NetflixLogo3D';

function AmbientRing({ radius, color, rotationSpeed = 0.05, tilt = [0, 0, 0] }) {
  const ringRef = useRef();

  useFrame((state, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * rotationSpeed;
    }
  });

  return (
    <group rotation={tilt}>
      <mesh ref={ringRef}>
        <ringGeometry args={[radius - 0.02, radius + 0.02, 64]} />
        <meshBasicMaterial
          color={color}
          side={THREE.DoubleSide}
          transparent
          opacity={0.35}
        />
      </mesh>
    </group>
  );
}

function FloatingDataOrb({ position, color, speed = 1, size = 0.25 }) {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * speed + position[0]) * 0.35;
    }
  });

  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[size, 24, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.5}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>
      <pointLight color={color} intensity={2} distance={4} decay={2} />
    </group>
  );
}

export default function Netflix3DScene() {
  return (
    <group>
      {/* 1. Cinematic Deep Space Stars / Particles Background */}
      <Stars
        radius={50}
        depth={40}
        count={2500}
        factor={3.5}
        saturation={0.5}
        fade
        speed={1}
      />

      {/* 2. Netflix 3D Floating Hero Logo (Positioned slightly lower/centered to harmonize with upper charts) */}
      <NetflixLogo3D position={[0, -0.2, -1]} scale={1.15} />

      {/* 3. Volumetric Tech Energy Grid Floor */}
      <gridHelper
        args={[30, 30, '#e50914', '#1f2430']}
        position={[0, -3.2, 0]}
      />

      {/* 4. Ambient Holographic Cyber Rings & Particle Accents */}
      <AmbientRing
        radius={5.4}
        color="#e50914"
        rotationSpeed={0.08}
        tilt={[Math.PI / 3, 0.2, 0]}
      />
      <AmbientRing
        radius={6.8}
        color="#ffffff"
        rotationSpeed={-0.05}
        tilt={[Math.PI / 4, -0.3, 0.2]}
      />
      <AmbientRing
        radius={8.2}
        color="#ff3344"
        rotationSpeed={0.03}
        tilt={[Math.PI / 2.5, 0.4, -0.1]}
      />

      {/* 5. Glowing Floating Ambient Orbs (Atmospheric VFX) */}
      <FloatingDataOrb position={[-6.5, 0.5, -3]} color="#e50914" speed={1.2} size={0.3} />
      <FloatingDataOrb position={[6.5, 0.8, -4]} color="#ff4d5a" speed={0.9} size={0.25} />
      <FloatingDataOrb position={[-4.5, 2.0, -5]} color="#ffffff" speed={1.5} size={0.18} />
      <FloatingDataOrb position={[5.5, -1.5, -2]} color="#e50914" speed={1.1} size={0.22} />
      <FloatingDataOrb position={[0, -2.0, -3]} color="#b81d24" speed={1.8} size={0.2} />
    </group>
  );
}

