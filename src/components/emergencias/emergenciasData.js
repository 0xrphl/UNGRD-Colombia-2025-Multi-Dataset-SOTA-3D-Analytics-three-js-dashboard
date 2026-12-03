/**
 * emergenciasData.js – Fuente única de verdad del dashboard de Emergencias.
 * Decodifica el JSON a nivel de registro y calcula TODOS los agregados desde
 * el mismo conjunto filtrado (fecha, departamento, evento).
 * Apoyo = "APOYO TOTAL DEL FNGRD" (COP), no es un costo de daños evaluado.
 */
import raw from '../../data/emergencias_summary.json';

export const DEPTOS = raw.deptos;
export const EVENTOS = raw.eventos;
const COORDS = raw.coords_deptos;

// Conceptos de apoyo (orden = campos 13..20 de cada fila)
export const CONCEPTOS = [
  ['Asistencia humanitaria', 13], ['Banco de materiales', 14], ['Maquinaria amarilla', 15],
  ['Subsidios de arriendo', 16], ['Transferencias', 17], ['Agua y saneamiento', 18],
  ['Obras de emergencia', 19], ['Otros apoyos', 20],
];

/** Registros decodificados una sola vez. */
export const EMERG = raw.emerg.map((r, i) => ({
  id: i, fecha: r[0], depto: DEPTOS[r[1]], municipio: r[2] === 'DEPARTAMENTO' ? '(Departamental)' : r[2],
  evento: EVENTOS[r[3]], muertos: r[4], heridos: r[5], desaparecidos: r[6], personas: r[7],
  familias: r[8], vivDestruidas: r[9], vivAveriadas: r[10], hectareas: r[11], apoyo: r[12],
  informal: r[21] || 0, comentario: r[22] || '', row: r,
}));

export const SISMOS = raw.sismos.map((r, i) => ({
  id: i, fecha: r[0], depto: DEPTOS[r[1]], municipio: r[2], magnitud: r[3],
  profundidad: r[4], lat: r[5], lon: r[6],
}));

export const FECHA_MIN = EMERG.reduce((m, r) => (r.fecha < m ? r.fecha : m), '9999');
export const FECHA_MAX = EMERG.reduce((m, r) => (r.fecha > m ? r.fecha : m), '0000');

export const EMPTY_FILTERS = {
  departamento: '',
  evento: '',
  departamentos: [],
  eventos: [],
  desde: '',
  hasta: '',
  soloInformal: false
};

const inRange = (f, d) => (!f.desde || d >= f.desde) && (!f.hasta || d <= f.hasta);

