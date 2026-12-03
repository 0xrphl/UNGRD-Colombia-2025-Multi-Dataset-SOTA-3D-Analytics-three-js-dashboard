# ============================================================================
# limpiar_datos.py
# Proyecto: Análisis de Emergencias UNGRD 2025
# Descripción:
#   Limpia y normaliza los CSVs crudos extraídos por extraer_tablas.py.
#   Incluye: conversión de fechas, relleno de nulos, estandarización de
#   texto, parseo de metadatos sísmicos (COMENTARIOS) y análisis textual
#   de incendios estructurales.
# Salida: ./data_procesado/*.csv
# ============================================================================

import os, re
import numpy as np
import pandas as pd

# ── Rutas ──────────────────────────────────────────────────────────────────
BASE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(BASE, '..', '01_extraccion_raw', 'data_raw')
OUT = os.path.join(BASE, 'data_procesado')


def cargar_raw(nombre):
    """Carga un CSV crudo desde la carpeta data_raw."""
    path = os.path.join(RAW, nombre)
    print(f"  Cargando: {path}")
    return pd.read_csv(path, encoding='utf-8-sig')


# ── Columnas numéricas de afectación ──────────────────────────────────────
COLS_NUMERICAS = ['MUERTOS', 'HERIDOS', 'DESAPA.', 'PERSONAS', 'FAMILIAS',
                  'VIV.DESTRU.', 'VIV.AVER.', 'HECTAREAS']

# Columnas de apoyo economico del FNGRD (hoja REPORTE DE EMERGENCIAS).
# Se leen POR POSICION porque el encabezado 'VALOR' se repite (VALOR, VALOR .1, ...).
# posicion -> nombre limpio
COLS_VALOR_POS = {
    39: 'VAL_ASIST_HUMANITARIA',
    43: 'VAL_BANCO_MATERIALES',
    48: 'VAL_MAQUINARIA',
    50: 'VAL_SUBSIDIOS_ARRIENDO',
    53: 'VAL_TRANSFERENCIAS',   # columna 'INVERSION ' (no tiene VALOR propio)
    57: 'VAL_AGUA_SANEAMIENTO',
    59: 'VAL_OBRAS_EMERGENCIA',
    61: 'VAL_OTROS_APOYOS',
    66: 'APOYO_TOTAL_FNGRD',    # 'APOYO TOTAL DEL FNGRD' (columna BO)
}
COLS_VALOR = list(COLS_VALOR_POS.values())

# Términos de vivienda informal para análisis textual de incendios (usar grupos no capturantes (?:...))
TERMINOS_INFORMAL = [
    r'asentamiento(?:s)?',
    r'invasi(?:o|ó)n(?:es)?',
    r'subnormal(?:es)?',
    r'vivienda(?:s)?\s+informal(?:es)?',
    r'tugurio(?:s)?',
    r'cambuche(?:s)?',
    r'rancho(?:s)?',
    r'improvisad(?:a|o)(?:s)?',
    r'precaria(?:s)?',
    r'alto\s+riesgo',
    r'vivienda(?:s)?\s+(?:en|de)\s+madera',
    r'madera\s+y\s+zinc',
    r'bahareque',
    r'artesanal(?:es)?',
    r'material\s+precario',
    r'ocupaci(?:o|ó)n\s+(?:ilegal|de\s+hecho)',
    r'barrio\s+marginal'
]


