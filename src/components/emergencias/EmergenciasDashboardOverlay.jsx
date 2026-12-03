/**
 * EmergenciasDashboardOverlay.jsx – Dashboard de Emergencias UNGRD 2025.
 * UN solo estado de filtros → compute() → KPIs, gráficas, tabla y mapa.
 */
import React, { useState, useMemo } from 'react';
import {
  AlertTriangle, Shield, Download, FileSpreadsheet, X, ExternalLink,
  Image as ImageIcon, ChevronDown, ChevronUp, TrendingUp, PieChart as PieIcon,
  BarChart3, Activity, Banknote, Grid3x3, Table2, Lightbulb, Flame
} from 'lucide-react';
import logoUngrdImg from '../../assets/Logo-UNGRD.png';
import { compute, EMPTY_FILTERS, fmtN, fmtCOP } from './emergenciasData';
import { EmergenciasFilters, EmergenciasKPIs } from './EmergenciasFiltrosKPI';
import { TimelineChart, EventosPieChart, EventosTreemap, MuertosHeridosChart } from './EmergenciasCharts';
import { DeptosPanels, ApoyoMensualChart, ApoyoDesglose, IncendiosInformalesChart } from './EmergenciasDeptoApoyo';
import OcurrenciasTable from './OcurrenciasTable';
import Globe3DWidget from '../Globe3DWidget';

const A = '#ff6b35';

/** Tarjeta colapsable reutilizable con header y botón minimizar */
function CollapsibleCard({ id, title, icon: Icon, color = A, extra, children, collapsedMap, toggleCard, maxHeight = '340px' }) {
  const isCollapsed = !!collapsedMap[id];
  return (
    <div className="glass-surface" style={{ padding: '8px 12px', transition: 'all 0.25s ease', display: 'flex', flexDirection: 'column' }}>
      <div
        onClick={() => toggleCard(id)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none',
          padding: '2px 0 4px 0',
          borderBottom: isCollapsed ? 'none' : '1px solid rgba(255,255,255,0.08)',
          marginBottom: isCollapsed ? '0' : '6px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
          {Icon && <Icon size={14} color={color} />}
          <h3 style={{ fontSize: '0.76rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap' }}>{title}</h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={e => e.stopPropagation()}>
          {extra}
          <button
            onClick={() => toggleCard(id)}
            title={isCollapsed ? "Expandir gráfica" : "Minimizar gráfica"}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '4px',
              padding: '2px 5px',
              color: '#9ca3af',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.15s'
            }}
          >
            {isCollapsed ? <ChevronDown size={13} color="#fff" /> : <ChevronUp size={13} color="#fff" />}
          </button>
        </div>
      </div>
      {!isCollapsed && (
        <div style={{ marginTop: '2px', maxHeight, overflowY: 'auto', overflowX: 'visible', paddingRight: '2px' }}>
          {children}
        </div>
      )}
    </div>
  );
}

const PROCESSED_DATASETS = [
  {
    name: 'Consolidado Oficial de Atención de Emergencias UNGRD',
    desc: 'Fuente Primaria Oficial: Portal de la Unidad Nacional para la Gestión del Riesgo de Desastres.',
    records: 'Fuente Oficial de Datos',
    size: 'portal.gestiondelriesgo.gov.co',
    path: 'https://portal.gestiondelriesgo.gov.co/paginas/consolidado-atencion-de-emergencias.aspx',
    isExternal: true
  },
  {
    name: 'emergencias_procesado.csv',
    desc: 'Registro principal de emergencias normalizado con fechas, afectaciones y apoyos.',
    records: '6,505 registros',
    size: '4.49 MB',
    path: './data_procesado/emergencias_procesado.csv',
    isExternal: false
  },
  {
    name: 'sismos_procesado.csv',
    desc: 'Catálogo de eventos sísmicos con magnitud, profundidad y coordenadas extraídas.',
    records: '131 eventos',
    size: '90 KB',
    path: './data_procesado/sismos_procesado.csv',
    isExternal: false
  },
  {
    name: 'incendios_estructurales.csv',
    desc: 'Análisis textual y focalizado de incendios en viviendas e infraestructura informal.',
    records: '287 incidentes',
    size: '155 KB',
    path: './data_procesado/incendios_estructurales.csv',
    isExternal: false
  },
  {
    name: 'master_calendar_emergencias.csv',
    desc: 'Línea de tiempo consolidada día a día con métricas agregadas a nivel nacional.',
    records: 'Línea temporal',
    size: '23 KB',
    path: './data_procesado/master_calendar_emergencias.csv',
    isExternal: false
  },
  {
    name: 'emergencias_summary.json',
    desc: 'Dataset optimizado para el motor React 3D con coordenadas departamentales.',
    records: 'JSON Frontend SOTA',
    size: '450 KB',
    path: './data_procesado/emergencias_summary.json',
    isExternal: false
  }
];

