/**
 * EmergenciasFiltrosKPI.jsx – Filtros en vivo (sin botón Cargar) y tarjetas KPI.
 * Los filtros viven en el overlay; todo lo demás se deriva de compute(filtros).
 */
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Filter, MapPin, Calendar, Flame, RotateCcw, Skull, HeartPulse, Users, Home, Activity, Banknote, Download } from 'lucide-react';
import { DEPTOS, EVENTOS, FECHA_MIN, FECHA_MAX, EMPTY_FILTERS, fmtCOP, fmtN } from './emergenciasData';

const AC = '#ff6b35';
import { Search, ChevronDown } from 'lucide-react';

/** Selector múltiple con checkboxes, búsqueda, seleccionar todos/ninguno y ordenamiento con seleccionados primero */
function MultiSelectDropdown({
  label,
  icon: Icon,
  color = AC,
  items,
  selected = [],
  onChange,
  placeholder = 'Todos'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [menuPos, setMenuPos] = useState({ left: 0, top: 0 });
  const dropdownRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      const inTrigger = dropdownRef.current && dropdownRef.current.contains(event.target);
      const inMenu = menuRef.current && menuRef.current.contains(event.target);
      if (!inTrigger && !inMenu) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      const handleResize = () => setIsOpen(false);
      window.addEventListener('resize', handleResize);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [isOpen]);

  const handleToggle = () => {
    if (!isOpen && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const left = Math.max(10, Math.min(window.innerWidth - 275, rect.left));
      const top = rect.bottom + 4;
      setMenuPos({ left, top });
    }
    setIsOpen(!isOpen);
  };

  const isNoneSelected = selected.length === 1 && selected[0] === '__NONE__';
  const isAllSelected = selected.length === 0;
  const activeCount = isNoneSelected ? 0 : (isAllSelected ? items.length : selected.length);

  // Ordenamiento con seleccionados primero
  const sortedItems = useMemo(() => {
    const q = search.trim().toUpperCase();
    const filterFn = it => !q || it.toUpperCase().includes(q);

    if (isAllSelected || isNoneSelected) {
      return items.filter(filterFn);
    }

    const selSet = new Set(selected);
    const selGroup = [];
    const unselGroup = [];

    for (const item of items) {
      if (selSet.has(item)) {
        selGroup.push(item);
      } else {
        unselGroup.push(item);
      }
    }

    return [...selGroup.filter(filterFn), ...unselGroup.filter(filterFn)];
  }, [items, selected, search, isAllSelected, isNoneSelected]);

  const toggleItem = (item) => {
    if (isAllSelected) {
      const newSel = items.filter(x => x !== item);
      onChange(newSel);
    } else if (isNoneSelected) {
      onChange([item]);
    } else {
      const exists = selected.includes(item);
      if (exists) {
        const next = selected.filter(x => x !== item);
        onChange(next.length === 0 ? ['__NONE__'] : next);
      } else {
        const next = [...selected, item];
        onChange(next.length === items.length ? [] : next);
      }
    }
  };

  const displayText = isAllSelected
    ? `${placeholder} (${items.length})`
    : isNoneSelected
      ? 'Ninguno (0)'
      : `${selected.length} selecc.`;

  return (
    <div ref={dropdownRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        onClick={handleToggle}
        style={{
          background: (selected.length > 0 && !isAllSelected) ? 'rgba(255, 107, 53, 0.16)' : '#1a1f2e',
          border: (selected.length > 0 && !isAllSelected) ? `1px solid ${color}` : '1px solid rgba(255,255,255,0.18)',
          color: '#f3f4f6',
          padding: '4px 8px',
          borderRadius: '6px',
          fontSize: '0.68rem',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          outline: 'none',
          userSelect: 'none',
          transition: 'all 0.15s ease'
        }}
        title={`${label}: ${displayText}`}
      >
        {Icon && <Icon size={11} color={color} />}
        <span style={{ fontWeight: 600, color: (selected.length > 0 && !isAllSelected) ? '#fff' : '#cbd5e1' }}>
          {label}:
        </span>
        <span style={{
          color: (selected.length > 0 && !isAllSelected) ? color : '#9ca3af',
          fontWeight: 700,
          maxWidth: '105px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {displayText}
        </span>
        <ChevronDown size={11} color="#9ca3af" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} />
      </button>

      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          ref={menuRef}
          style={{
            position: 'fixed',
            left: `${menuPos.left}px`,
            top: `${menuPos.top}px`,
            zIndex: 99999999,
            width: '260px',
            background: 'rgba(10, 14, 23, 0.98)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${color}88`,
            borderRadius: '8px',
            boxShadow: '0 16px 45px rgba(0,0,0,0.95), 0 0 24px rgba(255,107,53,0.35)',
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            pointerEvents: 'auto'
          }}
        >
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={11} color="#9ca3af" style={{ position: 'absolute', left: '7px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={`Buscar ${label.toLowerCase()}...`}
              style={{
                width: '100%',
                padding: '3px 6px 3px 22px',
                fontSize: '0.65rem',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '5px',
                color: '#fff',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2px' }}>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                type="button"
                onClick={() => onChange([])}
                style={{
                  padding: '2px 7px',
                  fontSize: '0.6rem',
                  fontWeight: 700,
                  borderRadius: '4px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: isAllSelected ? `${color}33` : 'rgba(255,255,255,0.05)',
                  color: isAllSelected ? color : '#cbd5e1',
                  cursor: 'pointer'
                }}
              >
                ✓ Todos
              </button>
              <button
                type="button"
                onClick={() => onChange(['__NONE__'])}
                style={{
                  padding: '2px 7px',
                  fontSize: '0.6rem',
                  fontWeight: 700,
                  borderRadius: '4px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: isNoneSelected ? 'rgba(229, 9, 20, 0.2)' : 'rgba(255,255,255,0.05)',
                  color: isNoneSelected ? '#ff4d5a' : '#cbd5e1',
                  cursor: 'pointer'
                }}
              >
                ✕ Ninguno
              </button>
            </div>

            <span style={{ fontSize: '0.58rem', color: '#9ca3af', fontWeight: 600 }}>
              {activeCount} de {items.length}
            </span>
          </div>
          <div
            style={{
              maxHeight: '185px',
              overflowY: 'auto',
              overflowX: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              paddingRight: '2px',
              marginTop: '2px',
              borderTop: '1px solid rgba(255,255,255,0.08)',
              paddingTop: '4px'
            }}
          >
            {sortedItems.map(item => {
              const checked = isAllSelected ? true : (!isNoneSelected && selected.includes(item));
              return (
                <div
                  key={item}
                  onClick={() => toggleItem(item)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '3px 6px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    background: checked ? (isAllSelected ? 'transparent' : 'rgba(255,107,53,0.14)') : 'transparent',
                    transition: 'background 0.12s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = checked ? 'rgba(255,107,53,0.22)' : 'rgba(255,255,255,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = checked ? (isAllSelected ? 'transparent' : 'rgba(255,107,53,0.14)') : 'transparent'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {}}
                      style={{
                        accentColor: color,
                        cursor: 'pointer',
                        width: '12px',
                        height: '12px'
                      }}
                    />
                    <span style={{
                      fontSize: '0.67rem',
                      color: checked ? '#ffffff' : '#9ca3af',
                      fontWeight: checked ? 700 : 400,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {item}
                    </span>
                  </div>

                  {!isAllSelected && !isNoneSelected && checked && (
                    <span style={{ fontSize: '0.55rem', color: color, fontWeight: 800 }}>★</span>
                  )}
                </div>
              );
            })}

            {sortedItems.length === 0 && (
              <p style={{ textAlign: 'center', fontSize: '0.62rem', color: '#6b7280', padding: '12px 0' }}>
                Sin resultados
              </p>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

const dd = {
  background:'#1a1f2e', border:'1px solid rgba(255,255,255,0.18)', color:'#f3f4f6', padding:'4px 8px',
  borderRadius:'6px', fontSize:'0.7rem', outline:'none', cursor:'pointer', maxWidth:'190px', colorScheme:'dark',
};
const opt = { background:'#1a1f2e', color:'#f3f4f6' };

export function EmergenciasFilters({ filters, onChange }) {
  const set = (k, v) => onChange({ ...filters, [k]: v });
  const active = Object.keys(EMPTY_FILTERS).some(k => {
    if (Array.isArray(filters[k])) return filters[k].length > 0;
    return !!filters[k];
  });
  const badDates = filters.desde && filters.hasta && filters.desde > filters.hasta;
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'8px', flexWrap:'wrap', pointerEvents:'auto' }}>
      <div style={{ display:'flex', alignItems:'center', gap:'4px' }}>
        <Filter size={12} color={AC}/>
        <span style={{ fontSize:'0.66rem', fontWeight:700, color:'#fff' }}>Filtros:</span>
      </div>

      {/* Selector múltiple con checkboxes para Departamentos */}
      <MultiSelectDropdown
        label="Dpto"
        icon={MapPin}
        color={AC}
        items={DEPTOS}
        selected={filters.departamentos || (filters.departamento ? [filters.departamento] : [])}
        onChange={sel => onChange({
          ...filters,
          departamentos: sel,
          departamento: sel.length === 1 && sel[0] !== '__NONE__' ? sel[0] : ''
        })}
        placeholder="Todos los Dptos"
      />

      {/* Selector múltiple con checkboxes para Tipos de Evento */}
      <MultiSelectDropdown
        label="Evento"
        icon={Flame}
        color={AC}
        items={EVENTOS}
        selected={filters.eventos || (filters.evento ? [filters.evento] : [])}
        onChange={sel => onChange({
          ...filters,
          eventos: sel,
          evento: sel.length === 1 && sel[0] !== '__NONE__' ? sel[0] : ''
        })}
        placeholder="Todos los Eventos"
      />

      <div style={{ display:'flex', alignItems:'center', gap:'4px' }}>
        <Calendar size={11} color={badDates ? '#e50914' : AC}/>
        <input type="date" min={FECHA_MIN} max={FECHA_MAX} style={{ ...dd, maxWidth:'120px' }} value={filters.desde} onChange={e => set('desde', e.target.value)}/>
        <span style={{ fontSize:'0.6rem', color:'#9ca3af' }}>a</span>
        <input type="date" min={FECHA_MIN} max={FECHA_MAX} style={{ ...dd, maxWidth:'120px' }} value={filters.hasta} onChange={e => set('hasta', e.target.value)}/>
      </div>
      {badDates && <span style={{ fontSize:'0.6rem', color:'#e50914' }}>Rango inválido</span>}

      {/* Checkbox: Incendios en Viviendas Informales / Invasión (desmarcado por defecto) */}
      <label style={{
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        fontSize: '0.65rem',
        color: filters.soloInformal ? '#f59e0b' : '#cbd5e1',
        fontWeight: 700,
        cursor: 'pointer',
        userSelect: 'none',
        background: filters.soloInformal ? 'rgba(245, 158, 11, 0.16)' : 'rgba(255,255,255,0.04)',
        padding: '3px 8px',
        borderRadius: '6px',
        border: filters.soloInformal ? '1px solid rgba(245, 158, 11, 0.5)' : '1px solid rgba(255,255,255,0.1)',
        transition: 'all 0.15s ease'
      }}>
        <input
          type="checkbox"
          checked={!!filters.soloInformal}
          onChange={e => set('soloInformal', e.target.checked)}
          style={{ accentColor: '#f59e0b', cursor: 'pointer', width: '12px', height: '12px' }}
        />
        <span>Solo Incendios en Invasión / Informal</span>
      </label>

      <button onClick={() => onChange(EMPTY_FILTERS)} disabled={!active} style={{
        background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.12)', color: active ? '#fff' : '#6b7280',
        padding:'4px 9px', borderRadius:'6px', fontSize:'0.64rem', cursor: active ? 'pointer' : 'default', fontWeight:700,
        display:'flex', alignItems:'center', gap:'4px' }}><RotateCcw size={10}/> Limpiar</button>

      {/* Botones de datasets procesados ubicados a la derecha de los filtros */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <a
          href="./data_procesado/emergencias_procesado.csv"
          download
          className="glass-button"
          style={{
            padding: '4px 10px',
            fontSize: '0.65rem',
            fontWeight: 700,
            color: '#ff6b35',
            background: 'rgba(255,107,53,0.14)',
            border: '1px solid rgba(255,107,53,0.4)',
            textDecoration: 'none',
            borderRadius: '6px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px'
          }}
          title="Descargar emergencias_procesado.csv (6,505 registros, 4.49 MB)"
        >
          <Download size={11} color="#ff6b35" />
          <span>CSV Emergencias</span>
        </a>

        <a
          href="./data_procesado/sismos_procesado.csv"
          download
          className="glass-button"
          style={{
            padding: '4px 10px',
            fontSize: '0.65rem',
            fontWeight: 700,
            color: '#00f2fe',
            background: 'rgba(0,242,254,0.14)',
            border: '1px solid rgba(0,242,254,0.4)',
            textDecoration: 'none',
            borderRadius: '6px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px'
          }}
          title="Descargar sismos_procesado.csv (131 eventos, 90 KB)"
        >
          <Download size={11} color="#00f2fe" />
          <span>CSV Sismos</span>
        </a>
      </div>
    </div>
  );
}

function KPI({ icon: Icon, label, value, color, title }) {
  return (
    <div className="glass-surface-subtle" title={title} style={{ padding:'12px 10px', textAlign:'center', flex:'1 1 30%', minWidth:'95px', minHeight:'78px', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center' }}>
      <Icon size={18} color={color} style={{ marginBottom:'4px' }}/>
      <p style={{ fontSize:'0.58rem', color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:'2px' }}>{label}</p>
      <p style={{ fontSize:'1.12rem', fontWeight:800, color:'#fff' }}>{value}</p>
    </div>
  );
}

export function EmergenciasKPIs({ kpi }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(110px, 1fr))', gap:'6px', width:'100%', pointerEvents:'auto' }}>
      <KPI icon={Skull} label="Muertos" value={fmtN(kpi.muertos)} color="#e50914"/>
      <KPI icon={HeartPulse} label="Heridos" value={fmtN(kpi.heridos)} color="#f59e0b"/>
      <KPI icon={Users} label="Personas" value={fmtN(kpi.personas)} color={AC}/>
      <KPI icon={Home} label="Viv. Destruidas" value={fmtN(kpi.vivDestruidas)} color="#e50914"/>
      <KPI icon={Home} label="Viv. Averiadas" value={fmtN(kpi.vivAveriadas)} color="#f59e0b"/>
      <KPI icon={Banknote} label="Apoyo FNGRD" value={fmtCOP(kpi.apoyo)} color="#10b981"
           title={`${kpi.apoyo.toLocaleString('es-CO', { maximumFractionDigits: 0 })} COP · apoyo total del FNGRD (no es costo de daños)`}/>
    </div>
  );
}
