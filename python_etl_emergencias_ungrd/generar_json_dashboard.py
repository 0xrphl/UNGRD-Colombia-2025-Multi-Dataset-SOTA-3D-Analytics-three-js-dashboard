# ============================================================================
# generar_json_dashboard.py
# Genera emergencias_summary.json para el dashboard React 3D.
# A nivel de REGISTRO (no pre-agregado): el frontend filtra y agrega en vivo,
# de modo que KPIs, graficas, tabla y mapa comparten el mismo conjunto filtrado.
# ============================================================================

import os, json
import pandas as pd

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, '02_limpieza', 'data_procesado')
OUT = os.path.join(BASE, '..', 'react_3d_dashboard', 'src', 'data')

# Coordenadas aproximadas de capitales departamentales de Colombia
COORDS_DEPTOS = {
    'ANTIOQUIA': [-75.56, 6.25], 'ATLANTICO': [-74.78, 10.96],
    'BOGOTA D.C.': [-74.07, 4.71], 'BOLIVAR': [-75.51, 10.39],
    'BOYACA': [-73.36, 5.53], 'CALDAS': [-75.52, 5.07],
    'CAQUETA': [-75.62, 1.61], 'CAUCA': [-76.61, 2.44],
    'CESAR': [-73.25, 10.47], 'CHOCO': [-76.65, 5.69],
    'CORDOBA': [-75.88, 8.75], 'CUNDINAMARCA': [-74.03, 5.03],
    'HUILA': [-75.53, 2.93], 'LA GUAJIRA': [-72.90, 11.54],
    'MAGDALENA': [-74.20, 11.24], 'META': [-73.63, 4.15],
    'NARIÑO': [-77.28, 1.29], 'NORTE DE SANTANDER': [-72.51, 7.89],
    'PUTUMAYO': [-76.65, 1.15], 'QUINDIO': [-75.68, 4.53],
    'RISARALDA': [-75.69, 4.81], 'SANTANDER': [-73.13, 7.13],
    'SUCRE': [-75.39, 9.30], 'TOLIMA': [-75.23, 4.44],
    'VALLE DEL CAUCA': [-76.52, 3.45], 'ARAUCA': [-70.76, 7.09],
    'CASANARE': [-72.23, 5.34], 'GUAVIARE': [-72.64, 2.57],
    'SAN ANDRES': [-81.70, 12.58], 'AMAZONAS': [-69.94, -1.01],
    'GUAINIA': [-67.92, 3.87], 'VAUPES': [-70.23, 1.25],
    'VICHADA': [-69.85, 4.43],
}

# Columnas numericas (orden = campos 4..20 de cada fila de emergencia)
VAL_COLS = ['VAL_ASIST_HUMANITARIA', 'VAL_BANCO_MATERIALES', 'VAL_MAQUINARIA',
            'VAL_SUBSIDIOS_ARRIENDO', 'VAL_TRANSFERENCIAS', 'VAL_AGUA_SANEAMIENTO',
            'VAL_OBRAS_EMERGENCIA', 'VAL_OTROS_APOYOS']
NUM_COLS = ['MUERTOS', 'HERIDOS', 'DESAPA.', 'PERSONAS', 'FAMILIAS', 'VIV.DESTRU.',
            'VIV.AVER.', 'HECTAREAS', 'APOYO_TOTAL_FNGRD'] + VAL_COLS

EMERG_FIELDS = ['fecha', 'depto', 'municipio', 'evento', 'muertos', 'heridos',
                'desaparecidos', 'personas', 'familias', 'viv_destruidas',
                'viv_averiadas', 'hectareas', 'apoyo', 'v_asist', 'v_banco',
                'v_maq', 'v_subs', 'v_transf', 'v_agua', 'v_obras', 'v_otros', 'informal', 'comentario']
SISMO_FIELDS = ['fecha', 'depto', 'municipio', 'magnitud', 'profundidad', 'lat', 'lon']


def norm_depto(s):
    """Normaliza nombres de departamento para que coincidan entre hojas."""
    s = str(s).strip().upper()
    return 'BOGOTA D.C.' if s.startswith('BOGOTA') else s


def num(v):
    v = float(v)
    return int(v) if v == int(v) else round(v, 2)


