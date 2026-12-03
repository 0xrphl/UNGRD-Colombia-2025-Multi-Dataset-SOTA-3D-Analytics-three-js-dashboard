/**
 * EmergenciasCharts.jsx – Charts recharts alimentados por emergenciasData.compute().
 * Todos reciben datos YA filtrados (fecha / departamento / evento).
 */
import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  BarChart, Bar, PieChart, Pie, Cell, ComposedChart, Line, Area,
  Treemap, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import { TrendingUp, PieChart as PieIcon, Grid3x3, Activity } from 'lucide-react';
import { fmtN, fmtCOP } from './emergenciasData';

export const AC = '#ff6b35';
export const CL = ['#ff6b35','#e50914','#f59e0b','#00f2fe','#10b981','#8b5cf6','#ec4899','#6366f1','#14b8a6','#f97316'];
export const ts = {
  background: '#0a0c10',
  borderRadius: '8px',
  fontSize: '0.72rem',
  border: '1px solid rgba(255,255,255,0.18)',
  color: '#ffffff',
  boxShadow: '0 8px 24px rgba(0,0,0,0.6)'
};
export const itemStyle = {
  color: '#ffffff',
  fontSize: '0.72rem',
  fontWeight: 600
};
export const labelStyle = {
  color: '#ffffff',
  fontWeight: 700,
  fontSize: '0.74rem',
  marginBottom: '2px'
};
export const h3 = { fontSize:'0.76rem', fontWeight:800, color:'#fff' };
export const hd = { display:'flex', alignItems:'center', gap:'6px', marginBottom:'4px' };

/** Componente de Tooltip Flotante renderizado mediante Portal en document.body para evitar cualquier recorte por CSS/overflow */
export function PortalTooltip({ active, payload, label, mousePos, renderContent }) {
  if (!active || !payload || !payload.length || !mousePos || !mousePos.x) return null;
  const x = Math.min(window.innerWidth - 220, Math.max(10, mousePos.x + 14));
  const y = Math.min(window.innerHeight - 120, Math.max(10, mousePos.y - 40));

  return createPortal(
    <div
      style={{
        position: 'fixed',
        left: `${x}px`,
        top: `${y}px`,
        zIndex: 9999999,
        pointerEvents: 'none',
        background: 'rgba(10, 12, 16, 0.96)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,107,53,0.6)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.9), 0 0 20px rgba(255,107,53,0.3)',
        borderRadius: '8px',
        padding: '8px 12px',
        color: '#ffffff',
        minWidth: '160px',
        maxWidth: '280px'
      }}
    >
      {renderContent(payload, label)}
    </div>,
    document.body
  );
}

export function Empty({ h = 120 }) {
  return <div style={{ height:h, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.66rem', color:'#6b7280' }}>Sin datos para los filtros actuales</div>;
}

export function TimelineChart({ data }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  return (
    <div
      onMouseMove={e => setMousePos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      style={{ padding:'0' }}
    >
      {data.length === 0 ? <Empty/> : (
      <ResponsiveContainer width="100%" height={210}>
        <ComposedChart data={data} margin={{ top: 12, right: 14, left: -14, bottom: 8 }}>
          <defs><linearGradient id="gE" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={AC} stopOpacity={0.35}/><stop offset="95%" stopColor={AC} stopOpacity={0.03}/></linearGradient></defs>
          <XAxis dataKey="MES_ANIO" tick={{fill:'#9ca3af',fontSize:8}} tickLine={false}/>
          <YAxis yAxisId="l" tick={{fill:'#9ca3af',fontSize:8}} tickLine={false} axisLine={false}/>
          <YAxis yAxisId="r" orientation="right" tick={{fill:'#e5091488',fontSize:7}} tickLine={false} axisLine={false}/>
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
                        <span style={{ color: item.color || '#9ca3af' }}>{item.dataKey === 'emergencias' ? 'Emergencias' : 'Muertos'}:</span>
                        <b style={{ color: '#fff' }}>{fmtN(item.value)}</b>
                      </div>
                    ))}
                  </div>
                )}
              />
            )}
          />
          <Area yAxisId="l" type="monotone" dataKey="emergencias" stroke={AC} fill="url(#gE)" strokeWidth={2}/>
          <Line yAxisId="r" type="monotone" dataKey="muertos" stroke="#e50914" strokeWidth={1.5} dot={false} strokeDasharray="4 2"/>
        </ComposedChart>
      </ResponsiveContainer>)}
      <div style={{display:'flex',gap:'16px',justifyContent:'center',marginTop:'10px',paddingBottom:'8px'}}>
        <span style={{fontSize:'0.62rem',color:AC,fontWeight:700}}>━ Emergencias</span>
        <span style={{fontSize:'0.62rem',color:'#e50914',fontWeight:700}}>┅ Muertos</span>
      </div>
    </div>
  );
}