def limpiar_emergencias(df):
    """
    Limpia la hoja REPORTE DE EMERGENCIAS:
    1. Filtra columnas de interés
    2. Convierte FECHA a datetime (formato Excel serial number)
    3. Rellena nulos numéricos con 0
    4. Estandariza textos (mayúsculas, strip)
    5. Elimina filas sin datos relevantes
    """
    print("\n── Limpiando REPORTE DE EMERGENCIAS ──")

    # Extraer columnas monetarias por posición (antes de filtrar por nombre)
    n_cols = len(df.columns)
    for pos, nombre in COLS_VALOR_POS.items():
        if pos < n_cols:
            df[nombre] = pd.to_numeric(df.iloc[:, pos], errors='coerce').fillna(0.0)
    if 'CODIGO EMERGENCIA' in df.columns:
        df['CODIGO_EMERGENCIA'] = pd.to_numeric(df['CODIGO EMERGENCIA'], errors='coerce')
    n_raw = len(df)
    total_raw = float(df['APOYO_TOTAL_FNGRD'].sum()) if 'APOYO_TOTAL_FNGRD' in df.columns else 0.0

    # Seleccionar columnas de interés (todas las disponibles útiles)
    cols_interes = [
        'FECHA', 'DEPARTAMENTO', 'MUNICIPIO', 'EVENTO',
        'CODIFICACIÓN SEGUN DIVIPOLA', 'COORDENADAS',
        'MUERTOS', 'HERIDOS', 'DESAPA.', 'PERSONAS', 'FAMILIAS',
        'VIV.DESTRU.', 'VIV.AVER.', 'HECTAREAS', 'COMENTARIOS',
        'CODIGO_EMERGENCIA'
    ] + COLS_VALOR
    # Solo mantener las que existen en el dataframe
    cols_disponibles = [c for c in cols_interes if c in df.columns]
    df = df[cols_disponibles].copy()
    print(f"  Columnas seleccionadas: {len(cols_disponibles)}")

    # Convertir FECHA: puede venir como serial Excel o como string ya parseado
    if 'FECHA' in df.columns:
        # Intentar primero como numérico (serial Excel)
        num = pd.to_numeric(df['FECHA'], errors='coerce')
        if num.notna().sum() > num.isna().sum():
            df['FECHA'] = pd.to_datetime(num, origin='1899-12-30',
                                         unit='D', errors='coerce')
        else:
            df['FECHA'] = pd.to_datetime(df['FECHA'], errors='coerce')
        fechas_validas = df['FECHA'].notna().sum()
        print(f"  Fechas convertidas: {fechas_validas:,} válidas")

    # Rellenar valores numéricos nulos con 0
    for col in COLS_NUMERICAS:
        if col in df.columns:
            nulos_antes = df[col].isna().sum()
            df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0).astype(int)
            if nulos_antes > 0:
                print(f"  {col}: {nulos_antes:,} nulos rellenados con 0")

    # Estandarizar columnas de texto
    for col in ['DEPARTAMENTO', 'MUNICIPIO', 'EVENTO', 'COMENTARIOS']:
        if col in df.columns:
            df[col] = (df[col].astype(str)
                       .str.upper()
                       .str.strip()
                       .str.replace(r'\s+', ' ', regex=True)
                       .replace('NAN', np.nan))

    # Las filas sin EVENTO se conservan como 'SIN CLASIFICAR' (no se pierde apoyo FNGRD)
    n_sin_evento = int(df['EVENTO'].isna().sum())
    if n_sin_evento:
        print(f"  Filas sin EVENTO -> 'SIN CLASIFICAR': {n_sin_evento}")
        df['EVENTO'] = df['EVENTO'].fillna('SIN CLASIFICAR')

    # Eliminar filas sin departamento
    mask_valida = df['DEPARTAMENTO'].notna()
    eliminadas = (~mask_valida).sum()
    df = df[mask_valida].reset_index(drop=True)
    print(f"  Filas eliminadas (vacías): {eliminadas:,}")
    print(f"  Filas finales: {len(df):,}")

    # Reconciliación contra la hoja cruda
    print(f"  RECONCILIACION filas: crudo={n_raw:,} procesado={len(df):,}")
    if 'APOYO_TOTAL_FNGRD' in df.columns:
        print(f"  RECONCILIACION apoyo FNGRD: crudo={total_raw:,.2f} procesado={df['APOYO_TOTAL_FNGRD'].sum():,.2f}")

    # Agregar columnas derivadas
    if 'FECHA' in df.columns:
        df['ANIO'] = df['FECHA'].dt.year
        df['MES'] = df['FECHA'].dt.month
        df['MES_NOMBRE'] = df['FECHA'].dt.month_name()
        df['DIA_SEMANA'] = df['FECHA'].dt.day_name()

    # Análisis textual de comentarios sobre vivienda informal / invasión / tugurios
    if 'COMENTARIOS' in df.columns:
        patron = '|'.join(TERMINOS_INFORMAL)
        df['MENCION_INFORMAL'] = df['COMENTARIOS'].str.contains(patron, case=False, na=False).astype(int)
        df['DETALLE_INFORMAL'] = df['COMENTARIOS'].str.findall(patron, flags=re.IGNORECASE).apply(
            lambda x: ', '.join(set(x)) if isinstance(x, list) and len(x) > 0 else ''
        )
    else:
        df['MENCION_INFORMAL'] = 0
        df['DETALLE_INFORMAL'] = ''

    return df