def main():
    print("Generando emergencias_summary.json (a nivel de registro)...")
    df = pd.read_csv(os.path.join(DATA, 'emergencias_procesado.csv'), parse_dates=['FECHA'])
    si = pd.read_csv(os.path.join(DATA, 'sismos_procesado.csv'), parse_dates=['FECHA'])

    for c in NUM_COLS:
        if c not in df.columns:
            raise SystemExit(f"Falta la columna {c}: ejecute 02_limpieza/limpiar_datos.py primero")

    df['DEPARTAMENTO'] = df['DEPARTAMENTO'].map(norm_depto)
    df['MUNICIPIO'] = df['MUNICIPIO'].fillna('').astype(str)
    df = df.sort_values(['FECHA', 'CODIGO_EMERGENCIA']).reset_index(drop=True)

    # Sismos: FECHA a veces trae el anio equivocado; HORA_LOCAL es mas confiable
    si['DEPARTAMENTO'] = si['DEPARTAMENTO'].map(norm_depto)
    hl = pd.to_datetime(si['HORA_LOCAL'], errors='coerce')
    corr = int((hl.notna() & (hl.dt.normalize() != si['FECHA'])).sum())
    si['FECHA_OK'] = hl.dt.normalize().where(hl.notna(), si['FECHA'])
    si = si.sort_values('FECHA_OK').reset_index(drop=True)
    print(f"  Sismos con fecha corregida desde HORA_LOCAL: {corr}")

    deptos = sorted(set(df['DEPARTAMENTO']) | set(si['DEPARTAMENTO'].dropna()))
    eventos = sorted(df['EVENTO'].dropna().unique())
    d_idx = {d: i for i, d in enumerate(deptos)}
    e_idx = {e: i for i, e in enumerate(eventos)}

    mat = df[NUM_COLS].to_numpy(dtype=float)
    inf_col = df['MENCION_INFORMAL'].to_numpy(dtype=int) if 'MENCION_INFORMAL' in df.columns else np.zeros(len(df), dtype=int)
    comentarios = df['COMENTARIOS'].fillna('').astype(str).tolist() if 'COMENTARIOS' in df.columns else [''] * len(df)
    emerg = []
    for i in range(len(df)):
        # Normalizar y truncar de manera amigable para el dashboard si es extremadamente largo
        raw_c = comentarios[i].strip()
        c_short = raw_c if len(raw_c) <= 300 else raw_c[:297] + '...'
        emerg.append([
            df.at[i, 'FECHA'].strftime('%Y-%m-%d'), d_idx[df.at[i, 'DEPARTAMENTO']],
            df.at[i, 'MUNICIPIO'], e_idx[df.at[i, 'EVENTO']],
        ] + [num(x) for x in mat[i]] + [int(inf_col[i]), c_short])

    sismos, sin_coord = [], 0
    for r in si.to_dict('records'):
        lat, lon = r.get('LATITUD'), r.get('LONGITUD')
        ok = pd.notna(lat) and pd.notna(lon)
        sin_coord += 0 if ok else 1
        mag, prof = r.get('MAGNITUD'), r.get('PROFUNDIDAD')
        sismos.append([
            r['FECHA_OK'].strftime('%Y-%m-%d'), d_idx[r['DEPARTAMENTO']], str(r['MUNICIPIO']),
            None if pd.isna(mag) else round(float(mag), 1),
            '' if pd.isna(prof) else str(prof),
            round(float(lat), 4) if ok else None, round(float(lon), 4) if ok else None,
        ])

    out = {
        'deptos': deptos, 'eventos': eventos,
        'coords_deptos': {d: COORDS_DEPTOS[d] for d in deptos if d in COORDS_DEPTOS},
        'emerg_fields': EMERG_FIELDS, 'emerg': emerg,
        'sismo_fields': SISMO_FIELDS, 'sismos': sismos,
    }

    # Reconciliacion JSON vs CSV (falla si algo no coincide)
    checks = [
        ('filas', len(emerg), len(df)),
        ('muertos', sum(r[4] for r in emerg), int(df['MUERTOS'].sum())),
        ('heridos', sum(r[5] for r in emerg), int(df['HERIDOS'].sum())),
        ('personas', sum(r[7] for r in emerg), int(df['PERSONAS'].sum())),
        ('sismos', len(sismos), len(si)),
    ]
    for k, a, b in checks:
        print(f"  {k:9s} json={a:,}  csv={b:,}  {'OK' if a == b else 'DIFERENTE'}")
        assert a == b, f"reconciliacion fallida: {k}"
    ap_j, ap_c = sum(r[12] for r in emerg), float(df['APOYO_TOTAL_FNGRD'].sum())
    print(f"  apoyo     json={ap_j:,.2f}  csv={ap_c:,.2f}")
    assert abs(ap_j - ap_c) < 1, "reconciliacion fallida: apoyo"
    print(f"  sismos sin coordenadas (solo en tabla/KPI, no en mapa): {sin_coord}")

    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, 'emergencias_summary.json')
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print(f"[OK] {path} ({os.path.getsize(path)/1024:.0f} KB)")


if __name__ == '__main__':
    main()