/** Aplica los filtros y calcula todo lo que el dashboard muestra. */
export function compute(f) {
  const deptoFilterActive = (f.departamentos && f.departamentos.length > 0) || !!f.departamento;
  const deptoMatch = (depto) => {
    if (f.departamentos && f.departamentos.length > 0) {
      if (f.departamentos.includes('__NONE__')) return false;
      return f.departamentos.includes(depto);
    }
    return !f.departamento || depto === f.departamento;
  };

  const eventoFilterActive = (f.eventos && f.eventos.length > 0) || !!f.evento;
  const eventoMatch = (evento) => {
    if (f.eventos && f.eventos.length > 0) {
      if (f.eventos.includes('__NONE__')) return false;
      return f.eventos.includes(evento);
    }
    return !f.evento || evento === f.evento;
  };

  const em = EMERG.filter(r => {
    if (f.soloInformal) {
      if (r.evento !== 'INCENDIO ESTRUCTURAL' || !r.informal) return false;
    }
    return deptoMatch(r.depto) && eventoMatch(r.evento) && inRange(f, r.fecha);
  });

  // Los sismos sin afectación solo aplican cuando no se filtra otro tipo de evento ni filtro de incendios informales
  const sismoMatch = (!eventoFilterActive || (f.eventos && f.eventos.includes('SISMO')) || f.evento === 'SISMO');
  const sis = (!f.soloInformal && sismoMatch)
    ? SISMOS.filter(s => deptoMatch(s.depto) && inRange(f, s.fecha))
    : [];

  const k = { total: em.length, muertos: 0, heridos: 0, personas: 0, vivDestruidas: 0,
    vivAveriadas: 0, apoyo: 0, apoyoRows: 0, incendios: 0, incendiosInformales: 0 };
  const months = new Map();
  const dep = new Map(DEPTOS.map(d => [d, { departamento: d, n: 0, muertos: 0, heridos: 0,
    personas: 0, viviendas: 0, apoyo: 0 }]));
  const ev = new Map();
  const conc = CONCEPTOS.map(([name]) => ({ name, value: 0 }));

  for (const r of em) {
    k.muertos += r.muertos; k.heridos += r.heridos; k.personas += r.personas;
    k.vivDestruidas += r.vivDestruidas; k.vivAveriadas += r.vivAveriadas; k.apoyo += r.apoyo;
    if (r.apoyo > 0) k.apoyoRows++;
    if (r.evento === 'INCENDIO ESTRUCTURAL') {
      k.incendios++;
      if (r.informal) k.incendiosInformales++;
    }

    const m = r.fecha.slice(0, 7);
    const t = months.get(m) || { MES_ANIO: m, emergencias: 0, muertos: 0, heridos: 0, personas: 0, apoyo: 0 };
    t.emergencias++; t.muertos += r.muertos; t.heridos += r.heridos; t.personas += r.personas; t.apoyo += r.apoyo;
    months.set(m, t);

    const d = dep.get(r.depto);
    d.n++; d.muertos += r.muertos; d.heridos += r.heridos; d.personas += r.personas;
    d.viviendas += r.vivDestruidas + r.vivAveriadas; d.apoyo += r.apoyo;

    const e = ev.get(r.evento) || { evento: r.evento, cantidad: 0, muertos: 0, apoyo: 0 };
    e.cantidad++; e.muertos += r.muertos; e.apoyo += r.apoyo;
    ev.set(r.evento, e);

    if (r.apoyo > 0) CONCEPTOS.forEach(([, idx], i) => { conc[i].value += r.row[idx]; });
  }

  const mags = sis.map(s => s.magnitud).filter(v => v != null);
  const byEvento = [...ev.values()].sort((a, b) => b.cantidad - a.cantidad);
  return {
    filtered: em, sismos: sis, kpi: {
      ...k, sismos: sis.length,
      magProm: mags.length ? mags.reduce((a, b) => a + b, 0) / mags.length : null,
      magMax: mags.length ? Math.max(...mags) : null,
    },
    timeline: [...months.values()].sort((a, b) => a.MES_ANIO.localeCompare(b.MES_ANIO)),
    byDepto: [...dep.values()].filter(d => d.n > 0),
    byEvento, pie: byEvento.slice(0, 6).map(e => ({ name: e.evento, value: e.cantidad })),
    conceptos: conc.filter(c => c.value > 0).sort((a, b) => b.value - a.value),
    // Mapa: epicentros con coordenadas + burbujas por departamento
    mapSismos: sis.filter(s => s.lat != null && s.lon != null),
    coords: COORDS,
  };
}

/** COP compacto: $185,8 mil M / $42,4 M / $1,2 mil */
export function fmtCOP(v) {
  const a = Math.abs(v);
  const f = (n) => n.toLocaleString('es-CO', { maximumFractionDigits: 1 });
  if (a >= 1e12) return `$${f(v / 1e12)} B`;
  if (a >= 1e9) return `$${f(v / 1e9)} mil M`;
  if (a >= 1e6) return `$${f(v / 1e6)} M`;
  if (a >= 1e3) return `$${f(v / 1e3)} mil`;
  return `$${f(v)}`;
}
export const fmtN = (n) => (typeof n === 'number' ? n.toLocaleString('es-CO') : n);
