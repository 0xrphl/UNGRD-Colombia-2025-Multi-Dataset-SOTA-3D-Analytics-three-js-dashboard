import React, { useEffect, useRef, useState } from 'react';
import * as maptilersdk from '@maptiler/sdk';
import '@maptiler/sdk/dist/maptiler-sdk.css';
import { Globe, MapPin, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export default function Globe3DWidget({
  places = [],
  title = 'Globo 3D Geográfico',
  accentColor = '#00f2fe',
  initialCenter = [0, 20],
  initialZoom = 0.9,
  isColombia = false
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const placesRef = useRef(places);
  placesRef.current = places;
  const readyRef = useRef(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [activeStyle, setActiveStyle] = useState('sat');

  const apiKey = import.meta.env.VITE_MAPTILER_API_KEY || '';

  // Keyless fallback raster styles (Carto / Esri / OSM) so fresh GitHub clones run without a MapTiler API key
  const buildKeylessStyle = (styleKey) => {
    const tilesByKey = {
      osm: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      streets: ['https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png'],
      sat: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      dark: ['https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png'],
    };
    return {
      version: 8,
      projection: { type: 'globe' },
      sources: {
        base: {
          type: 'raster',
          tiles: tilesByKey[styleKey] || tilesByKey.dark,
          tileSize: 256,
        },
      },
      layers: [{ id: 'base-layer', type: 'raster', source: 'base' }],
    };
  };

  // Mapa de estilos oficiales de MapTiler SDK (o fallback libre sin API key)
  const getStyleDefinition = (styleKey) => {
    if (!apiKey) return buildKeylessStyle(styleKey);
    switch (styleKey) {
      case 'osm':
        return maptilersdk.MapStyle.OPENSTREETMAP;
      case 'streets':
        return maptilersdk.MapStyle.STREETS;
      case 'sat':
        return maptilersdk.MapStyle.SATELLITE;
      case 'dark':
      default:
        return maptilersdk.MapStyle.DATAVIZ.DARK;
    }
  };

  // 1. Inicialización del Mapa con Proyección "globe"
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (apiKey) {
      maptilersdk.config.apiKey = apiKey;
    }

    const map = new maptilersdk.Map({
      container: mapContainerRef.current,
      style: getStyleDefinition(activeStyle),
      projection: 'globe', // Proyección 3D Globe oficial
      center: isColombia ? [-73.5, 4.5] : initialCenter,
      zoom: isColombia ? 4.2 : initialZoom,
      minZoom: 0.2, // Permite alejarse en el espacio completo (zoom drag out)
      maxZoom: 16,
      scrollZoom: true,
      dragPan: true,
      dragRotate: true,
      pitchWithRotate: true,
      attributionControl: false
    });

    // Agregar controles de navegación nativos (+ / - / brújula)
    map.addControl(new maptilersdk.NavigationControl({ showCompass: true }), 'top-right');

    mapInstanceRef.current = map;

    // Crear marcadores 3D interactivos al cargar el mapa
    map.on('load', () => {
      readyRef.current = true;
      renderMarkers(map);
    });

    return () => {
      readyRef.current = false;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      try {
        map.remove();
      } catch (e) {}
    };
  }, [isColombia]);

  // 2. Renderizar o actualizar marcadores
  const renderMarkers = (map) => {
    if (!map) return;

    // Limpiar marcadores existentes
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    placesRef.current.forEach((p) => {
      if (!p.coords || p.coords.length !== 2) return;
      const col = p.color || accentColor;
      // Elemento HTML de marcador brillante con estructura anidada
      // Outer: MapTiler posiciona esto / Inner: Nosotros escalamos esto
      const el = document.createElement('div');
      el.className = 'maptiler-custom-marker';
      el.style.width = '26px';
      el.style.height = '26px';
      el.style.cursor = 'pointer';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.justifyContent = 'center';
      el.style.pointerEvents = 'auto'; // Wrapper clickable

      const inner = document.createElement('div');
      inner.className = 'marker-inner';
      inner.style.width = '14px';
      inner.style.height = '14px';
      inner.style.borderRadius = '50%';
      inner.style.backgroundColor = col;
      inner.style.boxShadow = `0 0 14px ${col}, 0 0 3px #ffffff`;
      inner.style.border = '2px solid #ffffff';
      inner.style.transition = 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      inner.style.pointerEvents = 'none'; // Eventos manejados por el wrapper
      el.appendChild(inner);

      // Hover por JS explícito en el propio div
      el.onmouseenter = () => { inner.style.transform = 'scale(1.8)'; };
      el.onmouseleave = () => { inner.style.transform = 'scale(1)'; };

      // Crear Popup nativo con diseño moderno y colores correctos
      const popupHtml = `
        <div style="padding: 2px 4px; color: #ffffff; font-family: system-ui, sans-serif; min-width: 150px;">
          <strong style="color: ${col}; font-size: 13px; display: block; margin-bottom: 4px; border-bottom: 1px solid rgba(255,255,255,0.15); padding-bottom: 4px; padding-right: 22px;">${p.name}</strong>
          <span style="font-size: 12px; font-weight: 700; color: #ffffff;">${p.value}</span>
          ${p.sub ? `<br/><span style="font-size: 10px; color: #9ca3af; font-weight: 500; display: block; margin-top: 2px;">${p.sub}</span>` : ''}
        </div>
      `;

      const popup = new maptilersdk.Popup({
        offset: 14,
        closeButton: true,
        closeOnClick: false,
        className: 'glass-globe-popup'
      }).setHTML(popupHtml);

      // Escuchar el evento de apertura nativa del popup para volar hacia allí
      popup.on('open', () => {
        setSelectedPlace(p);
        map.flyTo({
          center: p.coords,
          zoom: isColombia ? 6.2 : 3.8,
          pitch: 25,
          speed: 1.4,
          essential: true
        });
      });

      const marker = new maptilersdk.Marker({ element: el })
        .setLngLat(p.coords)
        .setPopup(popup)
        .addTo(map);

      // Guardar nombre para abrirlo programáticamente después
      marker.placeName = p.name;
      markersRef.current.push(marker);
    });
  };

  // 2b. Los filtros cambian `places`: reconstruir marcadores
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (map && readyRef.current) renderMarkers(map);
  }, [places]);

  // 3. Cambio de estilo dinámico (Dark / Streets / OSM / Sat)
  const handleStyleChange = (styleKey) => {
    setActiveStyle(styleKey);
    const map = mapInstanceRef.current;
    if (map) {
      map.setStyle(getStyleDefinition(styleKey));
      map.once('style.load', () => {
        renderMarkers(map);
      });
    }
  };

  // 4. Vuelo de cámara 3D y apertura de popup
  const flyToPlace = (place) => {
    setSelectedPlace(place);
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo({
        center: place.coords,
        zoom: isColombia ? 6.2 : 3.8,
        pitch: 25,
        speed: 1.4,
        essential: true
      });

      // Abrir el popup del marcador seleccionado
      markersRef.current.forEach(m => {
        if (m.placeName === place.name) {
          if (!m.getPopup().isOpen()) {
            m.togglePopup();
          }
        } else if (m.getPopup().isOpen()) {
          m.togglePopup(); // Cerrar los demás popups
        }
      });
    }
  };

  // 5. Resetear vista a posición inicial
  const resetView = () => {
    setSelectedPlace(null);
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo({
        center: isColombia ? [-73.5, 4.5] : initialCenter,
        zoom: isColombia ? 4.2 : initialZoom,
        pitch: 0,
        bearing: 0,
        speed: 1.2
      });
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header con Controles de Estilo (Dark, Streets, OSM, Sat) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Globe size={16} color={accentColor} />
          <h4 style={{ fontSize: '0.84rem', fontWeight: 800, color: '#fff' }}>{title}</h4>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {/* Style Switcher */}
          <div style={{ display: 'flex', gap: '2px', background: 'rgba(255,255,255,0.06)', padding: '2px', borderRadius: '6px' }}>
            <button
              onClick={() => handleStyleChange('dark')}
              style={{
                fontSize: '0.58rem',
                padding: '2px 6px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                background: activeStyle === 'dark' ? accentColor : 'transparent',
                color: activeStyle === 'dark' ? '#000' : '#cbd5e1',
                fontWeight: 700
              }}
            >
              Dark
            </button>
            <button
              onClick={() => handleStyleChange('streets')}
              style={{
                fontSize: '0.58rem',
                padding: '2px 6px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                background: activeStyle === 'streets' ? accentColor : 'transparent',
                color: activeStyle === 'streets' ? '#000' : '#cbd5e1',
                fontWeight: 700
              }}
            >
              Streets
            </button>
            <button
              onClick={() => handleStyleChange('osm')}
              style={{
                fontSize: '0.58rem',
                padding: '2px 6px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                background: activeStyle === 'osm' ? accentColor : 'transparent',
                color: activeStyle === 'osm' ? '#000' : '#cbd5e1',
                fontWeight: 700
              }}
            >
              OSM
            </button>
            <button
              onClick={() => handleStyleChange('sat')}
              style={{
                fontSize: '0.58rem',
                padding: '2px 6px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                background: activeStyle === 'sat' ? accentColor : 'transparent',
                color: activeStyle === 'sat' ? '#000' : '#cbd5e1',
                fontWeight: 700
              }}
            >
              Sat
            </button>
          </div>

          {/* Reset button */}
          <button
            onClick={resetView}
            title="Resetear vista del globo"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: `1px solid ${accentColor}44`,
              color: accentColor,
              borderRadius: '5px',
              padding: '3px 6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <RotateCcw size={11} />
          </button>
        </div>
      </div>

      {/* 3D MapTiler Globe WebGL Viewport */}
      <div style={{
        position: 'relative',
        flex: 1,
        minHeight: '235px',
        borderRadius: '12px',
        overflow: 'hidden',
        background: '#07090f',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: 'inset 0 0 25px rgba(0,0,0,0.8)'
      }}>
        {/* Contenedor oficial MapTiler con pointerEvents y touchAction activos para drag & zoom */}
        <div
          ref={mapContainerRef}
          style={{
            width: '100%',
            height: '100%',
            position: 'absolute',
            inset: 0,
            pointerEvents: 'auto',
            touchAction: 'none'
          }}
        />
      </div>

      {/* Cabecera con contador total de regiones/nodos georreferenciados */}
      <div style={{
        marginTop: '8px',
        marginBottom: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '3px 8px',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '6px',
        pointerEvents: 'auto'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <MapPin size={11} color={accentColor} />
          <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Nodos Georreferenciados
          </span>
        </div>
        <span style={{
          fontSize: '0.62rem',
          fontWeight: 800,
          color: accentColor,
          background: `${accentColor}20`,
          border: `1px solid ${accentColor}44`,
          borderRadius: '4px',
          padding: '1px 8px'
        }}>
          TOTAL: {[...new Map(places.map(p => [p.name, p])).values()].length} REGIONES
        </span>
      </div>

      {/* Filas Adaptativas para las Etiquetas Inferiores (Multi-Row Wrap) */}
      <div style={{
        marginTop: '2px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '5px',
        maxHeight: '120px',
        overflowY: 'auto',
        paddingRight: '2px',
        pointerEvents: 'auto'
      }}>
        {[...new Map(places.map(p=>[p.name,p])).values()].map((p, idx) => {
          const isSelected = selectedPlace?.name === p.name;
          return (
            <button
              key={idx}
              onClick={() => flyToPlace(p)}
              style={{
                fontSize: '0.62rem',
                padding: '3px 8px',
                borderRadius: '6px',
                border: `1px solid ${isSelected ? accentColor : 'rgba(255,255,255,0.08)'}`,
                background: isSelected ? `${accentColor}25` : 'rgba(255,255,255,0.03)',
                color: isSelected ? '#ffffff' : '#cbd5e1',
                cursor: 'pointer',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease'
              }}
            >
              <MapPin size={10} color={accentColor} />
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
