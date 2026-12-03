import React from 'react';
import { Film, ShoppingBag, Coffee, Network, AlertTriangle, ArrowLeft } from 'lucide-react';
import netflixLogoImg from '../assets/netflix-3.png';
import logoUngrdImg from '../assets/Logo-UNGRD.png';

const B = {
  netflix:     { logo: netflixLogoImg, accent: '#e50914', t1: 'NEXUS', t2: '3D', sub: 'Analítica Multidimensional • Datos en Tiempo Real' },
  retail:      { icon: ShoppingBag,    accent: '#00f2fe', t1: 'NEXUS', t2: 'RETAIL', sub: 'Comercio Global • Análisis Transaccional' },
  bebidas:     { icon: Coffee,         accent: '#10b981', t1: 'NEXUS', t2: 'FMCG', sub: 'Bebidas Colombia • Inteligencia Regional' },
  nexus:       { icon: Network,        accent: '#f59e0b', t1: 'NEXUS', t2: 'CROSS', sub: 'Correlaciones Multi-Dataset • Big Data' },
  emergencias: { logo: logoUngrdImg,   accent: '#ff6b35', t1: 'UNGRD', t2: 'ALERTA', sub: 'Emergencias Colombia 2025 • Monitoreo Nacional' },
};

const tabs = [
  { id: 'netflix', label: '1. Netflix 3D', icon: Film },
  { id: 'retail', label: '2. Comercio Minorista', icon: ShoppingBag },
  { id: 'bebidas', label: '3. Bebidas Colombia', icon: Coffee },
  { id: 'nexus', label: '4. Nexo y Correlaciones', icon: Network },
  { id: 'emergencias', label: '5. Emergencias UNGRD', icon: AlertTriangle }
];

export default function Navbar({ activeTab, setActiveTab }) {
  const brand = B[activeTab] || B.netflix;
  const BIcon = brand.icon;
  return (
    <header className="glass-panel" style={{
      position: 'relative', zIndex: 20, margin: '4px 24px',
      padding: '8px 20px', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', gap: '12px', background: 'rgba(10,12,16,0.65)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '240px' }}>
        <a
          href="/"
          target="_top"
          className="glass-button"
          style={{
            padding: '5px 10px',
            fontSize: '0.72rem',
            color: '#cbd5e1',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '8px',
            flexShrink: 0
          }}
          title="Regresar al portafolio principal (0xraphael.com)"
        >
          <ArrowLeft size={13} />
          <span>Portafolio</span>
        </a>

        {brand.logo ? (
          <img src={brand.logo} alt="Logo" style={{ height: '26px', objectFit: 'contain', filter: `drop-shadow(0 0 8px ${brand.accent}80)` }} />
        ) : (
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `linear-gradient(135deg,${brand.accent}60,${brand.accent}15)`, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${brand.accent}88` }}>
            <BIcon size={18} color={brand.accent} />
          </div>
        )}
        <div>
          <h1 style={{ fontSize: '0.95rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#fff' }}>
            {brand.t1} <span style={{ color: brand.accent }}>{brand.t2}</span> ANALYTICS
          </h1>
          <p style={{ fontSize: '0.62rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{brand.sub}</p>
        </div>
      </div>
      <nav style={{ display: 'flex', gap: '6px' }}>
        {tabs.map((t) => {
          const Icon = t.icon; const isA = activeTab === t.id; const ac = B[t.id]?.accent || '#e50914';
          return (
            <button key={t.id} onClick={() => setActiveTab(t.id)} className="glass-button"
              style={isA ? { background: ac, borderColor: ac, color: '#fff', boxShadow: `0 0 14px ${ac}55` } : {}}>
              <Icon size={14} /><span style={{ fontSize: '0.78rem' }}>{t.label}</span>
            </button>
          );
        })}
      </nav>
      <div style={{ fontSize: '0.68rem', color: '#9ca3af', background: 'rgba(255,255,255,0.04)', padding: '5px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>
        🖱️ Rotar • Scroll zoom
      </div>
    </header>
  );
}