def parsear_comentario_sismo(texto):
    """
    Parsea el campo COMENTARIOS de sismos para extraer metadatos:
    latitud, longitud, magnitud, profundidad, ID del sismo, hora, estado.

    Soporta múltiples formatos:
      - Formato SGC INFORMA con saltos de línea
      - Formato CDGRD INFORMA
      - Formato plano separado por comas/punto y coma

    Args:
        texto (str): Contenido de la columna COMENTARIOS

    Returns:
        dict: Diccionario con campos extraídos
    """
    if not isinstance(texto, str) or texto.strip() == '' or texto == 'NAN':
        return {}

    resultado = {}

    # ── ID del sismo ──
    m = re.search(r'ID\s+DEL\s+SISMO:\s*(SGC\w+)', texto, re.IGNORECASE)
    if m:
        resultado['ID_SISMO'] = m.group(1).strip()

    # ── Magnitud ──
    m = re.search(r'MAGNITUD:\s*([\d.]+)', texto, re.IGNORECASE)
    if m:
        resultado['MAGNITUD'] = float(m.group(1))

    # ── Profundidad ──
    m = re.search(r'PROFUNDIDAD:\s*(.+?)(?:\n|,|$)', texto, re.IGNORECASE)
    if m:
        resultado['PROFUNDIDAD'] = m.group(1).strip()

    # ── Latitud: múltiples formatos ──
    m = re.search(r'LATITUD:\s*([-\d.]+)\s*(?:°|GRADOS)?', texto, re.IGNORECASE)
    if m:
        resultado['LATITUD'] = float(m.group(1))

    # ── Longitud: múltiples formatos ──
    m = re.search(r'LONGITUD:?\s*([-]?\d+\.?\d*)\s*(?:°|GRADOS)?', texto, re.IGNORECASE)
    if m:
        try:
            lon = float(m.group(1))
            # Asegurar que longitud sea negativa (hemisferio oeste, Colombia)
            if lon > 0 and lon > 60:
                lon = -lon
            resultado['LONGITUD'] = lon
        except ValueError:
            pass

    # ── Hora local ──
    m = re.search(r'HORA\s+LOCAL:\s*([\d\-: ]+)', texto, re.IGNORECASE)
    if not m:
        m = re.search(r'FECHA:\s*([\d\-]+\s+[\d:]+)\s+HORA\s+LOCAL', texto, re.IGNORECASE)
    if m:
        resultado['HORA_LOCAL'] = m.group(1).strip()

    # ── Estado ──
    m = re.search(r'ESTADO:\s*(.*?)(?:\n|$)', texto, re.IGNORECASE)
    if m:
        resultado['ESTADO'] = m.group(1).strip()

    # ── Municipios cercanos ──
    m = re.search(r'MUNICIPIOS\s+CERCANOS:\s*(.+?)(?:ESTADO|AFECT|ACCI|$)',
                  texto, re.IGNORECASE | re.DOTALL)
    if m:
        resultado['MUNICIPIOS_CERCANOS'] = re.sub(r'\s+', ' ', m.group(1)).strip()

    # ── Región (del encabezado) ──
    m = re.search(r'REGI[OÓ]N:\s*(.+?)(?:\n|,|;)', texto, re.IGNORECASE)
    if m:
        resultado['REGION'] = m.group(1).strip()

    return resultado


def limpiar_sismos(df):
    """
    Limpia la hoja SISMO SIN AFECTACIÓN:
    1. Convierte FECHA a datetime
    2. Estandariza textos
    3. Parsea COMENTARIOS para extraer metadatos (lat, lon, magnitud, etc.)
    4. Crea un DataFrame expandido con las columnas parseadas
    """
    print("\n── Limpiando SISMO SIN AFECTACIÓN ──")

    # Convertir FECHA
    if 'FECHA' in df.columns:
        num = pd.to_numeric(df['FECHA'], errors='coerce')
        if num.notna().sum() > num.isna().sum():
            df['FECHA'] = pd.to_datetime(num, origin='1899-12-30',
                                         unit='D', errors='coerce')
        else:
            df['FECHA'] = pd.to_datetime(df['FECHA'], errors='coerce')

    # Estandarizar textos (excepto COMENTARIOS que se deja como está para parseo)
    for col in ['DEPARTAMENTO', 'MUNICIPIO', 'EVENTO']:
        if col in df.columns:
            df[col] = (df[col].astype(str).str.upper().str.strip()
                       .str.replace(r'\s+', ' ', regex=True)
                       .replace('NAN', np.nan))

    # Eliminar filas vacías (sin departamento ni evento)
    mask = df['DEPARTAMENTO'].notna() & df['EVENTO'].notna()
    df = df[mask].reset_index(drop=True)
    print(f"  Filas válidas de sismos: {len(df):,}")

    # Parsear COMENTARIOS para extraer metadatos
    if 'COMENTARIOS' in df.columns:
        print("  Parseando metadatos de COMENTARIOS...")
        metadata = df['COMENTARIOS'].apply(parsear_comentario_sismo)
        meta_df = pd.DataFrame(metadata.tolist())

        # Unir metadata al dataframe original
        df = pd.concat([df, meta_df], axis=1)

        # Estadísticas del parseo
        for col in ['MAGNITUD', 'LATITUD', 'LONGITUD', 'PROFUNDIDAD']:
            if col in df.columns:
                n = df[col].notna().sum()
                print(f"    {col}: {n} valores extraídos")

    # Agregar columnas temporales
    if 'FECHA' in df.columns:
        df['ANIO'] = df['FECHA'].dt.year
        df['MES'] = df['FECHA'].dt.month

    return df