export function EventosPieChart({ data }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  return (
    <div
      onMouseMove={e => setMousePos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      style={{ padding:'0' }}
    >
      {data.length === 0 ? <Empty h={100}/> : (
      <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
        <ResponsiveContainer width="100%" height={150}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={34} outerRadius={62} paddingAngle={3} dataKey="value">
              {data.map((_,i)=><Cell key={i} fill={CL[i%CL.length]} stroke="none"/>)}
            </Pie>
            <Tooltip
              content={props => (
                <PortalTooltip
                  {...props}
                  mousePos={mousePos}
                  renderContent={(payload) => {
                    const item = payload[0];
                    return (
                      <div>
                        <p style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff', marginBottom: '2px' }}>{item?.name}</p>
                        <p style={{ fontSize: '0.72rem', color: AC, fontWeight: 700 }}>
                          Eventos: <b style={{ color: '#fff' }}>{fmtN(item?.value)}</b>
                        </p>
                      </div>
                    );
                  }}
                />
              )}
            />
          </PieChart>
        </ResponsiveContainer>
        <div style={{ display:'flex', flexDirection:'column', gap:'5px', padding:'0 4px 6px 4px' }}>
          {data.map((d,i)=>(
            <div key={d.name} style={{ display:'flex', alignItems:'center', gap:'6px' }}>
              <div style={{ width:'9px', height:'9px', borderRadius:'2px', background:CL[i%CL.length], flexShrink:0 }}/>
              <span style={{ fontSize:'0.66rem', color:'#fff', flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.name}</span>
              <span style={{ fontSize:'0.66rem', color:'#cbd5e1', fontWeight:700 }}>{fmtN(d.value)}</span>
            </div>
          ))}
        </div>
      </div>)}
    </div>
  );
}

const TreeCell = (props) => {
  const { x, y, width, height, name, value, index, onHover, isHovered, containerHeight = 260 } = props;
  if (width < 2 || height < 2) return null;
  // Invertir Y para que los bloques grandes se ubiquen en la parte inferior de la pantalla
  const finalY = containerHeight ? Math.max(0, containerHeight - (y + height)) : y;
  const big = width > 35 && height > 22;
  return (
    <g
      style={{ cursor: 'pointer' }}
      onMouseEnter={(e) => onHover && onHover({ ...props, y: finalY }, e)}
      onMouseMove={(e) => onHover && onHover({ ...props, y: finalY }, e)}
      onMouseLeave={() => onHover && onHover(null)}
    >
      <rect
        x={x}
        y={finalY}
        width={width}
        height={height}
        rx={4}
        fill={CL[index % CL.length]}
        fillOpacity={isHovered ? 1 : 0.85}
        stroke={isHovered ? '#ffffff' : '#0a0c10'}
        strokeWidth={isHovered ? 2.5 : 1.5}
        style={{
          filter: isHovered ? 'drop-shadow(0 0 10px rgba(255,107,53,0.7))' : 'none',
          transition: 'fill-opacity 0.15s, stroke 0.15s'
        }}
      />
      {width > 14 && height > 14 && (
        <>
          <text
            x={x + width / 2}
            y={finalY + height / 2 - 3}
            textAnchor="middle"
            fill="#fff"
            fontSize={big ? 8.5 : 6}
            fontWeight={isHovered ? 900 : 700}
            pointerEvents="none"
          >
            {big ? name : String(name || '').substring(0, 5)}
          </text>
          {height > 20 && (
            <text
              x={x + width / 2}
              y={finalY + height / 2 + 7}
              textAnchor="middle"
              fill={isHovered ? '#ffffff' : '#ffffffaa'}
              fontSize={6.5}
              fontWeight={isHovered ? 700 : 400}
              pointerEvents="none"
            >
              {fmtN(value)}
            </text>
          )}
        </>
      )}
    </g>
  );
};

export function EventosTreemap({ data, height = 260 }) {
  const [hovered, setHovered] = useState(null);
  const total = useMemo(() => data.reduce((s, d) => s + (d.cantidad || 0), 0), [data]);
  const tree = useMemo(() => data.slice(0, 14).map((d, i) => ({
    name: d.evento,
    size: d.cantidad,
    cantidad: d.cantidad,
    muertos: d.muertos || 0,
    apoyo: d.apoyo || 0,
    pct: total > 0 ? ((d.cantidad / total) * 100).toFixed(1) : '0',
    index: i
  })), [data, total]);

  const handleCellHover = (cellProps, event) => {
    if (!cellProps) {
      setHovered(null);
      return;
    }
    const cellRect = event.currentTarget.getBoundingClientRect();
    setHovered({
      ...cellProps,
      clientX: cellRect.left + cellRect.width / 2,
      clientY: cellRect.top
    });
  };

  return (
    <div style={{ position: 'relative', padding: '0' }}>
      {hovered && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '4px' }}>
          <span style={{ fontSize: '0.62rem', color: AC, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '280px' }}>
            {hovered.name}: {fmtN(hovered.value || hovered.size)} ({hovered.pct}%)
          </span>
        </div>
      )}

      {tree.length === 0 ? <Empty h={180}/> : (
        <div style={{ position: 'relative' }}>
          <ResponsiveContainer width="100%" height={height}>
            <Treemap
              data={tree}
              dataKey="size"
              nameKey="name"
              aspectRatio={2.5}
              content={(cellProps) => (
                <TreeCell
                  {...cellProps}
                  containerHeight={height}
                  onHover={handleCellHover}
                  isHovered={hovered?.name === cellProps.name}
                />
              )}
            />
          </ResponsiveContainer>

          {/* Tooltip flotante superpuesto con métricas completas */}
          {hovered && (
            <div style={{
              position: 'fixed',
              left: `${hovered.clientX}px`,
              top: `${hovered.clientY - 8}px`,
              transform: 'translate(-50%, -100%)',
              zIndex: 99999,
              pointerEvents: 'none',
              background: 'rgba(10, 14, 23, 0.96)',
              backdropFilter: 'blur(12px)',
              border: `1px solid ${AC}`,
              boxShadow: '0 8px 30px rgba(0,0,0,0.85), 0 0 16px rgba(255,107,53,0.4)',
              borderRadius: '8px',
              padding: '8px 12px',
              minWidth: '200px'
            }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '4px', marginBottom: '4px' }}>
                {hovered.name}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '0.68rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                  <span style={{ color: '#9ca3af' }}>Ocurrencias:</span>
                  <b style={{ color: AC }}>{fmtN(hovered.size || hovered.value)} ({hovered.pct}%)</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                  <span style={{ color: '#9ca3af' }}>Fallecidos:</span>
                  <b style={{ color: '#ff4d5a' }}>{fmtN(hovered.muertos || 0)}</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                  <span style={{ color: '#9ca3af' }}>Apoyo FNGRD:</span>
                  <b style={{ color: '#10b981' }}>{fmtCOP(hovered.apoyo || 0)}</b>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function MuertosHeridosChart({ data }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  return (
    <div
      onMouseMove={e => setMousePos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
      style={{ padding:'0' }}
    >
      {data.length === 0 ? <Empty/> : (
      <ResponsiveContainer width="100%" height={190}>
        <BarChart data={data} margin={{ top: 12, right: 14, left: -14, bottom: 8 }}>
          <XAxis dataKey="MES_ANIO" tick={{fill:'#9ca3af',fontSize:8}} tickLine={false}/>
          <YAxis tick={{fill:'#9ca3af',fontSize:8}} tickLine={false} axisLine={false}/>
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
                        <span style={{ color: item.fill || '#9ca3af' }}>{item.dataKey === 'muertos' ? 'Muertos' : 'Heridos'}:</span>
                        <b style={{ color: '#fff' }}>{fmtN(item.value)}</b>
                      </div>
                    ))}
                  </div>
                )}
              />
            )}
          />
          <Bar dataKey="muertos" stackId="a" fill="#e50914" barSize={14}/>
          <Bar dataKey="heridos" stackId="a" fill="#f59e0b" barSize={14}/>
        </BarChart>
      </ResponsiveContainer>)}
      <div style={{display:'flex',gap:'16px',justifyContent:'center',marginTop:'10px',paddingBottom:'8px'}}>
        <span style={{fontSize:'0.62rem',color:'#e50914',fontWeight:700}}>■ Muertos</span>
        <span style={{fontSize:'0.62rem',color:'#f59e0b',fontWeight:700}}>■ Heridos</span>
      </div>
    </div>
  );
}

