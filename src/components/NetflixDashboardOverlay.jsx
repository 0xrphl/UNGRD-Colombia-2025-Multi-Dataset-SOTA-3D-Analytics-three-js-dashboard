import React, { useState } from 'react';
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Film, BarChart3, Layers, Award } from 'lucide-react';
import data from '../data/netflix_summary.json';
import Globe3DWidget from './Globe3DWidget';

export default function NetflixDashboardOverlay() {
  const { timeline, movie_count, tv_count, total_titles, top_genres } = data;
  const [metricMode, setMetricMode] = useState('total');
  const moviePct = Math.round((movie_count / total_titles) * 100);
  const tvPct = 100 - moviePct;

  const pieData = [
    { name: 'Películas', value: movie_count, color: '#e50914' },
    { name: 'Series', value: tv_count, color: '#4b5563' }
  ];

  const recent = timeline.slice(-10);
  const topGenres = top_genres.slice(0, 5);

  const netflixPlaces = [
    { name: 'Estados Unidos', coords: [-98.5, 39.8], value: '3,683 títulos', sub: 'Centro de producción principal' },
    { name: 'India', coords: [78.9, 20.6], value: '1,046 títulos', sub: 'Hub de cine asiático' },
    { name: 'Reino Unido', coords: [-1.2, 52.5], value: '803 títulos', sub: 'Series y dramas europeos' },
    { name: 'Canadá', coords: [-106.3, 56.1], value: '445 títulos', sub: 'Coproducciones norteamericanas' },
    { name: 'Francia', coords: [2.3, 46.2], value: '393 títulos', sub: 'Cine de autor y documentales' },
    { name: 'Japón', coords: [138.2, 36.2], value: '316 títulos', sub: 'Anime y producciones originales' },
    { name: 'España', coords: [-3.7, 40.4], value: '232 títulos', sub: 'Ficción en español líder' },
    { name: 'Corea del Sur', coords: [127.7, 35.9], value: '231 títulos', sub: 'K-Dramas de alcance global' },
    { name: 'Alemania', coords: [10.4, 51.1], value: '199 títulos', sub: 'Thrillers y coproducciones' },
    { name: 'México', coords: [-102.5, 23.6], value: '169 títulos', sub: 'Producción hispanohablante' },
    { name: 'Colombia', coords: [-74.3, 4.5], value: '52 títulos', sub: 'Series originales y documentales' }
  ];

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
      {/* Top HUD Header */}
      <div style={{ padding: '60px 28px 0 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="glass-surface" style={{ pointerEvents: 'auto', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, rgba(229,9,20,0.5), rgba(229,9,20,0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(229,9,20,0.6)' }}>
            <Film size={20} color="#e50914" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#fff' }}>Catálogo Global de Netflix</h2>
              <span style={{ fontSize: '0.62rem', color: '#e50914', background: 'rgba(229,9,20,0.15)', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>8,793 REGISTROS</span>
            </div>
            <p style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Topografía de catálogo, estrategia y distribución geográfica</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', pointerEvents: 'auto' }}>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>TÍTULOS</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#00f2fe' }}>{total_titles.toLocaleString()}</p>
          </div>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>CINE / TV</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>{moviePct}% / {tvPct}%</p>
          </div>
          <div className="glass-surface-subtle" style={{ padding: '6px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.6rem', color: '#9ca3af' }}>DURACIÓN PROM</p>
            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#f59e0b' }}>{data.avg_movie_duration_min} min</p>
          </div>
        </div>
      </div>

      {/* Amplified Wings Layout (460px width on both sides, OPEN 3D CENTER) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'stretch', padding: '14px 28px 24px 28px', flex: 1, minHeight: 0 }}>
        {/* Left Wing */}
        <div style={{ width: '460px', display: 'flex', flexDirection: 'column', gap: '14px', pointerEvents: 'auto' }}>
          {/* Card 1: Velocity Timeline */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BarChart3 size={16} color="#e50914" />
                <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Velocidad Anual de Lanzamientos</h3>
              </div>
              <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.06)', padding: '2px 4px', borderRadius: '6px' }}>
                <button onClick={() => setMetricMode('total')} style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: '4px', border: 'none', cursor: 'pointer', background: metricMode === 'total' ? '#e50914' : 'transparent', color: '#fff', fontWeight: 700 }}>Total</button>
                <button onClick={() => setMetricMode('split')} style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: '4px', border: 'none', cursor: 'pointer', background: metricMode === 'split' ? '#e50914' : 'transparent', color: '#fff', fontWeight: 700 }}>Split</button>
              </div>
            </div>

            <div style={{ flex: 1, width: '100%', minHeight: '130px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={recent} margin={{ top: 8, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="netVelGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e50914" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#e50914" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="netTvGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ffffff" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#ffffff" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <Tooltip content={({ active, payload }) => active && payload && payload.length ? (
                    <div style={{ background: '#0a0c10', border: '1px solid rgba(229,9,20,0.5)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem' }}>
                      <p style={{ color: '#e50914', fontWeight: 800 }}>{payload[0].payload.year}</p>
                      <p style={{ color: '#fff' }}>Total: {payload[0].payload.total?.toLocaleString()} títulos</p>
                      <p style={{ color: '#9ca3af', fontSize: '0.7rem' }}>Cine: {payload[0].payload.movies} | Series: {payload[0].payload.tv_shows}</p>
                    </div>
                  ) : null} />
                  {metricMode === 'total' ? (
                    <Area type="monotone" dataKey="total" stroke="#e50914" strokeWidth={2.5} fill="url(#netVelGrad)" />
                  ) : (
                    <>
                      <Area type="monotone" dataKey="movies" stackId="1" stroke="#e50914" strokeWidth={2} fill="url(#netVelGrad)" />
                      <Area type="monotone" dataKey="tv_shows" stackId="1" stroke="#ffffff" strokeWidth={1.5} fill="url(#netTvGrad)" />
                    </>
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p style={{ fontSize: '0.62rem', color: '#9ca3af', textAlign: 'center', marginTop: '4px' }}>Máximo histórico alcanzado en 2018 con 1.146 títulos añadidos</p>
          </div>

          {/* Card 2: Format Donut & Distribution */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Layers size={16} color="#e50914" />
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Composición Formato Cine vs TV</h3>
            </div>
            <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '120px' }}>
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={36} outerRadius={54} paddingAngle={5} dataKey="value">
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} stroke="none" />)}
                  </Pie>
                  <Tooltip formatter={(v) => `${v.toLocaleString()} títulos`} contentStyle={{ background: '#0a0c10', borderRadius: '8px', fontSize: '0.75rem' }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', textAlign: 'center', pointerEvents: 'none' }}>
                <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>{moviePct}%</span>
                <span style={{ display: 'block', fontSize: '0.55rem', color: '#9ca3af' }}>PELÍCULAS</span>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-around', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <span style={{ fontSize: '0.72rem', color: '#e50914', fontWeight: 700 }}>{movie_count.toLocaleString()} Películas</span>
              <span style={{ fontSize: '0.72rem', color: '#9ca3af', fontWeight: 700 }}>{tv_count.toLocaleString()} Series TV</span>
            </div>
          </div>
        </div>

        {/* Center Zone: OPEN FOR 3D NETFLIX MONOLITH WITH ORBIT & ZOOM */}
        <div style={{ flex: 1, pointerEvents: 'none' }} />

        {/* Right Wing */}
        <div style={{ width: '460px', display: 'flex', flexDirection: 'column', gap: '14px', pointerEvents: 'auto' }}>
          {/* Card 3: 3D Globe Map */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 1.2, display: 'flex', flexDirection: 'column' }}>
            <Globe3DWidget
              places={netflixPlaces}
              title="Globo 3D: Nodos de Producción Global"
              accentColor="#e50914"
              initialCenter={[0, 20]}
            />
          </div>

          {/* Card 4: Top Genres */}
          <div className="glass-surface" style={{ padding: '14px 18px', flex: 0.9, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Award size={16} color="#e50914" />
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>Top Géneros del Catálogo</h3>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', gap: '6px' }}>
              {topGenres.map((g, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '2px' }}>
                    <span style={{ color: '#fff', fontWeight: 500 }}>{g.genre}</span>
                    <span style={{ color: '#e50914', fontWeight: 700 }}>{g.count.toLocaleString()} títulos</span>
                  </div>
                  <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ width: `${(g.count / topGenres[0].count) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #e50914, #ff5757)' }} />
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
