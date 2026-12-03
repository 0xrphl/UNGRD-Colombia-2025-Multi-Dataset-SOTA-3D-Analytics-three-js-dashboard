import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Network, Activity, GitMerge, Layers } from 'lucide-react';
import crossData from '../data/cross_summary.json';
import Globe3DWidget from './Globe3DWidget';

export default function NexusDashboardOverlay() {
  const { correlation_coefficient, total_entities_analyzed } = crossData;

  const overlapData = [
    { month: 'Mayo', retail: 770, netflix: 556 },
    { month: 'Junio', retail: 761, netflix: 620 },
    { month: 'Julio', retail: 719, netflix: 690 },
    { month: 'Agosto', retail: 759, netflix: 740 },
    { month: 'Septiembre', retail: 1058, netflix: 820 },
    { month: 'Octubre', retail: 1154, netflix: 910 },
    { month: 'Noviembre', retail: 1509, netflix: 1146 }
  ];

  const synthesisCards = [
    { title: 'Streaming vs Comercio (r=0.90)', desc: 'Correlación temporal directa durante Q4 entre estrenos digitales y gasto de hogares.', color: '#e50914' },
    { title: 'Concentración Geográfica', desc: 'Alta superposición entre mercados de suscripción global (US, UK) y nodos de facturación e-commerce.', color: '#00f2fe' },
    { title: 'Logística FMCG en Colombia', desc: 'El consumo de bebidas refleja patrones de demanda en centros urbanos alineados a la digitalización.', color: '#10b981' }
  ];

  const nexusPlaces = [
    { name: 'Estados Unidos (Streaming Hub)', coords: [-98.5, 39.8], value: '3,683 títulos de Netflix', sub: 'Epicentro de estrenos digitales' },
    { name: 'Reino Unido (Cross-E-commerce)', coords: [-1.2, 52.5], value: '$9,025,222 USD / 803 títulos', sub: 'Mayor corredor de comercio digital' },
    { name: 'Europa Central (Alemania / Francia)', coords: [6.5, 48.5], value: '$438k USD / 592 títulos', sub: 'Sincronía transfronteriza alta' },
    { name: 'Colombia (Mercado Emergente FMCG)', coords: [-74.3, 4.5], value: '$1,236.9M COP / 52 títulos', sub: '251,573 unidades distribuidas' },
    { name: 'Asia Pacífico (Japón / Australia)', coords: [136.0, 5.0], value: '316 títulos / $138k USD', sub: 'Mercados de alta tasa de adopción' }
  ];

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
      {/* Top HUD Header */}
      <div style={{ padding: '60px 28px 0 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="glass-surface" style={{ pointerEvents: 'auto', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, rgba(245,158,11,0.5), rgba(245,158,11,0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(245,158,11,0.6)' }}>
            <Network size={20} color="#f59e0b" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#fff' }}>Nexo y Correlaciones Multi-Dataset 3D</h2>
              <span style={{ fontSize: '0.62rem', color: '#f59e0b', background: 'rgba(245,158,11,0.15)', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>PEARSON r = {correlation_coefficient}</span>
            </div>
            <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Síntesis big data entre streaming digital, e-commerce global y consumo FMCG</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', pointerEvents: 'auto' }}>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>REGISTROS PROCESADOS</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#f59e0b' }}>{total_entities_analyzed.toLocaleString()}</p>
          </div>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>CORRELACIÓN TEMPORAL</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#10b981' }}>Muy Fuerte (+90%)</p>
          </div>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>PICO CONVERGENTE</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#00f2fe' }}>Trimestre Q4</p>
          </div>
        </div>
      </div>

      {/* Amplified Wings Layout (460px width on both sides, OPEN 3D CENTER) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'stretch', padding: '14px 28px 24px 28px', flex: 1, minHeight: 0 }}>
        {/* Left Wing */}
        <div style={{ width: '460px', display: 'flex', flexDirection: 'column', gap: '14px', pointerEvents: 'auto' }}>
          {/* Card 1: Seasonal Sync AreaChart */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={16} color="#f59e0b" />
                <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Sincronía Temporal: Comercio vs Streaming</h3>
              </div>
              <div style={{ display: 'flex', gap: '8px', fontSize: '0.65rem' }}>
                <span style={{ color: '#00f2fe', fontWeight: 700 }}>● Comercio ($k)</span>
                <span style={{ color: '#e50914', fontWeight: 700 }}>● Netflix (Títulos)</span>
              </div>
            </div>

            <div style={{ flex: 1, width: '100%', minHeight: '130px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overlapData} margin={{ top: 8, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="nexusRetGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00f2fe" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#00f2fe" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="nexusNetGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e50914" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#e50914" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <Tooltip content={({ active, payload }) => active && payload && payload.length ? (
                    <div style={{ background: '#0a0c10', border: '1px solid rgba(245,158,11,0.5)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem' }}>
                      <p style={{ color: '#f59e0b', fontWeight: 800 }}>{payload[0].payload.month}</p>
                      <p style={{ color: '#00f2fe' }}>Comercio: ${payload[0].payload.retail}k USD</p>
                      <p style={{ color: '#e50914' }}>Netflix: {payload[0].payload.netflix} estrenos</p>
                    </div>
                  ) : null} />
                  <Area type="monotone" dataKey="retail" stroke="#00f2fe" strokeWidth={2.5} fill="url(#nexusRetGrad)" />
                  <Area type="monotone" dataKey="netflix" stroke="#e50914" strokeWidth={2.5} fill="url(#nexusNetGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p style={{ fontSize: '0.62rem', color: '#9ca3af', textAlign: 'center', marginTop: '4px' }}>Aceleración convergente en Q4: picos concurrentes en gasto e inventario digital</p>
          </div>

          {/* Card 2: Big Data Pipeline */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <GitMerge size={16} color="#f59e0b" />
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Pipeline de Datos Cruzados</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, justifyContent: 'space-around' }}>
              <div className="glass-surface-subtle" style={{ padding: '8px 12px' }}>
                <span style={{ fontSize: '0.6rem', color: '#9ca3af' }}>3 DATASETS LIMPIADOS & INTEGRADOS</span>
                <p style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>Normalización Z-Score & Temporal</p>
                <p style={{ fontSize: '0.62rem', color: '#10b981' }}>539,897 entidades sincronizadas</p>
              </div>
              <div className="glass-surface-subtle" style={{ padding: '8px 12px' }}>
                <span style={{ fontSize: '0.6rem', color: '#9ca3af' }}>NÓDULO PRINCIPAL DE SÍNTESIS</span>
                <p style={{ fontSize: '0.88rem', fontWeight: 800, color: '#00f2fe' }}>E-Commerce & Digital Home Consumption</p>
                <p style={{ fontSize: '0.62rem', color: '#9ca3af' }}>Modelado geométrico tridimensional en tiempo real</p>
              </div>
            </div>
          </div>
        </div>

        {/* Center Zone: OPEN FOR 3D CONSTELLATION NODES & ORBITCONTROLS */}
        <div style={{ flex: 1, pointerEvents: 'none' }} />

        {/* Right Wing */}
        <div style={{ width: '460px', display: 'flex', flexDirection: 'column', gap: '14px', pointerEvents: 'auto' }}>
          {/* Card 3: 3D Globe Map */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1.2, display: 'flex', flexDirection: 'column' }}>
            <Globe3DWidget
              places={nexusPlaces}
              title="Globo 3D: Nodos de Superposición Geográfica"
              accentColor="#f59e0b"
              initialCenter={[15, 30]}
            />
          </div>

          {/* Card 4: Multi-Dataset Strategic Insights */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 0.9, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Layers size={16} color="#f59e0b" />
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Hallazgos Estratégicos Cruzados</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {synthesisCards.map((c, i) => (
                <div key={i} style={{ padding: '6px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', borderLeft: `3px solid ${c.color}` }}>
                  <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#fff', marginBottom: '1px' }}>{c.title}</p>
                  <p style={{ fontSize: '0.62rem', color: '#9ca3af', lineHeight: 1.3 }}>{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
