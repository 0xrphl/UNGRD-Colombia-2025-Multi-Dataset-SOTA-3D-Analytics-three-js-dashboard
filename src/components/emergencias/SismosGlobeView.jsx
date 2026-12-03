/**
 * SismosGlobeView.jsx
 * Wrapper que prepara los datos de sismos geolocalizados para el Globe3DWidget.
 * Centra la vista en Colombia y muestra marcadores por magnitud.
 */
import React from 'react';
import Globe3DWidget from '../Globe3DWidget';

const ACCENT = '#ff6b35';

export default function SismosGlobeView({ sismos = [] }) {
  // Transformar sismos a formato de Globe3DWidget
  const places = sismos.map((s) => ({
    name: `${s.municipio} (${s.departamento})`,
    coords: [s.lon, s.lat],
    value: `Magnitud ${s.magnitud}`,
    sub: `Prof: ${s.profundidad} | ${s.fecha}`,
  }));

  return (
    <Globe3DWidget
      places={places}
      title="Globo 3D: Epicentros Sísmicos Colombia 2025"
      accentColor={ACCENT}
      initialCenter={[-73.5, 4.5]}
      initialZoom={4.5}
      isColombia={true}
    />
  );
}
