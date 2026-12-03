import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ShoppingBag, TrendingUp, Package, DollarSign } from 'lucide-react';
import data from '../data/retail_summary.json';
import Globe3DWidget from './Globe3DWidget';

export default function RetailDashboardOverlay() {
  const { total_revenue, total_orders, total_customers, avg_order_value, monthly_timeline, top_products } = data;

  const formattedTimeline = monthly_timeline.map(m => ({
    ...m,
    revenueK: Math.round(m.revenue / 1000)
  }));

  const retailPlaces = [
    { name: 'Reino Unido', coords: [-1.2, 52.5], value: '$9,025,222 USD', sub: '4,263,829 unidades (84.6% ventas)' },
    { name: 'Países Bajos', coords: [5.3, 52.1], value: '$285,446 USD', sub: '200,128 unidades vendidas' },
    { name: 'Irlanda (EIRE)', coords: [-8.2, 53.4], value: '$283,453 USD', sub: '142,637 unidades vendidas' },
    { name: 'Alemania', coords: [10.4, 51.1], value: '$228,867 USD', sub: '117,448 unidades vendidas' },
    { name: 'Francia', coords: [2.3, 46.2], value: '$209,715 USD', sub: '110,480 unidades vendidas' },
    { name: 'Australia', coords: [133.7, -25.2], value: '$138,521 USD', sub: '83,653 unidades transoceánicas' },
    { name: 'Suiza', coords: [8.2, 46.8], value: '$56,443 USD', sub: '30,325 unidades vendidas' },
    { name: 'España', coords: [-3.7, 40.4], value: '$54,774 USD', sub: '26,824 unidades vendidas' },
    { name: 'Bélgica', coords: [4.4, 50.5], value: '$40,910 USD', sub: '23,152 unidades vendidas' }
  ];

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
      {/* Top HUD Header */}
      <div style={{ padding: '60px 28px 0 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="glass-surface" style={{ pointerEvents: 'auto', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, rgba(0,242,254,0.5), rgba(0,242,254,0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(0,242,254,0.6)' }}>
            <ShoppingBag size={20} color="#00f2fe" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#fff' }}>Comercio Minorista Global 3D</h2>
              <span style={{ fontSize: '0.62rem', color: '#00f2fe', background: 'rgba(0,242,254,0.15)', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>19,960 PEDIDOS</span>
            </div>
            <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Rendimiento transaccional B2B/B2C, exportaciones e ingresos</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', pointerEvents: 'auto' }}>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>FACTURACIÓN TOTAL</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#00f2fe' }}>${(total_revenue / 1000000).toFixed(2)}M</p>
          </div>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>CLIENTES ÚNICOS</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#10b981' }}>{total_customers.toLocaleString()}</p>
          </div>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>TICKET PROMEDIO</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#f59e0b' }}>${avg_order_value.toFixed(1)}</p>
          </div>
        </div>
      </div>

      {/* Amplified Wings Layout (460px width on both sides, OPEN 3D CENTER) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'stretch', padding: '14px 28px 24px 28px', flex: 1, minHeight: 0 }}>
        {/* Left Wing */}
        <div style={{ width: '460px', display: 'flex', flexDirection: 'column', gap: '14px', pointerEvents: 'auto' }}>
          {/* Card 1: Monthly Timeline */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <TrendingUp size={16} color="#00f2fe" />
                <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Evolución Mensual de Facturación ($k USD)</h3>
              </div>
              <span style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: 700 }}>Pico: Nov $1.51M</span>
            </div>

            <div style={{ flex: 1, width: '100%', minHeight: '130px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formattedTimeline} margin={{ top: 8, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="retailRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00f2fe" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#00f2fe" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} tickLine={false} tickFormatter={(val) => val.slice(5)} />
                  <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <Tooltip content={({ active, payload }) => active && payload && payload.length ? (
                    <div style={{ background: '#0a0c10', border: '1px solid rgba(0,242,254,0.5)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem' }}>
                      <p style={{ color: '#00f2fe', fontWeight: 800 }}>{payload[0].payload.month}</p>
                      <p style={{ color: '#fff' }}>Ventas: ${payload[0].payload.revenue.toLocaleString()} USD</p>
                      <p style={{ color: '#9ca3af', fontSize: '0.7rem' }}>Pedidos: {payload[0].payload.orders.toLocaleString()}</p>
                    </div>
                  ) : null} />
                  <Area type="monotone" dataKey="revenueK" stroke="#00f2fe" strokeWidth={2.5} fill="url(#retailRevGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p style={{ fontSize: '0.62rem', color: '#9ca3af', textAlign: 'center', marginTop: '4px' }}>Crecimiento exponencial en Q4 impulsado por compras navideñas e inventarios</p>
          </div>

          {/* Card 2: Top Products */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Package size={16} color="#00f2fe" />
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Productos Líderes en Facturación</h3>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', gap: '6px' }}>
              {top_products.slice(0, 5).map((p, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem' }}>
                    <span style={{ color: '#fff', fontWeight: 500, maxWidth: '240px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.description}</span>
                    <span style={{ color: '#00f2fe', fontWeight: 700 }}>${(p.revenue / 1000).toFixed(0)}k <span style={{ color: '#9ca3af', fontSize: '0.62rem', fontWeight: 400 }}>({p.quantity.toLocaleString()} uds)</span></span>
                  </div>
                  <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ width: `${(p.revenue / top_products[0].revenue) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #00f2fe, #10b981)', borderRadius: '2px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center Zone: OPEN FOR 3D RETAIL MONOLITH & ORBITCONTROLS */}
        <div style={{ flex: 1, pointerEvents: 'none' }} />

        {/* Right Wing */}
        <div style={{ width: '460px', display: 'flex', flexDirection: 'column', gap: '14px', pointerEvents: 'auto' }}>
          {/* Card 3: 3D Globe Map */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1.2, display: 'flex', flexDirection: 'column' }}>
            <Globe3DWidget
              places={retailPlaces}
              title="Globo 3D: Destinos Mundiales de Exportación"
              accentColor="#00f2fe"
              initialCenter={[10, 50]}
            />
          </div>

          {/* Card 4: Strategic Trade KPIs */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 0.9, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <DollarSign size={16} color="#00f2fe" />
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Métricas Comerciales Clave</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, justifyContent: 'space-around' }}>
              <div className="glass-surface-subtle" style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>DOMINIO REINO UNIDO</p>
                  <p style={{ fontSize: '0.88rem', fontWeight: 800, color: '#00f2fe' }}>84.6% de ingresos</p>
                </div>
                <span style={{ fontSize: '0.68rem', color: '#10b981', fontWeight: 700 }}>$9,025,222 USD</span>
              </div>
              <div className="glass-surface-subtle" style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>RECURRENCIA B2B</p>
                  <p style={{ fontSize: '0.88rem', fontWeight: 800, color: '#10b981' }}>4.6 Pedidos/Cliente</p>
                </div>
                <span style={{ fontSize: '0.68rem', color: '#10b981', fontWeight: 700 }}>4,338 compradores</span>
              </div>
              <div className="glass-surface-subtle" style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>CRECIMIENTO Q4</p>
                  <p style={{ fontSize: '0.88rem', fontWeight: 800, color: '#f59e0b' }}>+34% en temporada alta</p>
                </div>
                <span style={{ fontSize: '0.68rem', color: '#f59e0b', fontWeight: 700 }}>2,769 pedidos/mes</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
