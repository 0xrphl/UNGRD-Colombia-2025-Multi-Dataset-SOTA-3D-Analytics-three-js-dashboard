import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars, Float, Line, Sphere, Sparkles } from '@react-three/drei';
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

function CorrelationNode({ position, color, size = 0.55 }) {
  const sphereRef = useRef();

  useFrame((state) => {
    if (sphereRef.current) {
      sphereRef.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 1.8 + position[0]) * 0.2;
    }
  });

  return (
    <group position={position}>
      <mesh ref={sphereRef}>
        <sphereGeometry args={[size, 32, 32]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.15}
          metalness={0.85}
          clearcoat={1.0}
          emissive={color}
          emissiveIntensity={0.6}
        />
      </mesh>
      <pointLight color={color} intensity={3} distance={5} decay={2} />
    </group>
  );
}

export default function Correlation3DScene() {
  const netflixNode = [-4.5, 0.5, -1];
  const retailNode = [4.5, 0.5, -1];
  const bebidasNode = [0, -1.2, -2.5];
  const centerNexus = [0, 1.2, -1.5];

  return (
    <group>
      {/* 1. Fondo Estelar Ámbar / Espacial */}
      <Stars radius={50} depth={40} count={2200} factor={3.5} saturation={0.8} fade speed={1} />

      {/* 2. Cuadrícula Tecnológica Ámbar */}
      <gridHelper args={[30, 30, '#f59e0b', '#261b07']} position={[0, -3.2, 0]} />

      {/* 3. Nodos 3D del Grafo de Correlación */}
      <CorrelationNode position={centerNexus} color="#f59e0b" size={0.7} />
      <CorrelationNode position={netflixNode} color="#e50914" size={0.5} />
      <CorrelationNode position={retailNode} color="#00f2fe" size={0.5} />
      <CorrelationNode position={bebidasNode} color="#10b981" size={0.5} />

      {/* 4. Rayos de Conexión Láser Luminosos */}
      <Line points={[netflixNode, centerNexus]} color="#e50914" lineWidth={3} />
      <Line points={[retailNode, centerNexus]} color="#00f2fe" lineWidth={3} />
      <Line points={[bebidasNode, centerNexus]} color="#10b981" lineWidth={3} />
      <Line points={[netflixNode, retailNode]} color="#f59e0b" lineWidth={2} dashed />

      {/* 5. Anillos Orbitales Holográficos */}
      <AmbientRing radius={5.2} color="#f59e0b" rotationSpeed={0.06} tilt={[Math.PI / 3, 0.2, 0]} />
      <AmbientRing radius={6.8} color="#e50914" rotationSpeed={-0.04} tilt={[Math.PI / 4, -0.3, 0.2]} />
      <AmbientRing radius={8.2} color="#00f2fe" rotationSpeed={0.03} tilt={[Math.PI / 2.5, 0.4, -0.1]} />

      {/* 6. Chispas Flotantes Doradas */}
      <Sparkles count={50} scale={[8, 5, 5]} size={2.5} speed={0.4} color="#f59e0b" />
    </group>
  );
}
