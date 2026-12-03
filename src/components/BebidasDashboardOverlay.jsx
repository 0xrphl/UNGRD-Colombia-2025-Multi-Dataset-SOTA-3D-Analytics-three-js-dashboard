import React from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Coffee, MapPin, Award, Store } from 'lucide-react';
import data from '../data/bebidas_summary.json';
import Globe3DWidget from './Globe3DWidget';

export default function BebidasDashboardOverlay() {
  const { total_revenue_cop, total_units_sold, avg_unit_price_cop, brands, regions, retailers } = data;

  const brandColors = ['#e11d48', '#f59e0b', '#10b981', '#00f2fe', '#8b5cf6'];

  const brandPie = brands.map((b, idx) => ({
    name: b.brand,
    value: b.units,
    revenueM: (b.revenue / 1000000).toFixed(1),
    color: brandColors[idx % brandColors.length]
  }));

  const regionData = regions.map(r => ({
    name: r.region,
    revenueM: Math.round(r.revenue / 1000000),
    units: r.units
  }));

  const colombiaPlaces = [
    { name: 'Meta', coords: [-73.5, 3.5], value: '$77.8M COP', sub: '15,657 unidades (Orinoquía)' },
    { name: 'Valle del Cauca', coords: [-76.5, 3.8], value: '$76.1M COP', sub: '14,245 unidades (Pacífica)' },
    { name: 'Casanare', coords: [-71.5, 5.3], value: '$69.7M COP', sub: '14,061 unidades (Orinoquía)' },
    { name: 'Vichada', coords: [-69.5, 4.4], value: '$62.8M COP', sub: '10,969 unidades (Orinoquía)' },
    { name: 'Nariño', coords: [-77.5, 1.3], value: '$58.8M COP', sub: '11,841 unidades (Pacífica)' },
    { name: 'Chocó', coords: [-76.8, 5.7], value: '$58.4M COP', sub: '11,843 unidades (Pacífica)' },
    { name: 'Guaviare', coords: [-72.5, 2.5], value: '$57.0M COP', sub: '10,155 unidades (Amazonía)' },
    { name: 'Arauca', coords: [-70.8, 6.7], value: '$53.2M COP', sub: '10,796 unidades (Orinoquía)' },
    { name: 'Cauca', coords: [-76.8, 2.5], value: '$50.6M COP', sub: '11,157 unidades (Pacífica)' },
    { name: 'Amazonas', coords: [-71.5, -1.5], value: '$45.6M COP', sub: '9,265 unidades (Amazonía)' },
    { name: 'Bogotá D.C.', coords: [-74.07, 4.71], value: '$35.4M COP', sub: '6,774 unidades (Andina)' },
    { name: 'Antioquia', coords: [-75.5, 6.5], value: '$23.1M COP', sub: '4,614 unidades (Andina)' },
    { name: 'Atlántico', coords: [-74.9, 10.7], value: '$36.2M COP', sub: '7,298 unidades (Caribe)' }
  ];

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
      {/* Top HUD Header */}
      <div style={{ padding: '60px 28px 0 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="glass-surface" style={{ pointerEvents: 'auto', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, rgba(16,185,129,0.5), rgba(16,185,129,0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(16,185,129,0.6)' }}>
            <Coffee size={20} color="#10b981" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#fff' }}>Mercado de Bebidas en Colombia 3D</h2>
              <span style={{ fontSize: '0.62rem', color: '#10b981', background: 'rgba(16,185,129,0.15)', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>1,000 TRANSACCIONES</span>
            </div>
            <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Distribución geográfica regional, marcas líderes y canales FMCG</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', pointerEvents: 'auto' }}>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>VENTAS TOTALES</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#10b981' }}>${(total_revenue_cop / 1000000).toFixed(1)}M <span style={{ fontSize: '0.65rem', color: '#9ca3af' }}>COP</span></p>
          </div>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>UNIDADES VENDIDAS</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#00f2fe' }}>{total_units_sold.toLocaleString()}</p>
          </div>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>PRECIO PROMEDIO</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#f59e0b' }}>${Math.round(avg_unit_price_cop).toLocaleString()} COP</p>
          </div>
        </div>
      </div>

      {/* Amplified Wings Layout (460px width on both sides, OPEN 3D CENTER) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'stretch', padding: '14px 28px 24px 28px', flex: 1, minHeight: 0 }}>
        {/* Left Wing */}
        <div style={{ width: '460px', display: 'flex', flexDirection: 'column', gap: '14px', pointerEvents: 'auto' }}>
          {/* Card 1: Regional Revenue Bar Chart */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={16} color="#10b981" />
                <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Ventas por Región Natural ($M COP)</h3>
              </div>
              <span style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: 700 }}>Top: Amazonía $275M</span>
            </div>

            <div style={{ flex: 1, width: '100%', minHeight: '130px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionData} margin={{ top: 8, right: 10, left: -15, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <Tooltip content={({ active, payload }) => active && payload && payload.length ? (
                    <div style={{ background: '#0a0c10', border: '1px solid rgba(16,185,129,0.5)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem' }}>
                      <p style={{ color: '#10b981', fontWeight: 800 }}>{payload[0].payload.name}</p>
                      <p style={{ color: '#fff' }}>Ventas: ${payload[0].payload.revenueM}M COP</p>
                      <p style={{ color: '#9ca3af', fontSize: '0.7rem' }}>Volumen: {payload[0].payload.units.toLocaleString()} unidades</p>
                    </div>
                  ) : null} />
                  <Bar dataKey="revenueM" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p style={{ fontSize: '0.62rem', color: '#9ca3af', textAlign: 'center', marginTop: '4px' }}>Amazonía y Orinoquía concentran el 43.4% del consumo total</p>
          </div>

          {/* Card 2: Brand Share Donut */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Award size={16} color="#10b981" />
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Cuota de Mercado por Marcas</h3>
            </div>
            <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '120px' }}>
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie data={brandPie} cx="50%" cy="50%" innerRadius={36} outerRadius={54} paddingAngle={5} dataKey="value">
                    {brandPie.map((e, i) => <Cell key={i} fill={e.color} stroke="none" />)}
                  </Pie>
                  <Tooltip formatter={(v, n, item) => [`${v.toLocaleString()} uds ($${item.payload.revenueM}M COP)`, n]} contentStyle={{ background: '#0a0c10', borderRadius: '8px', fontSize: '0.75rem' }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', textAlign: 'center', pointerEvents: 'none' }}>
                <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>5</span>
                <span style={{ display: 'block', fontSize: '0.55rem', color: '#9ca3af' }}>MARCAS</span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              {brandPie.map((b, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: b.color }} />
                  <span style={{ fontSize: '0.68rem', color: '#fff', whiteSpace: 'nowrap' }}>{b.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center Zone: OPEN FOR 3D BEVERAGE CAN MONOLITH WITH ROTATION */}
        <div style={{ flex: 1, pointerEvents: 'none' }} />

        {/* Right Wing */}
        <div style={{ width: '460px', display: 'flex', flexDirection: 'column', gap: '14px', pointerEvents: 'auto' }}>
          {/* Card 3: 3D Globe Map (Colombia Zoom) */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1.2, display: 'flex', flexDirection: 'column' }}>
            <Globe3DWidget
              places={colombiaPlaces}
              title="Globo 3D: Departamentos y Regiones de Colombia"
              accentColor="#10b981"
              isColombia={true}
            />
          </div>

          {/* Card 4: FMCG Retailers Channels */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 0.9, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Store size={16} color="#10b981" />
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Canales Minoristas FMCG</h3>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', gap: '6px' }}>
              {retailers.map((r, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '2px' }}>
                    <span style={{ color: '#fff', fontWeight: 500 }}>{r.retailer}</span>
                    <span style={{ color: '#00f2fe', fontWeight: 700 }}>${(r.revenue / 1000000).toFixed(1)}M <span style={{ color: '#9ca3af', fontSize: '0.62rem', fontWeight: 400 }}>({r.units.toLocaleString()} uds)</span></span>
                  </div>
                  <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ width: `${(r.revenue / retailers[2].revenue) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #10b981, #00f2fe)', borderRadius: '2px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
