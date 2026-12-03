/**
 * EmergenciasDeptoApoyo.jsx – Departamentos (paneles de barras con escala propia)
 * y Apoyo FNGRD (mensual, por concepto, por departamento/evento).
 * Apoyo = "APOYO TOTAL DEL FNGRD" en COP; NO es un costo de daños evaluado.
 */
import React, { useState } from 'react';
import { BarChart, Bar, ComposedChart, Line, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { BarChart3, Banknote } from 'lucide-react';
import { AC, CL, ts, itemStyle, labelStyle, h3, hd, Empty, PortalTooltip } from './EmergenciasCharts';
import { fmtCOP, fmtN } from './emergenciasData';

const ROW = 15;               // alto por departamento (px)
const SEL_ALPHA = 'ff', DIM_ALPHA = '55';

/** Un panel de barras horizontal con su propia escala. */
function Panel({ rows, k, color, title, selected, showNames, fmt = fmtN }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  return (
    <div
      onMouseMove={e => setMousePos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      style={{ flex: showNames ? 1.7 : 1, minWidth: 0 }}
    >
      <p style={{ fontSize:'0.56rem', fontWeight:700, color, textAlign:'center', marginBottom:'2px' }}>{title}</p>
      <ResponsiveContainer width="100%" height={rows.length * ROW + 14}>
        <BarChart data={rows} layout="vertical" margin={{ left: 0, right: 4, top: 0, bottom: 0 }} barCategoryGap={2}>
          <XAxis type="number" hide domain={[0, 'dataMax']}/>
          <YAxis dataKey="departamento" type="category" width={showNames ? 96 : 0}
                 tick={showNames ? { fill:'#fff', fontSize:7.5 } : false} tickLine={false} axisLine={false} interval={0}/>
          <Tooltip
            cursor={{ fill:'rgba(255,255,255,0.08)' }}
            content={props => (
              <PortalTooltip
                {...props}
                mousePos={mousePos}
                renderContent={(payload) => {
                  const d = payload[0]?.payload;
                  const v = payload[0]?.value;
                  if (!d) return null;
                  return (
                    <div>
                      <p style={{ fontSize: '0.78rem', fontWeight: 800, color: '#ffffff', marginBottom: '2px', textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '3px' }}>
                        {d.departamento}
                      </p>
                      <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#00f2fe', marginTop: '3px' }}>
                        {title}: <span style={{ color: '#ffffff', fontWeight: 800 }}>{fmt(v)}</span>
                      </p>
                    </div>
                  );
                }}
              />
            )}
          />
          <Bar dataKey={k} radius={[0,3,3,0]} barSize={9}>
            {rows.map(r => {
              const isSel = !selected || (Array.isArray(selected) ? (selected.length === 0 || selected.includes(r.departamento)) : r.departamento === selected);
              return <Cell key={r.departamento} fill={color + (isSel ? SEL_ALPHA : DIM_ALPHA)}/>;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const METRICAS = [
  ['personas', 'Personas', AC], ['muertos', 'Muertos', '#e50914'],
  ['heridos', 'Heridos', '#f59e0b'], ['viviendas', 'Viviendas', '#00f2fe'],
];

export function DeptosPanels({ data, selected }) {
  const [top, setTop] = useState(10);
  const rows = [...data].sort((a, b) => b.personas - a.personas).slice(0, top);
  return (
    <div style={{ padding:'0', overflow: 'visible' }}>
      <div style={{ display:'flex', gap:'3px', justifyContent:'flex-end', marginBottom:'6px' }}>
        {[10, 20, 32].map(n => (
          <button key={n} onClick={() => setTop(n)} style={{
            fontSize:'0.58rem', padding:'2px 8px', borderRadius:'4px', cursor:'pointer', fontWeight:700,
            background: top === n ? AC : 'rgba(255,255,255,0.05)', color: top === n ? '#fff' : '#9ca3af',
            border:'1px solid rgba(255,255,255,0.12)' }}>Top {n}</button>
        ))}
      </div>
      {rows.length === 0 ? <Empty h={180}/> : (
        <div style={{ display:'flex', gap:'2px', height:'290px', maxHeight:'290px', overflowY:'auto', overflowX:'visible', paddingRight:'2px' }}>
          {METRICAS.map(([k, t, c], i) => (
            <Panel key={k} rows={rows} k={k} color={c} title={t} selected={selected} showNames={i === 0}/>
          ))}
        </div>
      )}
      <p style={{ fontSize:'0.52rem', color:'#9ca3af', marginTop:'6px', paddingBottom:'4px', textAlign:'center' }}>
        Escala independiente por panel · ordenado por personas afectadas
      </p>
    </div>
  );
}

export function ApoyoMensualChart({ data, kpi }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  return (
    <div
      onMouseMove={e => setMousePos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      style={{ padding:'0' }}
    >
      {data.length === 0 ? <Empty/> : (
      <ResponsiveContainer width="100%" height={190}>
        <ComposedChart data={data} margin={{ top: 12, right: 12, left: -10, bottom: 6 }}>
          <defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/><stop offset="95%" stopColor="#10b981" stopOpacity={0.03}/></linearGradient></defs>
          <XAxis dataKey="MES_ANIO" tick={{fill:'#9ca3af',fontSize:8}} tickLine={false}/>
          <YAxis yAxisId="a" tick={{fill:'#10b981',fontSize:7}} tickLine={false} axisLine={false} tickFormatter={fmtCOP} width={52}/>
          <YAxis yAxisId="n" orientation="right" tick={{fill:'#9ca3af',fontSize:7}} tickLine={false} axisLine={false} width={28}/>
          <Tooltip
            content={props => (
              <PortalTooltip
                {...props}
                mousePos={mousePos}
                renderContent={(payload, label) => (
                  <div>
                    <p style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff', marginBottom: '4px', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '2px' }}>{label}</p>
                    {payload.map((item, idx) => (
                      <div key={idx} style={{ fontSize: '0.72rem', display: 'flex', justifyContent: 'space-between', gap: '10px', marginTop: '2px' }}>
                        <span style={{ color: item.color || '#9ca3af' }}>{item.dataKey === 'apoyo' ? 'Apoyo FNGRD' : 'Emergencias'}:</span>
                        <b style={{ color: '#fff' }}>{item.dataKey === 'apoyo' ? fmtCOP(item.value) : fmtN(item.value)}</b>
                      </div>
                    ))}
                  </div>
                )}
              />
            )}
          />
          <Area yAxisId="a" type="monotone" dataKey="apoyo" stroke="#10b981" fill="url(#gA)" strokeWidth={2}/>
          <Line yAxisId="n" type="monotone" dataKey="emergencias" stroke={AC} strokeWidth={1.2} dot={false} strokeDasharray="4 2"/>
        </ComposedChart>
      </ResponsiveContainer>)}
      <p style={{ fontSize:'0.54rem', color:'#9ca3af', marginTop:'8px', paddingBottom:'6px', textAlign:'center' }}>
        Apoyo total del FNGRD (respuesta), no costo de daños · {fmtN(kpi.apoyoRows)} de {fmtN(kpi.total)} emergencias con apoyo
      </p>
    </div>
  );
}

/** Apoyo por concepto + por departamento / evento (con selector). */
export function ApoyoDesglose({ conceptos, byDepto, byEvento }) {
  const [vista, setVista] = useState('concepto');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const rows = vista === 'concepto'
    ? conceptos.map(c => ({ name: c.name, value: c.value }))
    : vista === 'depto'
      ? byDepto.filter(d => d.apoyo > 0).map(d => ({ name: d.departamento, value: d.apoyo }))
      : byEvento.filter(e => e.apoyo > 0).map(e => ({ name: e.evento, value: e.apoyo }));
  const data = rows.sort((a, b) => b.value - a.value).slice(0, 10);
  const tabs = [['concepto', 'Concepto'], ['depto', 'Depto.'], ['evento', 'Evento']];
  return (
    <div
      onMouseMove={e => setMousePos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      style={{ padding:'0' }}
    >
      <div style={{ display:'flex', gap:'3px', justifyContent:'flex-end', marginBottom:'6px' }}>
        {tabs.map(([k, t]) => (
          <button key={k} onClick={() => setVista(k)} style={{
            fontSize:'0.58rem', padding:'2px 8px', borderRadius:'4px', cursor:'pointer', fontWeight:700,
            background: vista === k ? '#10b981' : 'rgba(255,255,255,0.05)', color: vista === k ? '#fff' : '#9ca3af',
            border:'1px solid rgba(255,255,255,0.12)' }}>{t}</button>
        ))}
      </div>
      {data.length === 0 ? <Empty h={150}/> : (
      <ResponsiveContainer width="100%" height={data.length * 24 + 16}>
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 48, top: 2, bottom: 6 }}>
          <XAxis type="number" hide/>
          <YAxis dataKey="name" type="category" width={115} tick={{ fill:'#fff', fontSize:8 }} tickLine={false} axisLine={false} interval={0}/>
          <Tooltip
            cursor={{ fill:'rgba(255,255,255,0.05)' }}
            content={props => (
              <PortalTooltip
                {...props}
                mousePos={mousePos}
                renderContent={(payload) => {
                  const d = payload[0]?.payload;
                  if (!d) return null;
                  return (
                    <div>
                      <p style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff', marginBottom: '2px', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '2px' }}>{d.name}</p>
                      <p style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 700, marginTop: '2px' }}>
                        Apoyo FNGRD: <b style={{ color: '#fff' }}>{fmtCOP(d.value)}</b>
                      </p>
                    </div>
                  );
                }}
              />
            )}
          />
          <Bar dataKey="value" radius={[0,4,4,0]} barSize={13}
               label={{ position:'right', fill:'#ffffff', fontSize:8, formatter: fmtCOP }}>
            {data.map((_, i) => <Cell key={i} fill={CL[i % CL.length]}/>)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>)}
      <p style={{ fontSize:'0.52rem', color:'#6b7280', marginTop:'6px', paddingBottom:'4px', textAlign:'center' }}>Valores en COP (ejecución FNGRD)</p>
    </div>
  );
}
/** Gráfica de Incendios Estructurales en Viviendas Informales / Invasiones */
export function IncendiosInformalesChart({ data }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Filtrar incendios estructurales
  const incendios = data.filter(r => r.evento === 'INCENDIO ESTRUCTURAL');
  const deptoMap = new Map();
  for (const r of incendios) {
    const cur = deptoMap.get(r.depto) || { depto: r.depto, total: 0, informales: 0, familias: 0 };
    cur.total++;
    if (r.informal) {
      cur.informales++;
      cur.familias += r.familias || 0;
    }
    deptoMap.set(r.depto, cur);
  }
  const rows = [...deptoMap.values()]
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);

  const totalInc = incendios.length;
  const totalInf = incendios.filter(r => r.informal).length;
  const pct = totalInc ? ((totalInf / totalInc) * 100).toFixed(1) : 0;

  return (
    <div
      onMouseMove={e => setMousePos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      style={{ padding: '0', display: 'flex', flexDirection: 'column', gap: '6px' }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '2px' }}>
        <div className="glass-surface-subtle" style={{ padding: '6px 8px', textAlign: 'center' }}>
          <p style={{ fontSize: '0.52rem', color: '#9ca3af' }}>TOTAL INCENDIOS</p>
          <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#e50914' }}>{fmtN(totalInc)}</p>
        </div>
        <div className="glass-surface-subtle" style={{ padding: '6px 8px', textAlign: 'center' }}>
          <p style={{ fontSize: '0.52rem', color: '#9ca3af' }}>EN INVASIÓN / INFORMAL</p>
          <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#f59e0b' }}>{fmtN(totalInf)}</p>
        </div>
        <div className="glass-surface-subtle" style={{ padding: '6px 8px', textAlign: 'center' }}>
          <p style={{ fontSize: '0.52rem', color: '#9ca3af' }}>% EN INFORMALIDAD</p>
          <p style={{ fontSize: '0.95rem', fontWeight: 800, color: AC }}>{pct}%</p>
        </div>
      </div>

      {rows.length === 0 ? <Empty h={140} /> : (
        <ResponsiveContainer width="100%" height={175}>
          <BarChart data={rows} layout="vertical" margin={{ left: 0, right: 35, top: 4, bottom: 4 }}>
            <XAxis type="number" hide />
            <YAxis dataKey="depto" type="category" width={110} tick={{ fill: '#fff', fontSize: 8 }} tickLine={false} axisLine={false} interval={0} />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              content={props => (
                <PortalTooltip
                  {...props}
                  mousePos={mousePos}
                  renderContent={(payload) => {
                    const d = payload[0]?.payload;
                    if (!d) return null;
                    return (
                      <div>
                        <p style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '2px', marginBottom: '3px' }}>{d.depto}</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '0.7rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                            <span style={{ color: '#e50914' }}>Total Incendios:</span>
                            <b>{fmtN(d.total)}</b>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                            <span style={{ color: '#f59e0b' }}>Vivienda Informal / Invasión:</span>
                            <b style={{ color: '#f59e0b' }}>{fmtN(d.informales)}</b>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
              )}
            />
            <Bar dataKey="total" name="Total Incendios" fill="#e5091488" radius={[0, 3, 3, 0]} barSize={9} />
            <Bar dataKey="informales" name="En Asentamientos / Invasión" fill="#f59e0b" radius={[0, 3, 3, 0]} barSize={9} />
          </BarChart>
        </ResponsiveContainer>
      )}

      <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', marginTop: '2px' }}>
        <span style={{ fontSize: '0.58rem', color: '#e50914', fontWeight: 700 }}>■ Total Incendios</span>
        <span style={{ fontSize: '0.58rem', color: '#f59e0b', fontWeight: 700 }}>■ Asentamientos / Invasión</span>
      </div>
    </div>
  );
}