def analizar_incendios(df_emergencias):
    """
    Filtra incendios estructurales y analiza menciones de viviendas informales.
    Cuantifica términos como 'tugurios', 'invasión', 'viviendas informales'.

    Args:
        df_emergencias (pd.DataFrame): DataFrame limpio de emergencias

    Returns:
        pd.DataFrame: Subconjunto de incendios con columnas de análisis textual
    """
    print("\n── Análisis de INCENDIO ESTRUCTURAL ──")

    # Filtrar solo incendios estructurales
    mask = df_emergencias['EVENTO'].str.contains('INCENDIO ESTRUCTURAL', na=False)
    df_inc = df_emergencias[mask].copy()
    print(f"  Total incendios estructurales: {len(df_inc):,}")

    # Contar menciones de términos de vivienda informal
    if 'COMENTARIOS' in df_inc.columns:
        patron = '|'.join(TERMINOS_INFORMAL)
        df_inc['MENCION_INFORMAL'] = df_inc['COMENTARIOS'].str.contains(
            patron, case=False, na=False).astype(int)
        total_menciones = df_inc['MENCION_INFORMAL'].sum()
        print(f"  Menciones de vivienda informal/tugurios: {total_menciones}")

    return df_inc


def generar_calendario(df_em, df_si):
    """Genera tabla calendario maestra para Power BI."""
    fechas = pd.concat([df_em['FECHA'].dropna(), df_si['FECHA'].dropna()])
    rango = pd.date_range(start=fechas.min(), end=fechas.max(), freq='D')
    cal = pd.DataFrame({'Date': rango})
    cal['Year'] = cal['Date'].dt.year
    cal['Month'] = cal['Date'].dt.month
    cal['MonthName'] = cal['Date'].dt.month_name()
    cal['Day'] = cal['Date'].dt.day
    cal['Quarter'] = cal['Date'].dt.quarter
    return cal


def guardar(df, nombre, ruta):
    """Guarda DataFrame como CSV en la ruta de salida."""
    path = os.path.join(ruta, f"{nombre}.csv")
    df.to_csv(path, index=False, encoding='utf-8-sig')
    print(f"  [GUARDADO] {nombre}.csv ({len(df):,} filas)")


def main():
    """Función principal: limpia y exporta todos los datasets procesados."""
    print("=" * 70)
    print("  LIMPIEZA DE DATOS - EMERGENCIAS UNGRD 2025")
    print("=" * 70)

    os.makedirs(OUT, exist_ok=True)

    # 1. Cargar datos crudos
    df_em_raw = cargar_raw('emergencias_general_raw.csv')
    df_si_raw = cargar_raw('sismos_sin_afectacion_raw.csv')

    # 2. Limpiar emergencias
    df_em = limpiar_emergencias(df_em_raw)
    guardar(df_em, 'emergencias_procesado', OUT)

    # 3. Limpiar sismos y parsear COMENTARIOS
    df_si = limpiar_sismos(df_si_raw)
    guardar(df_si, 'sismos_procesado', OUT)

    # 4. Análisis de incendios estructurales
    df_inc = analizar_incendios(df_em)
    guardar(df_inc, 'incendios_estructurales', OUT)

    # 5. Generar calendario
    cal = generar_calendario(df_em, df_si)
    guardar(cal, 'master_calendar_emergencias', OUT)

    # 6. Resumen estadístico
    print("\n" + "=" * 70)
    print("  RESUMEN ESTADÍSTICO")
    print("=" * 70)
    print(f"  Total emergencias:           {len(df_em):,}")
    print(f"  Total sismos sin afectación: {len(df_si):,}")
    print(f"  Incendios estructurales:     {len(df_inc):,}")
    for c in ['MUERTOS', 'HERIDOS', 'PERSONAS', 'VIV.DESTRU.', 'VIV.AVER.']:
        if c in df_em.columns:
            print(f"  {c}: {int(df_em[c].sum()):,}")
    if 'MAGNITUD' in df_si.columns:
        print(f"  Magnitud sísmica promedio:   {df_si['MAGNITUD'].mean():.1f}")
    print("=" * 70)


if __name__ == '__main__':
    main()
