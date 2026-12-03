/**
 * OcurrenciasTable.jsx – Todas las ocurrencias filtradas (emergencias + sismos).
 * Búsqueda, orden por cada columna, color por muertos, lista virtualizada
 * (solo se pintan las filas visibles) y SIN scroll horizontal (grid de ancho fijo).
 */
import React, { useMemo, useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Search, ArrowUp, ArrowDown, Table2, Flame, Info } from 'lucide-react';
import { AC, h3, hd } from './EmergenciasCharts';
import { fmtCOP, fmtN } from './emergenciasData';

const ROW_H = 26, VIEW_H = 240, OVERSCAN = 8;
// Fecha | Depto | Municipio | Evento | M | H | Pers | Apoyo
const GRID = '48px 1.15fr 1.25fr 1.45fr 36px 36px 64px 74px';
const COLS = [
  ['fecha', 'Fecha'], ['depto', 'Depto'], ['municipio', 'Municipio'], ['evento', 'Evento'],
  ['muertos', 'M'], ['heridos', 'H'], ['personas', 'Pers.'], ['apoyo', 'Apoyo'],
];
const NUM = new Set(['muertos', 'heridos', 'personas', 'apoyo']);
const cell = { padding:'0 5px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:'0.64rem' };

function rowBg(r, maxM) {
  if (r.muertos > 0) return `rgba(229,9,20,${0.1 + 0.3 * Math.min(1, r.muertos / Math.max(maxM, 1))})`;
  if (r.heridos > 0) return 'rgba(245,158,11,0.10)';
  if (r.informal) return 'rgba(255,107,53,0.12)';
  return 'transparent';
}

function Row({ r, y, maxM, onHover }) {
  const sismo = r.evento.startsWith('SISMO');
  return (
    <div
      onMouseEnter={(e) => onHover(r, e)}
      onMouseMove={(e) => onHover(r, e)}
      onMouseLeave={() => onHover(null)}
      style={{
        position:'absolute', top:y, left:0, right:0, height:ROW_H, display:'grid', gridTemplateColumns:GRID,
        alignItems:'center', background:rowBg(r, maxM), borderBottom:'1px solid rgba(255,255,255,0.04)',
        cursor: 'pointer'
      }}
    >
      <div style={{ ...cell, color:'#cbd5e1' }}>{r.fecha.slice(5)}</div>
      <div style={{ ...cell, color:'#fff', fontWeight:600 }}>{r.depto}</div>
      <div style={{ ...cell, color:'#9ca3af' }}>{r.municipio}</div>
      <div style={{ ...cell, color: sismo ? '#00f2fe' : (r.informal ? '#f59e0b' : AC), display: 'flex', alignItems: 'center', gap: '4px' }}>
        {r.informal ? <Flame size={10} color="#f59e0b" title="Asentamiento informal / Invasión" style={{ flexShrink: 0 }} /> : null}
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.evento}</span>
      </div>
      <div style={{ ...cell, textAlign:'right', color: r.muertos ? '#ff4d5a' : '#4b5563', fontWeight: r.muertos ? 800 : 400 }}>{r.muertos}</div>
      <div style={{ ...cell, textAlign:'right', color: r.heridos ? '#f59e0b' : '#4b5563', fontWeight: r.heridos ? 700 : 400 }}>{r.heridos}</div>
      <div style={{ ...cell, textAlign:'right', color:'#fff' }}>{fmtN(r.personas)}</div>
      <div style={{ ...cell, textAlign:'right', color: r.apoyo ? '#10b981' : '#4b5563' }}>{r.apoyo ? fmtCOP(r.apoyo) : '–'}</div>
    </div>
  );
}

