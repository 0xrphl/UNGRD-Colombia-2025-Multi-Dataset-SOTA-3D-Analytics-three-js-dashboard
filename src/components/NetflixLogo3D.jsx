import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, useTexture, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import netflixLogoImg from '../assets/netflix-3.png';

export default function NetflixLogo3D({ position = [0, 0, 0], scale = 1.2 }) {
  const meshRef = useRef();
  const lightRef = useRef();
  const [hovered, setHovered] = useState(false);

  // Load the netflix texture bundled by Vite
  const texture = useTexture(netflixLogoImg);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;

  // Gentle idle rotation & mouse hover responsiveness
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (hovered ? 0.8 : 0.25);
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.15;
    }
  });

  return (
    <group position={position} scale={scale}>
      <Float speed={2} rotationIntensity={0.6} floatIntensity={0.8}>
        <group
          ref={meshRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          {/* Main 3D Monolith Base with High-End Glass & Metallic Finish */}
          <RoundedBox
            args={[3.6, 2.2, 0.4]}
            radius={0.12}
            smoothness={4}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#0d0f12"
              roughness={0.15}
              metalness={0.9}
              clearcoat={1.0}
              clearcoatRoughness={0.1}
              reflectivity={0.9}
              envMapIntensity={2.0}
            />
          </RoundedBox>

          {/* Front Logo Emblem Plane */}
          <mesh position={[0, 0, 0.21]}>
            <planeGeometry args={[3.2, 1.8]} />
            <meshBasicMaterial
              map={texture}
              transparent={true}
              toneMapped={false}
            />
          </mesh>

          {/* Back Logo Emblem Plane (for full 360 degree viewing) */}
          <mesh position={[0, 0, -0.21]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[3.2, 1.8]} />
            <meshBasicMaterial
              map={texture}
              transparent={true}
              toneMapped={false}
            />
          </mesh>

          {/* Glowing Red Edge Halo */}
          <RoundedBox
            args={[3.65, 2.25, 0.38]}
            radius={0.13}
            smoothness={4}
          >
            <meshBasicMaterial
              color="#e50914"
              wireframe
              transparent
              opacity={hovered ? 0.8 : 0.35}
            />
          </RoundedBox>

          {/* Dynamic Point Light casting red glow around the emblem */}
          <pointLight
            ref={lightRef}
            color="#e50914"
            intensity={hovered ? 8 : 4}
            distance={5}
            decay={2}
          />
        </group>
      </Float>

      {/* Orbiting Red & Gold Cinematic Sparks */}
      <Sparkles
        count={60}
        scale={[6, 4, 4]}
        size={2.5}
        speed={0.4}
        color={hovered ? "#ff3344" : "#e50914"}
      />
    </group>
  );
}