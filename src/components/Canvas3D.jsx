import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';

export default function Canvas3D({ children }) {
  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}>
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 6, 14]} fov={45} />
        <ambientLight intensity={0.7} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1.5}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, 10, -10]} intensity={1} color="#00f2fe" />
        <pointLight position={[10, 5, 10]} intensity={1.2} color="#e50914" />
        <directionalLight position={[0, -10, 0]} intensity={0.4} color="#10b981" />

        <Suspense fallback={null}>
          {children}
        </Suspense>

        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2 - 0.05}
          minDistance={4}
          maxDistance={28}
        />
      </Canvas>
    </div>
  );
}