import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars, Float, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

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

function RetailCrystalMonolith({ position = [0, 0, -1] }) {
  const meshRef = useRef();

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.35;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.8) * 0.1;
    }
  });

  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.8}>
        <group ref={meshRef}>
          {/* Main Crystal Cube / Core */}
          <RoundedBox args={[2.2, 3.2, 0.8]} radius={0.15} smoothness={4}>
            <meshPhysicalMaterial
              color="#0284c7"
              roughness={0.1}
              metalness={0.85}
              clearcoat={1.0}
              clearcoatRoughness={0.1}
              transmission={0.4}
              transparent
              opacity={0.85}
              emissive="#00f2fe"
              emissiveIntensity={0.3}
            />
          </RoundedBox>

          {/* Holographic Wireframe Edge Halo */}
          <RoundedBox args={[2.26, 3.26, 0.86]} radius={0.16} smoothness={4}>
            <meshBasicMaterial
              color="#00f2fe"
              wireframe
              transparent
              opacity={0.5}
            />
          </RoundedBox>

          <pointLight color="#00f2fe" intensity={5} distance={6} decay={2} />
        </group>
      </Float>

      <Sparkles count={50} scale={[6, 5, 4]} size={2.5} speed={0.4} color="#00f2fe" />
    </group>
  );
}

export default function Retail3DScene() {
  return (
    <group>
      {/* 1. Fondo Estelar Profundo */}
      <Stars radius={50} depth={40} count={2200} factor={3.5} saturation={0.8} fade speed={1} />

      {/* 2. Obelisco Central 3D de Comercio Electrónico */}
      <RetailCrystalMonolith position={[0, -0.2, -1.2]} />

      {/* 3. Cuadrícula Cyber Cian */}
      <gridHelper args={[30, 30, '#00f2fe', '#0f2937']} position={[0, -3.2, 0]} />

      {/* 4. Anillos Orbitales Holográficos */}
      <AmbientRing radius={5.2} color="#00f2fe" rotationSpeed={0.07} tilt={[Math.PI / 3, 0.2, 0]} />
      <AmbientRing radius={6.6} color="#38bdf8" rotationSpeed={-0.05} tilt={[Math.PI / 4, -0.3, 0.2]} />
      <AmbientRing radius={8.0} color="#60a5fa" rotationSpeed={0.03} tilt={[Math.PI / 2.5, 0.4, -0.1]} />

      {/* 5. Orbes Luminosos Flotantes */}
      <FloatingDataOrb position={[-6.5, 0.5, -3]} color="#00f2fe" speed={1.2} size={0.28} />
      <FloatingDataOrb position={[6.5, 0.8, -4]} color="#38bdf8" speed={0.9} size={0.25} />
      <FloatingDataOrb position={[-4.5, 2.0, -5]} color="#ffffff" speed={1.5} size={0.18} />
      <FloatingDataOrb position={[5.5, -1.5, -2]} color="#00f2fe" speed={1.1} size={0.22} />
      <FloatingDataOrb position={[0, -2.0, -3]} color="#0284c7" speed={1.8} size={0.2} />
    </group>
  );
}
