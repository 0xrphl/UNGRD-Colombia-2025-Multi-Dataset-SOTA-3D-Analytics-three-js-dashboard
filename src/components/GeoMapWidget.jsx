import React, { useState } from 'react';
import { Globe, MapPin } from 'lucide-react';

export default function GeoMapWidget({ type = 'world', data = [], title = 'Geografía Global', accentColor = '#00f2fe' }) {
  const [hoveredNode, setHoveredNode] = useState(null);

  // Coordenadas normalizadas porcentuales
  const worldNodes = [
    { id: 'US', label: 'Estados Unidos', x: 26, y: 36, defaultMetric: '3,683 títulos' },
    { id: 'IN', label: 'India', x: 69, y: 47, defaultMetric: '1,046 títulos' },
    { id: 'UK', label: 'Reino Unido', x: 48, y: 28, defaultMetric: '803 títulos / $9.0M' },
    { id: 'CA', label: 'Canadá', x: 25, y: 24, defaultMetric: '445 títulos' },
    { id: 'FR', label: 'Francia', x: 49, y: 34, defaultMetric: '393 títulos / $210k' },
    { id: 'DE', label: 'Alemania', x: 52, y: 30, defaultMetric: '229k USD' },
    { id: 'NL', label: 'Países Bajos', x: 50, y: 29, defaultMetric: '285k USD' },
    { id: 'JP', label: 'Japón', x: 86, y: 38, defaultMetric: '316 títulos' },
    { id: 'ES', label: 'España', x: 47, y: 39, defaultMetric: '232 títulos' },
    { id: 'KR', label: 'Corea del Sur', x: 82, y: 39, defaultMetric: '231 títulos' },
    { id: 'AU', label: 'Australia', x: 85, y: 76, defaultMetric: '138k USD' },
    { id: 'CO', label: 'Colombia', x: 32, y: 56, defaultMetric: '52 títulos / $1,236M COP' }
  ];

  const colombiaNodes = [
    { id: 'caribe', label: 'Región Caribe', x: 48, y: 18, metric: '$214.5M COP (42.7k uds)', desc: 'Atlántico, Bolívar, Cesar' },
    { id: 'andina', label: 'Región Andina', x: 44, y: 48, metric: '$242.6M COP (52.2k uds)', desc: 'Bogotá, Antioquia, Caldas' },
    { id: 'pacifica', label: 'Región Pacífica', x: 30, y: 52, metric: '$243.7M COP (49.1k uds)', desc: 'Valle del Cauca, Chocó, Nariño' },
    { id: 'orinoquia', label: 'Región Orinoquía', x: 68, y: 48, metric: '$260.5M COP (51.5k uds)', desc: 'Meta, Casanare, Arauca' },
    { id: 'amazonia', label: 'Región Amazonía', x: 62, y: 78, metric: '$275.5M COP (56.1k uds)', desc: 'Amazonas, Guaviare, Caquetá' }
  ];

  const activeNodes = type === 'colombia' ? colombiaNodes : worldNodes;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {type === 'colombia' ? <MapPin size={14} color={accentColor} /> : <Globe size={14} color={accentColor} />}
          <h4 style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>{title}</h4>
        </div>
        <span style={{ fontSize: '0.6rem', color: accentColor, background: 'rgba(255,255,255,0.06)', padding: '1px 6px', borderRadius: '4px' }}>
          {type === 'colombia' ? '5 REGIONES' : 'GLOBAL GPS'}
        </span>
      </div>

      {/* Map Graphic Area */}
      <div style={{
        position: 'relative',
        flex: 1,
        borderRadius: '10px',
        overflow: 'hidden',
        background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.4) 100%)',
        border: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '110px'
      }}>
        {/* SVG Background Grid & Outlines */}
        <svg viewBox="0 0 100 60" style={{ width: '100%', height: '100%', opacity: 0.28, pointerEvents: 'none' }}>
          {/* Lat / Long Grid lines */}
          <line x1="0" y1="15" x2="100" y2="15" stroke="#ffffff" strokeDasharray="1,3" strokeWidth="0.3" />
          <line x1="0" y1="30" x2="100" y2="30" stroke="#ffffff" strokeDasharray="1,3" strokeWidth="0.4" />
          <line x1="0" y1="45" x2="100" y2="45" stroke="#ffffff" strokeDasharray="1,3" strokeWidth="0.3" />
          <line x1="25" y1="0" x2="25" y2="60" stroke="#ffffff" strokeDasharray="1,3" strokeWidth="0.3" />
          <line x1="50" y1="0" x2="50" y2="60" stroke="#ffffff" strokeDasharray="1,3" strokeWidth="0.4" />
          <line x1="75" y1="0" x2="75" y2="60" stroke="#ffffff" strokeDasharray="1,3" strokeWidth="0.3" />

          {type === 'colombia' ? (
            /* Contorno Estilizado Colombia */
            <g stroke={accentColor} fill="none" strokeWidth="0.6" strokeDasharray="1,1">
              <polygon points="45,10 54,12 58,22 62,38 78,45 74,58 64,85 52,72 40,65 32,58 30,42 38,25" />
              <line x1="45" y1="10" x2="62" y2="38" stroke={accentColor} strokeWidth="0.4" opacity="0.4" />
              <line x1="30" y1="42" x2="78" y2="45" stroke={accentColor} strokeWidth="0.4" opacity="0.4" />
              <line x1="32" y1="58" x2="64" y2="85" stroke={accentColor} strokeWidth="0.4" opacity="0.4" />
            </g>
          ) : (
            /* Contornos Estilizados Continentes */
            <g stroke={accentColor} fill="none" strokeWidth="0.5">
              {/* Norteamérica */}
              <path d="M 15,14 Q 22,12 28,18 T 32,28 T 26,42 T 18,36 Z" opacity="0.35" />
              {/* Sudamérica */}
              <path d="M 28,45 Q 36,46 34,58 T 29,75 T 25,60 Z" opacity="0.35" />
              {/* Europa */}
              <path d="M 45,18 Q 54,16 56,24 T 48,34 T 44,24 Z" opacity="0.4" />
              {/* África */}
              <path d="M 46,36 Q 56,36 55,50 T 48,65 T 44,48 Z" opacity="0.3" />
              {/* Asia */}
              <path d="M 60,16 Q 80,18 84,32 T 74,48 T 62,35 Z" opacity="0.35" />
              {/* Oceanía */}
              <path d="M 80,68 Q 88,68 86,78 T 78,76 Z" opacity="0.35" />
            </g>
          )}
        </svg>

        {/* Nodes / Radar Markers */}
        {activeNodes.map((node) => {
          const isHovered = hoveredNode?.id === node.id;
          const displayMetric = node.metric || node.defaultMetric;

          return (
            <div
              key={node.id}
              onMouseEnter={() => setHoveredNode(node)}
              onMouseLeave={() => setHoveredNode(null)}
              style={{
                position: 'absolute',
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: 'translate(-50%, -50%)',
                cursor: 'pointer',
                zIndex: isHovered ? 20 : 10
              }}
            >
              {/* Pulse Ring */}
              <div
                style={{
                  position: 'absolute',
                  inset: '-5px',
                  borderRadius: '50%',
                  border: `1px solid ${accentColor}`,
                  opacity: isHovered ? 0.9 : 0.4,
                  animation: 'pulseGlow 2.5s infinite',
                  transform: isHovered ? 'scale(1.5)' : 'scale(1)',
                  transition: 'transform 0.2s ease'
                }}
              />
              {/* Dot */}
              <div
                style={{
                  width: isHovered ? '9px' : '6px',
                  height: isHovered ? '9px' : '6px',
                  borderRadius: '50%',
                  background: isHovered ? '#ffffff' : accentColor,
                  boxShadow: `0 0 10px ${accentColor}`,
                  transition: 'all 0.2s ease'
                }}
              />

              {/* Tooltip on Hover */}
              {isHovered && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(10, 14, 23, 0.95)',
                    border: `1px solid ${accentColor}`,
                    boxShadow: `0 4px 15px rgba(0,0,0,0.6), 0 0 8px ${accentColor}`,
                    borderRadius: '6px',
                    padding: '4px 8px',
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                    zIndex: 50
                  }}
                >
                  <p style={{ fontSize: '0.68rem', fontWeight: 700, color: '#fff' }}>{node.label}</p>
                  <p style={{ fontSize: '0.62rem', color: accentColor, fontWeight: 600 }}>{displayMetric}</p>
                  {node.desc && <p style={{ fontSize: '0.55rem', color: '#9ca3af' }}>{node.desc}</p>}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected / Bottom Info readout */}
      <div style={{ marginTop: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.62rem', color: '#9ca3af' }}>
        <span>{hoveredNode ? hoveredNode.label : (type === 'colombia' ? 'Pasa el cursor por las regiones' : 'Pasa el cursor por los nodos GPS')}</span>
        <span style={{ color: accentColor, fontWeight: 700 }}>
          {hoveredNode ? (hoveredNode.metric || hoveredNode.defaultMetric) : (type === 'colombia' ? 'Colombia FMCG' : 'Global Network')}
        </span>
      </div>
    </div>
  );
}
