/**
 * Emergencias3DScene.jsx – Escena 3D ambiental (sin esfera central).
 * El globo MapTiler se renderiza como capa DOM aparte.
 * Aquí solo partículas, anillos, chispas, ondas sísmicas y llamas.
 */
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function Ring({ radius, color, speed = 0.05, tilt = [0,0,0] }) {
  const r = useRef();
  useFrame((_,dt) => { if (r.current) r.current.rotation.z += dt * speed; });
  return (<group rotation={tilt}><mesh ref={r}><ringGeometry args={[radius-0.02,radius+0.02,64]}/><meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.25}/></mesh></group>);
}

function SeismicWave({ position, color='#ff6b35', offset=0 }) {
  const r = useRef();
  useFrame(s => { if (r.current) { const t=((s.clock.elapsedTime+offset)*0.4)%1; r.current.scale.setScalar(1+t*5); r.current.material.opacity=0.45*(1-t); }});
  return (<mesh ref={r} position={position} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[0.6,0.8,48]}/><meshBasicMaterial color={color} transparent opacity={0.45} side={THREE.DoubleSide}/></mesh>);
}

function FireColumn({ position, height=2, color='#ff6b35' }) {
  const r = useRef();
  useFrame(s => { if (r.current) { const t=s.clock.elapsedTime; r.current.scale.y=0.7+Math.sin(t*3+position[0])*0.3; r.current.material.opacity=0.22+Math.sin(t*4)*0.1; }});
  return (<mesh ref={r} position={position}><coneGeometry args={[0.15,height,8]}/><meshBasicMaterial color={color} transparent opacity={0.25}/></mesh>);
}

/* ── Grupo raíz con auto-rotación lenta ── */
function AutoRotate({ children }) {
  const r = useRef();
  useFrame((_,dt) => { if (r.current) r.current.rotation.y += dt * 0.03; });
  return <group ref={r}>{children}</group>;
}

export default function Emergencias3DScene() {
  return (
    <AutoRotate>
      <Stars radius={50} depth={40} count={1800} factor={3.5} saturation={0.6} fade speed={1}/>
      <gridHelper args={[30,30,'#ff6b35','#1a1207']} position={[0,-3.2,0]}/>
      <SeismicWave position={[0,-3.15,0]} offset={0}/>
      <SeismicWave position={[0,-3.15,0]} offset={0.5}/>
      <SeismicWave position={[-4,-3.15,3]} color="#e50914" offset={0.3}/>
      <SeismicWave position={[4,-3.15,-2]} color="#f59e0b" offset={0.7}/>
      <FireColumn position={[-5.5,-2.2,-2.5]} height={2} color="#e50914"/>
      <FireColumn position={[5.8,-2.2,-3]} height={1.8} color="#ff6b35"/>
      <FireColumn position={[-3.2,-2.2,4.2]} height={1.5} color="#f59e0b"/>
      <FireColumn position={[3.8,-2.2,3.8]} height={2.2} color="#e50914"/>
      <Ring radius={5.4} color="#ff6b35" speed={0.06} tilt={[Math.PI/3,0.2,0]}/>
      <Ring radius={7} color="#e50914" speed={-0.04} tilt={[Math.PI/4,-0.3,0.2]}/>
      <Ring radius={8.5} color="#f59e0b" speed={0.025} tilt={[Math.PI/2.5,0.4,-0.1]}/>
      <Sparkles count={70} scale={[12,7,7]} size={3} speed={0.7} color="#ff6b35"/>
      <Sparkles count={35} scale={[9,5,5]} size={2} speed={0.4} color="#e50914"/>
      <Sparkles count={20} scale={[6,8,6]} size={1.5} speed={1} color="#f59e0b"/>
    </AutoRotate>
  );
}