export default function OcurrenciasTable({ emergencias, sismos, height = 240 }) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState({ k: 'muertos', dir: -1 });
  const [top, setTop] = useState(0);
  const [hoveredRow, setHoveredRow] = useState(null);
  const box = useRef(null);

  const base = useMemo(() => [
    ...emergencias,
    ...sismos.map(s => ({ id: 's' + s.id, fecha: s.fecha, depto: s.depto, municipio: s.municipio,
      evento: 'SISMO (M' + (s.magnitud ?? '?') + ')', muertos: 0, heridos: 0, personas: 0, apoyo: 0,
      informal: 0, comentario: `Sismo Magnitud ${s.magnitud || 'N/A'}, Profundidad: ${s.profundidad || 'N/A'}` })),
  ], [emergencias, sismos]);

  const rows = useMemo(() => {
    const t = q.trim().toUpperCase();
    const a = t ? base.filter(r => (r.fecha + ' ' + r.depto + ' ' + r.municipio + ' ' + r.evento + ' ' + (r.comentario || '')).toUpperCase().includes(t)) : base.slice();
    const { k, dir } = sort;
    a.sort((x, y) => {
      const c = NUM.has(k) ? x[k] - y[k] : String(x[k]).localeCompare(String(y[k]), 'es');
      return c ? c * dir : (y.muertos - x.muertos) || (y.personas - x.personas);
    });
    return a;
  }, [base, q, sort]);

  const maxM = useMemo(() => rows.reduce((m, r) => Math.max(m, r.muertos), 0), [rows]);
  const onScroll = useCallback(e => setTop(e.currentTarget.scrollTop), []);
  const start = Math.max(0, Math.floor(top / ROW_H) - OVERSCAN);
  const end = Math.min(rows.length, Math.ceil((top + height) / ROW_H) + OVERSCAN);
  const toggle = k => setSort(s => s.k === k ? { k, dir: -s.dir } : { k, dir: NUM.has(k) ? -1 : 1 });
  const onSearch = e => { setQ(e.target.value); setTop(0); if (box.current) box.current.scrollTop = 0; };

  const handleRowHover = (row, e) => {
    if (!row) {
      setHoveredRow(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(window.innerWidth - 340, Math.max(10, rect.left + 60));
    const y = Math.min(window.innerHeight - 190, Math.max(10, rect.top - 20));
    setHoveredRow({ row, x, y });
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'6px', padding:'0' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems: 'center', marginBottom:2 }}>
        <span style={{ fontSize: '0.58rem', color: '#9ca3af' }}>Pasa el cursor sobre una fila para ver el reporte oficial</span>
        <div style={{ position:'relative', width:'100%', maxWidth:'220px' }}>
          <Search size={11} color="#9ca3af" style={{ position:'absolute', left:'7px', top:'50%', transform:'translateY(-50%)' }}/>
          <input value={q} onChange={onSearch} placeholder="Buscar departamento, municipio o evento…"
            style={{ width:'100%', padding:'4px 8px 4px 24px', fontSize:'0.64rem', background:'rgba(255,255,255,0.06)',
              border:'1px solid rgba(255,255,255,0.12)', borderRadius:'6px', color:'#fff', outline:'none' }}/>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:GRID, borderBottom:'1px solid rgba(255,255,255,0.12)', paddingBottom:'3px' }}>
        {COLS.map(([k, t]) => (
          <div key={k} onClick={() => toggle(k)} title={'Ordenar por ' + t}
            style={{ ...cell, cursor:'pointer', userSelect:'none', fontWeight:800, color: sort.k === k ? AC : '#9ca3af',
              display:'flex', alignItems:'center', gap:'2px', justifyContent: NUM.has(k) ? 'flex-end' : 'flex-start' }}>
            {t}{sort.k === k && (sort.dir > 0 ? <ArrowUp size={8}/> : <ArrowDown size={8}/>)}
          </div>
        ))}
      </div>

      <div ref={box} onScroll={onScroll} style={{ height: height, overflowY:'auto', overflowX:'hidden', position:'relative' }}>
        <div style={{ height: rows.length * ROW_H, position:'relative' }}>
          {rows.slice(start, end).map((r, i) => <Row key={r.id} r={r} y={(start + i) * ROW_H} maxM={maxM} onHover={handleRowHover} />)}
        </div>
        {rows.length === 0 && <p style={{ textAlign:'center', color:'#6b7280', fontSize:'0.66rem', paddingTop:'30px' }}>Sin resultados</p>}
      </div>

      {hoveredRow && typeof document !== 'undefined' && createPortal(
        <div
          style={{
            position: 'fixed',
            left: `${hoveredRow.x}px`,
            top: `${hoveredRow.y}px`,
            zIndex: 9999999,
            pointerEvents: 'none',
            background: 'rgba(10, 14, 23, 0.96)',
            backdropFilter: 'blur(12px)',
            border: `1px solid ${hoveredRow.row.informal ? '#f59e0b' : AC}`,
            boxShadow: '0 12px 36px rgba(0,0,0,0.9), 0 0 20px rgba(255,107,53,0.3)',
            borderRadius: '8px',
            padding: '10px 14px',
            maxWidth: '360px',
            color: '#fff',
            display: 'flex',
            flexDirection: 'column',
            gap: '5px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '4px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff' }}>
              {hoveredRow.row.depto} • {hoveredRow.row.municipio}
            </span>
            <span style={{ fontSize: '0.64rem', color: '#9ca3af' }}>{hoveredRow.row.fecha}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: hoveredRow.row.informal ? '#f59e0b' : AC }}>
              {hoveredRow.row.evento}
            </span>
            {hoveredRow.row.informal ? (
              <span style={{ fontSize: '0.58rem', padding: '1px 5px', borderRadius: '4px', background: 'rgba(245,158,11,0.2)', border: '1px solid #f59e0b', color: '#f59e0b', fontWeight: 700 }}>
                Asentamiento / Invasión
              </span>
            ) : null}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', background: 'rgba(255,255,255,0.04)', padding: '5px 8px', borderRadius: '6px', fontSize: '0.68rem', textAlign: 'center' }}>
            <div><span style={{ color: '#9ca3af', display: 'block', fontSize: '0.54rem' }}>MUERTOS</span><b style={{ color: '#ff4d5a' }}>{hoveredRow.row.muertos}</b></div>
            <div><span style={{ color: '#9ca3af', display: 'block', fontSize: '0.54rem' }}>HERIDOS</span><b style={{ color: '#f59e0b' }}>{hoveredRow.row.heridos}</b></div>
            <div><span style={{ color: '#9ca3af', display: 'block', fontSize: '0.54rem' }}>PERSONAS</span><b>{fmtN(hoveredRow.row.personas)}</b></div>
            <div><span style={{ color: '#9ca3af', display: 'block', fontSize: '0.54rem' }}>APOYO</span><b style={{ color: '#10b981' }}>{fmtCOP(hoveredRow.row.apoyo)}</b></div>
          </div>

          {hoveredRow.row.comentario ? (
            <div style={{ marginTop: '2px', fontSize: '0.68rem', color: '#cbd5e1', lineHeight: 1.45, maxHeight: '120px', overflowY: 'hidden' }}>
              <span style={{ color: '#9ca3af', fontWeight: 700, display: 'block', marginBottom: '2px' }}>Reporte Oficial:</span>
              <p style={{ margin: 0, fontStyle: 'italic' }}>{hoveredRow.row.comentario}</p>
            </div>
          ) : null}
        </div>,
        document.body
      )}
    </div>
  );
}