const MATPLOTLIB_PICS = [
  { name: 'Mapa de Calor de Eventos', path: './matplotlib_imgs/mapa_calor_eventos.png' },
  { name: 'Serie Temporal de Emergencias', path: './matplotlib_imgs/serie_temporal_emergencias.png' },
  { name: 'Top 10 Departamentos Afectados', path: './matplotlib_imgs/top10_departamentos_afectados.png' },
  { name: 'Eventos vs Viviendas Destruidas', path: './matplotlib_imgs/eventos_viviendas_destruidas.png' },
  { name: 'Incendios vs Vivienda Informal', path: './matplotlib_imgs/incendios_viviendas_informales.png' }
];

/** Fila 1: Control Bar Unificada Compacta (Logo + Tabs + Filtros + Acciones) */
function UnifiedControlBar({
  k,
  filters,
  onFiltersChange,
  currentPage,
  onPageChange,
  onOpenDatasets,
  onOpenConclusiones,
  onCollapseAll,
  onExpandAll
}) {
  return (
    <div style={{ padding: '52px 20px 4px 20px', pointerEvents: 'auto', position: 'relative', zIndex: 100 }}>
      <div
        className="glass-surface"
        style={{
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
          minHeight: '44px',
          overflow: 'visible',
          position: 'relative',
          zIndex: 100
        }}
      >
        {/* Izquierda: Logo + Título + Selector de Página */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flexShrink: 0 }}>
          <img
            src={logoUngrdImg}
            alt="Logo UNGRD"
            style={{ height: '26px', width: 'auto', objectFit: 'contain', filter: `drop-shadow(0 0 6px ${A}88)` }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              UNGRD 2025
            </span>
            <span style={{ fontSize: '0.58rem', padding: '1px 5px', background: `${A}22`, border: `1px solid ${A}44`, borderRadius: '4px', color: A, fontWeight: 800 }}>
              {fmtN(k.total)}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '4px', marginLeft: '6px' }}>
            <button
              onClick={() => onPageChange(1)}
              className="glass-button"
              style={{
                padding: '4px 10px',
                fontSize: '0.67rem',
                fontWeight: 800,
                borderRadius: '6px',
                background: currentPage === 1 ? `linear-gradient(135deg, ${A}, #e50914)` : 'rgba(255,255,255,0.06)',
                color: '#fff',
                border: currentPage === 1 ? `1px solid ${A}` : '1px solid rgba(255,255,255,0.12)',
                cursor: 'pointer',
                boxShadow: currentPage === 1 ? `0 0 10px ${A}55` : 'none',
                whiteSpace: 'nowrap'
              }}
            >
              Pág 1: Resumen
            </button>
            <button
              onClick={() => onPageChange(2)}
              className="glass-button"
              style={{
                padding: '4px 10px',
                fontSize: '0.67rem',
                fontWeight: 800,
                borderRadius: '6px',
                background: currentPage === 2 ? `linear-gradient(135deg, ${A}, #e50914)` : 'rgba(255,255,255,0.06)',
                color: '#fff',
                border: currentPage === 2 ? `1px solid ${A}` : '1px solid rgba(255,255,255,0.12)',
                cursor: 'pointer',
                boxShadow: currentPage === 2 ? `0 0 10px ${A}55` : 'none',
                whiteSpace: 'nowrap'
              }}
            >
              Pág 2: Ocurrencias & Incendios
            </button>
          </div>
        </div>

        {/* Centro: Filtros Interactivos Compactos */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: '320px', justifyContent: 'center' }}>
          <EmergenciasFilters filters={filters} onChange={onFiltersChange} />
        </div>

        {/* Derecha: Botones de Acción (Datasets, Conclusiones, Colapsar/Expandir) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <button
            onClick={onOpenConclusiones}
            className="glass-button"
            title="Ver interpretación de resultados y conclusiones"
            style={{
              padding: '4px 10px',
              fontSize: '0.66rem',
              fontWeight: 800,
              color: '#00f2fe',
              background: 'rgba(0, 242, 254, 0.12)',
              borderColor: 'rgba(0, 242, 254, 0.4)',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            <Lightbulb size={12} color="#00f2fe" />
            <span>Conclusiones</span>
          </button>

          <button
            onClick={onOpenDatasets}
            className="glass-button"
            title="Descargar datasets procesados (CSV / JSON)"
            style={{
              padding: '4px 10px',
              fontSize: '0.66rem',
              fontWeight: 800,
              color: '#fff',
              background: `linear-gradient(135deg, ${A}cc, #e50914cc)`,
              borderColor: `${A}77`,
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            <Download size={12} />
            <span>Datasets</span>
          </button>

          <div style={{ display: 'flex', gap: '2px', marginLeft: '4px' }}>
            <button
              onClick={onCollapseAll}
              className="glass-button"
              style={{ padding: '4px 7px', fontSize: '0.62rem', color: '#9ca3af', borderRadius: '5px' }}
              title="Minimizar todas las gráficas"
            >
              <ChevronUp size={11} />
            </button>
            <button
              onClick={onExpandAll}
              className="glass-button"
              style={{ padding: '4px 7px', fontSize: '0.62rem', color: '#fff', borderRadius: '5px' }}
              title="Expandir todas las gráficas"
            >
              <ChevronDown size={11} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Hallazgos({ k }) {
  const items = [
    { t:`${fmtN(k.muertos)} fallecidos y ${fmtN(k.heridos)} heridos registrados`, c:'#e50914' },
    { t: k.magMax == null ? 'Sin sismos en la selección' : `Magnitud máxima sísmica: ${k.magMax}`, c:'#f59e0b' },
    { t:`${fmtN(k.vivDestruidas)} viviendas destruidas · ${fmtN(k.vivAveriadas)} averiadas`, c:A },
    { t:`Apoyo FNGRD: ${fmtCOP(k.apoyo)} en ${fmtN(k.apoyoRows)} emergencias`, c:'#10b981' },
  ];
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'4px', padding:'2px 0' }}>
      {items.map((it, i) => (
        <div key={i} style={{ padding:'6px 10px', background:'rgba(255,255,255,0.03)', borderRadius:'6px', borderLeft:`3px solid ${it.c}` }}>
          <p style={{ fontSize:'0.66rem', color:'#fff', lineHeight:1.35 }}>{it.t}</p>
        </div>
      ))}
    </div>
  );
}

/** Modal para explorar y descargar los datasets procesados y gráficas */
function DatasetsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      background: 'rgba(5, 7, 12, 0.85)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      pointerEvents: 'auto'
    }}>
      <div className="glass-panel" style={{
        maxWidth: '850px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '24px',
        border: `1px solid ${A}66`,
        boxShadow: `0 20px 50px rgba(0,0,0,0.8), 0 0 30px ${A}33`,
        position: 'relative'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileSpreadsheet size={24} color={A} />
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>Datasets Procesados • UNGRD Colombia 2025</h2>
              <p style={{ fontSize: '0.72rem', color: '#9ca3af' }}>Archivos limpios, catalogados y transformados para análisis de datos y modelado</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '6px', padding: '6px', color: '#9ca3af', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        {/* Lista de CSVs procesados */}
        <h3 style={{ fontSize: '0.82rem', fontWeight: 700, color: A, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>
          📦 Archivos de Datos Procesados (Descarga Directa)
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
          {PROCESSED_DATASETS.map((ds) => (
            <div key={ds.name} className="glass-surface-subtle" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff', fontFamily: 'monospace' }}>{ds.name}</span>
                  <span style={{ fontSize: '0.62rem', padding: '1px 6px', borderRadius: '4px', background: `${A}22`, color: A, fontWeight: 700 }}>{ds.records}</span>
                  <span style={{ fontSize: '0.62rem', color: '#6b7280' }}>({ds.size})</span>
                </div>
                <p style={{ fontSize: '0.68rem', color: '#9ca3af', marginTop: '2px' }}>{ds.desc}</p>
              </div>
              {ds.isExternal ? (
                <a
                  href={ds.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-button"
                  style={{
                    fontSize: '0.72rem',
                    padding: '6px 12px',
                    background: 'rgba(0, 242, 254, 0.15)',
                    borderColor: '#00f2fe66',
                    color: '#fff',
                    textDecoration: 'none',
                    flexShrink: 0
                  }}
                >
                  <ExternalLink size={13} color="#00f2fe" />
                  <span>Abrir Portal</span>
                </a>
              ) : (
                <a
                  href={ds.path}
                  download
                  className="glass-button"
                  style={{
                    fontSize: '0.72rem',
                    padding: '6px 12px',
                    background: 'rgba(255,107,53,0.15)',
                    borderColor: `${A}55`,
                    color: '#fff',
                    textDecoration: 'none',
                    flexShrink: 0
                  }}
                >
                  <Download size={13} color={A} />
                  <span>Descargar</span>
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Gráficas Matplotlib */}
        <h3 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#00f2fe', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ImageIcon size={15} color="#00f2fe" />
          <span>Gráficas Analíticas Matplotlib Generadas</span>
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px', marginBottom: '16px' }}>
          {MATPLOTLIB_PICS.map((p) => (
            <a
              key={p.name}
              href={p.path}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-surface-subtle"
              style={{
                padding: '8px 10px',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#cbd5e1',
                fontSize: '0.7rem'
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
              <ExternalLink size={12} color="#00f2fe" style={{ flexShrink: 0, marginLeft: '6px' }} />
            </a>
          ))}
        </div>

        <div style={{ textAlign: 'right' }}>
          <button
            onClick={onClose}
            className="glass-button"
            style={{ padding: '6px 16px', fontSize: '0.75rem', background: 'rgba(255,255,255,0.08)' }}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

/** Modal de Interpretación y Conclusiones del Estudio */
function ConclusionesModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      background: 'rgba(5, 7, 12, 0.88)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      pointerEvents: 'auto'
    }}>
      <div className="glass-panel" style={{
        maxWidth: '880px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '24px 28px',
        border: `1px solid ${A}77`,
        boxShadow: `0 20px 60px rgba(0,0,0,0.85), 0 0 35px ${A}33`,
        position: 'relative'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'rgba(255,107,53,0.15)', padding: '8px', borderRadius: '10px', border: `1px solid ${A}44` }}>
              <Lightbulb size={24} color={A} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.02em' }}>
                Interpretación, Conclusiones y Recomendaciones • UNGRD 2025
              </h2>
              <p style={{ fontSize: '0.72rem', color: '#9ca3af' }}>
                Análisis multidimensional de riesgos, calidad de datos e ingeniería textual sobre emergencias nacionales
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '6px', padding: '6px', color: '#9ca3af', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.78rem', color: '#cbd5e1', lineHeight: 1.6 }}>
          <div className="glass-surface-subtle" style={{ padding: '14px 18px', borderLeft: '4px solid #ff6b35' }}>
            <h3 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#ff6b35', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Flame size={16} /> 1. Incendios Estructurales y Vulnerabilidad en Asentamientos Informales / Invasiones
            </h3>
            <p>
              El minado textual sobre la columna <code>COMENTARIOS</code> revela que una porción crítica de los <b>287 incendios estructurales</b> registrados a nivel nacional se concentra en sectores catalogados como <b>asentamientos informales, invasiones, tugurios o zonas de alto riesgo no mitigable</b> (destacando áreas urbanas periféricas en Valle del Cauca, Quindío, Huila, Cundinamarca y Atlántico).
            </p>
            <p style={{ marginTop: '6px' }}>
              La precariedad en materiales constructivos (madera, zinc, plástico) unida a conexiones eléctricas subnormales acelera la propagación del fuego y eleva exponencialmente el número de familias damnificadas por evento.
            </p>
          </div>

          <div className="glass-surface-subtle" style={{ padding: '14px 18px', borderLeft: '4px solid #e50914' }}>
            <h3 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#e50914', marginBottom: '6px' }}>
              2. Disparidad Regional: Afectación Humana vs Destrucción Habitacional
            </h3>
            <p>
              Mientras que departamentos como <b>Chocó y Bolívar</b> exhiben el mayor número de personas afectadas por inundaciones y crecientes súbitas, departamentos andinos como <b>Antioquia, Valle del Cauca y Huila</b> concentran la mayor tasa de fatalidades (muertos y heridos) por movimientos en masa y colapsos estructurales.
            </p>
          </div>

          <div className="glass-surface-subtle" style={{ padding: '14px 18px', borderLeft: '4px solid #10b981' }}>
            <h3 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#10b981', marginBottom: '6px' }}>
              3. Ejecución del Fondo Nacional de Gestión del Riesgo (FNGRD)
            </h3>
            <p>
              De las 6,506 emergencias totales, el apoyo económico efectivo del FNGRD superó los <b>$185,7 mil millones de COP</b> en 1,446 eventos atendidos, concentrado en Asistencia Humanitaria y Maquinaria Amarilla.
            </p>
          </div>

          <div className="glass-surface-subtle" style={{ padding: '14px 18px', borderLeft: '4px solid #00f2fe' }}>
            <h3 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#00f2fe', marginBottom: '6px' }}>
              4. Recomendaciones para la Gobernanza y Calidad del Dato (UNGRD)
            </h3>
            <ul style={{ paddingLeft: '18px', margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li><b>Estandarización DIVIPOLA</b>: Garantizar codificación unificada de 5 dígitos para municipios y comunas.</li>
              <li><b>Estructuración de Comentarios</b>: Reemplazar el texto libre por atributos categóricos normalizados (tenencia de suelo, material constructivo).</li>
              <li><b>Completitud Geográfica</b>: Asegurar que el 100% de los sismos y desastres incluyan coordenadas decimales precisas en origen.</li>
            </ul>
          </div>
        </div>

        <div style={{ textAlign: 'right', marginTop: '18px' }}>
          <button
            onClick={onClose}
            className="glass-button"
            style={{ padding: '7px 20px', fontSize: '0.78rem', fontWeight: 700, background: 'rgba(255,255,255,0.08)' }}
          >
            Cerrar Conclusiones
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EmergenciasDashboardOverlay() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [showDatasetsModal, setShowDatasetsModal] = useState(false);
  const [showConclusionesModal, setShowConclusionesModal] = useState(false);
  const [collapsed, setCollapsed] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  const toggleCard = (id) => {
    setCollapsed(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const collapseAll = () => {
    setCollapsed({
      kpis: true, timeline: true, pie: true, muertos: true, ocurrencias: true,
      deptos: true, apoyoMensual: true, apoyoDesglose: true, treemap: true, hallazgos: true, incendiosInf: true
    });
  };

  const expandAll = () => {
    setCollapsed({});
  };

  const d = useMemo(() => compute(filters), [filters]);
  const k = d.kpi;

  // Mapa: epicentros (con coordenadas) + burbujas por departamento filtrado
  const places = useMemo(() => [
    ...d.mapSismos.map(s => ({
      name: `${s.municipio} (${s.depto})`, coords: [s.lon, s.lat], color: '#00f2fe',
      value: `Sismo M${s.magnitud ?? '?'}`, sub: `Prof: ${s.profundidad || '?'} | ${s.fecha}`,
    })),
    ...d.byDepto.filter(x => d.coords[x.departamento]).map(x => ({
      name: x.departamento, coords: d.coords[x.departamento], color: A,
      value: `${fmtN(x.n)} emergencias · ${fmtN(x.personas)} personas`,
      sub: `${x.muertos} muertos · ${x.heridos} heridos · apoyo ${fmtCOP(x.apoyo)}`,
    })),
  ], [d]);

  return (
    <div style={{ position:'absolute', inset:0, pointerEvents:'none', display:'flex', flexDirection:'column', zIndex:10 }}>
      {/* Barra de Control Unificada Compacta */}
      <UnifiedControlBar
        k={k}
        filters={filters}
        onFiltersChange={setFilters}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onOpenDatasets={() => setShowDatasetsModal(true)}
        onOpenConclusiones={() => setShowConclusionesModal(true)}
        onCollapseAll={collapseAll}
        onExpandAll={expandAll}
      />

      {/* PÁGINA 1: GRID DE 3 COLUMNAS MÁS AMPLIAS */}
      {currentPage === 1 && (
        <div style={{ flex:1, padding:'6px 20px 12px 20px', display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'14px', minHeight:0 }}>

          {/* Columna 1: Indicadores, Evolución Temporal e Impacto Humano */}
          <div style={{ display:'flex', flexDirection:'column', gap:'8px', pointerEvents:'auto', overflowY:'auto', paddingRight:'4px', paddingBottom:'24px' }}>
            <CollapsibleCard id="kpis" title="Indicadores Generales" icon={Shield} color={A} collapsedMap={collapsed} toggleCard={toggleCard} maxHeight="420px">
              <EmergenciasKPIs kpi={k}/>
            </CollapsibleCard>

            <CollapsibleCard id="timeline" title="Evolución Temporal" icon={TrendingUp} color={A} collapsedMap={collapsed} toggleCard={toggleCard}>
              <TimelineChart data={d.timeline}/>
            </CollapsibleCard>

            <CollapsibleCard id="muertos" title="Impacto Humano Mensual" icon={Activity} color="#e50914" collapsedMap={collapsed} toggleCard={toggleCard}>
              <MuertosHeridosChart data={d.timeline}/>
            </CollapsibleCard>
          </div>

          {/* Columna 2 (Centro): Globo 3D Satelital + Hallazgos Clave */}
          <div style={{ pointerEvents:'auto', display:'flex', flexDirection:'column', gap:'8px', overflowY:'auto', paddingBottom:'24px' }}>
            <div className="glass-surface" style={{ flex:1, padding:'10px 12px', display:'flex', flexDirection:'column', overflow:'hidden', minHeight:'380px' }}>
              <Globe3DWidget places={places} title="Globo 3D: Sismos (cian) y Emergencias por Departamento (naranja)"
                accentColor={A} initialCenter={[-73.5, 4.5]} initialZoom={4.2} isColombia={true}/>
            </div>

            <CollapsibleCard id="hallazgos" title="Hallazgos Clave" icon={Shield} color={A} collapsedMap={collapsed} toggleCard={toggleCard}>
              <Hallazgos k={k}/>
            </CollapsibleCard>
          </div>

          {/* Columna 3: Top Departamentos arriba y (Tipos de Evento + Mapa de Calor) en la misma fila abajo */}
          <div style={{ display:'flex', flexDirection:'column', gap:'8px', pointerEvents:'auto', overflowY:'auto', paddingLeft:'2px', paddingBottom:'24px' }}>
            <CollapsibleCard id="deptos" title="Top Departamentos" icon={BarChart3} color={A} collapsedMap={collapsed} toggleCard={toggleCard} maxHeight="380px">
              <DeptosPanels data={d.byDepto} selected={filters.departamentos && filters.departamentos.length > 0 ? filters.departamentos : filters.departamento}/>
            </CollapsibleCard>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px' }}>
              <CollapsibleCard id="pie" title="Tipos de Evento" icon={PieIcon} color={A} collapsedMap={collapsed} toggleCard={toggleCard} maxHeight="280px">
                <EventosPieChart data={d.pie}/>
              </CollapsibleCard>

              <CollapsibleCard id="treemap" title="Mapa de Calor" icon={Grid3x3} color={A} collapsedMap={collapsed} toggleCard={toggleCard} maxHeight="310px">
                <EventosTreemap data={d.byEvento} height={260}/>
              </CollapsibleCard>
            </div>
          </div>

        </div>
      )}

      {/* PÁGINA 2: GRID DE 3 COLUMNAS (OCURRENCIAS + MAPA COPIADO + APOYO ECONÓMICO) */}
      {currentPage === 2 && (
        <div style={{ flex:1, padding:'6px 20px 12px 20px', display:'grid', gridTemplateColumns:'1.2fr 1fr 1fr', gap:'14px', minHeight:0 }}>

          {/* Columna 1: Tabla de Ocurrencias Espaciosa */}
          <div style={{ display:'flex', flexDirection:'column', gap:'8px', pointerEvents:'auto', overflowY:'auto', paddingRight:'4px', paddingBottom:'24px' }}>
            <CollapsibleCard
              id="ocurrencias"
              title="Ocurrencias y Eventos Registrados"
              icon={Table2}
              color={A}
              extra={<span style={{ fontSize:'0.6rem', color:'#9ca3af', marginRight:'4px' }}>{fmtN(d.filtered.length)} registros</span>}
              collapsedMap={collapsed}
              toggleCard={toggleCard}
              maxHeight="540px"
            >
              <OcurrenciasTable emergencias={d.filtered} sismos={d.sismos} height={460}/>
            </CollapsibleCard>
          </div>

          {/* Columna 2: Globo 3D Satelital Copiado */}
          <div style={{ pointerEvents:'auto', display:'flex', flexDirection:'column', overflowY:'auto', paddingBottom:'24px' }}>
            <div className="glass-surface" style={{ flex:1, padding:'10px 12px', display:'flex', flexDirection:'column', overflow:'hidden', minHeight:'520px' }}>
              <Globe3DWidget places={places} title="Globo 3D: Sismos y Emergencias por Departamento"
                accentColor={A} initialCenter={[-73.5, 4.5]} initialZoom={4.2} isColombia={true}/>
            </div>
          </div>

          {/* Columna 3: Incendios en Viviendas Informales + Apoyo FNGRD */}
          <div style={{ display:'flex', flexDirection:'column', gap:'8px', pointerEvents:'auto', overflowY:'auto', paddingLeft:'2px', paddingBottom:'24px' }}>
            <CollapsibleCard id="incendiosInf" title="Incendios en Viviendas Informales / Invasión" icon={Flame} color="#e50914" collapsedMap={collapsed} toggleCard={toggleCard} maxHeight="310px">
              <IncendiosInformalesChart data={d.filtered}/>
            </CollapsibleCard>

            <CollapsibleCard id="apoyoMensual" title="Apoyo FNGRD Mensual (COP)" icon={Banknote} color="#10b981" collapsedMap={collapsed} toggleCard={toggleCard}>
              <ApoyoMensualChart data={d.timeline} kpi={k}/>
            </CollapsibleCard>

            <CollapsibleCard id="apoyoDesglose" title="Desglose de Apoyo FNGRD" icon={Banknote} color="#10b981" collapsedMap={collapsed} toggleCard={toggleCard}>
              <ApoyoDesglose conceptos={d.conceptos} byDepto={d.byDepto} byEvento={d.byEvento}/>
            </CollapsibleCard>
          </div>

        </div>
      )}

      <DatasetsModal isOpen={showDatasetsModal} onClose={() => setShowDatasetsModal(false)}/>
      <ConclusionesModal isOpen={showConclusionesModal} onClose={() => setShowConclusionesModal(false)}/>
    </div>
  );
}

