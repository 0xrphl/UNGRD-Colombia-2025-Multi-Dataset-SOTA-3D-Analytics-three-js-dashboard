import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars, Float, Cylinder, Sparkles } from '@react-three/drei';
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

function BeverageCanMonolith({ position = [0, -0.2, -1.2] }) {
  const meshRef = useRef();

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.4;
      meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.6) * 0.08;
    }
  });

  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.6} floatIntensity={0.8}>
        <group ref={meshRef}>
          {/* Main Stylized Beverage Can */}
          <Cylinder args={[1.1, 1.1, 3.4, 32]}>
            <meshPhysicalMaterial
              color="#059669"
              roughness={0.15}
              metalness={0.9}
              clearcoat={1.0}
              clearcoatRoughness={0.1}
              emissive="#10b981"
              emissiveIntensity={0.35}
            />
          </Cylinder>

          {/* Top Lid Ring */}
          <Cylinder args={[1.05, 1.1, 0.2, 32]} position={[0, 1.8, 0]}>
            <meshStandardMaterial color="#ffffff" metalness={0.95} roughness={0.1} />
          </Cylinder>

          {/* Glowing Green Wireframe Contour */}
          <Cylinder args={[1.15, 1.15, 3.45, 24]}>
            <meshBasicMaterial
              color="#10b981"
              wireframe
              transparent
              opacity={0.4}
            />
          </Cylinder>

          <pointLight color="#10b981" intensity={5} distance={6} decay={2} />
        </group>
      </Float>

      <Sparkles count={50} scale={[6, 5, 4]} size={2.5} speed={0.4} color="#10b981" />
    </group>
  );
}

export default function Bebidas3DScene() {
  return (
    <group>
      {/* 1. Fondo Estelar Verde Esmeralda */}
      <Stars radius={50} depth={40} count={2200} factor={3.5} saturation={0.8} fade speed={1} />

      {/* 2. Escultura Central 3D de Bebidas FMCG */}
      <BeverageCanMonolith />

      {/* 3. Cuadrícula Esmeralda Futurista */}
      <gridHelper args={[30, 30, '#10b981', '#062d20']} position={[0, -3.2, 0]} />

      {/* 4. Anillos Orbitales Holográficos */}
      <AmbientRing radius={5.2} color="#10b981" rotationSpeed={0.07} tilt={[Math.PI / 3, 0.2, 0]} />
      <AmbientRing radius={6.6} color="#34d399" rotationSpeed={-0.05} tilt={[Math.PI / 4, -0.3, 0.2]} />
      <AmbientRing radius={8.0} color="#059669" rotationSpeed={0.03} tilt={[Math.PI / 2.5, 0.4, -0.1]} />

      {/* 5. Orbes Luminosos Flotantes */}
      <FloatingDataOrb position={[-6.5, 0.5, -3]} color="#10b981" speed={1.2} size={0.28} />
      <FloatingDataOrb position={[6.5, 0.8, -4]} color="#34d399" speed={0.9} size={0.25} />
      <FloatingDataOrb position={[-4.5, 2.0, -5]} color="#ffffff" speed={1.5} size={0.18} />
      <FloatingDataOrb position={[5.5, -1.5, -2]} color="#10b981" speed={1.1} size={0.22} />
      <FloatingDataOrb position={[0, -2.0, -3]} color="#047857" speed={1.8} size={0.2} />
    </group>
  );
}
