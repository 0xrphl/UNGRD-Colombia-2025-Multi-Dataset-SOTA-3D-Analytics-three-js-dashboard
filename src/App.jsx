import React, { useState } from 'react';
import Canvas3D from './components/Canvas3D';
import Navbar from './components/Navbar';
import Netflix3DScene from './components/Netflix3DScene';
import NetflixDashboardOverlay from './components/NetflixDashboardOverlay';
import Retail3DScene from './components/Retail3DScene';
import RetailDashboardOverlay from './components/RetailDashboardOverlay';
import Bebidas3DScene from './components/Bebidas3DScene';
import BebidasDashboardOverlay from './components/BebidasDashboardOverlay';
import Correlation3DScene from './components/Correlation3DScene';
import NexusDashboardOverlay from './components/NexusDashboardOverlay';
import Emergencias3DScene from './components/emergencias/Emergencias3DScene';
import EmergenciasDashboardOverlay from './components/emergencias/EmergenciasDashboardOverlay';

export default function App() {
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('tab') || 'emergencias';
    } catch {
      return 'emergencias';
    }
  });

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: '#0a0c10' }}>
      {/* 3D WebGL Canvas Layer (Fondo Espacial 3D Continuo con Esculturas y Efectos) */}
      <Canvas3D>
        {activeTab === 'netflix' && <Netflix3DScene />}
        {activeTab === 'retail' && <Retail3DScene />}
        {activeTab === 'bebidas' && <Bebidas3DScene />}
        {activeTab === 'nexus' && <Correlation3DScene />}
        {activeTab === 'emergencias' && <Emergencias3DScene />}
      </Canvas3D>

      {/* Barra Superior Cristalina de Navegación */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Capas Frontales 2D Transparentes con Gráficas SOTA y Tarjetas de Región/Mapa */}
      {activeTab === 'netflix' && <NetflixDashboardOverlay />}
      {activeTab === 'retail' && <RetailDashboardOverlay />}
      {activeTab === 'bebidas' && <BebidasDashboardOverlay />}
      {activeTab === 'nexus' && <NexusDashboardOverlay />}
      {activeTab === 'emergencias' && <EmergenciasDashboardOverlay />}
    </div>
  );
}

