# ============================================================================
# extraer_tablas.py
# Proyecto: Análisis de Emergencias UNGRD 2025
# Asignatura: Ingeniería de Datos Aplicada a Sistemas Físicos
# Docente: Ing. Diego Fernando Flórez Trujillo, MSc
#
# Descripción:
#   Extrae las 4 hojas del archivo REPORTE-ANUAL-EMERGENCIAS-2025.xls
#   y las guarda como CSVs sin transformar (datos crudos / raw).
#
# Hojas:
#   0 - REPORTE DE EMERGENCIAS  (6511 filas, 67 cols) → Registro principal
#   1 - SISMO SIN AFECTACIÓN    (224 filas, 9 cols)   → Sismos sin daño
#   2 - Evento                  (34 filas, 1 col)     → Catálogo de eventos
#   3 - Divipola                (1157 filas, 6 cols)   → Tabla DIVIPOLA
#
# Salida: ./data_raw/*.csv
# ============================================================================

import os, sys
import pandas as pd

# ── Rutas ──────────────────────────────────────────────────────────────────
RUTA_EXCEL = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    '..', 'REPORTE-ANUAL-EMERGENCIAS-2025.xls'
)
RUTA_SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data_raw')


def guardar_csv(df, nombre, ruta):
    """Guarda DataFrame como CSV UTF-8 con BOM para compatibilidad Excel."""
    path = os.path.join(ruta, f"{nombre}.csv")
    df.to_csv(path, index=False, encoding='utf-8-sig')
    print(f"   [GUARDADO] {nombre}.csv ({len(df):,} filas, {os.path.getsize(path)/1024:.1f} KB)")


def main():
    """Función principal: extrae las 4 hojas del XLS a CSVs crudos."""
    print("=" * 70)
    print("  EXTRACCIÓN RAW - REPORTE ANUAL EMERGENCIAS UNGRD 2025")
    print("=" * 70)

    # Verificar archivo fuente
    if not os.path.isfile(RUTA_EXCEL):
        print(f"[ERROR] Archivo no encontrado: {RUTA_EXCEL}")
        sys.exit(1)
    print(f"[OK] Archivo fuente: {RUTA_EXCEL}")

    os.makedirs(RUTA_SALIDA, exist_ok=True)
    xls = pd.ExcelFile(RUTA_EXCEL, engine='xlrd')
    print(f"[OK] Hojas: {xls.sheet_names}")

    # ── Hoja 0: Reporte de Emergencias (header en fila 4) ──
    print("\n── Hoja 0: REPORTE DE EMERGENCIAS ──")
    df_em = pd.read_excel(xls, sheet_name='REPORTE DE EMERGENCIAS', header=4)
    print(f"   {len(df_em):,} filas × {len(df_em.columns)} cols")
    guardar_csv(df_em, 'emergencias_general_raw', RUTA_SALIDA)

    # ── Hoja 1: Sismos sin Afectación (header en fila 4) ──
    print("\n── Hoja 1: SISMO SIN AFECTACIÓN ──")
    df_si = pd.read_excel(xls, sheet_name='SISMO SIN AFECTACIÓN', header=4)
    print(f"   {len(df_si):,} filas × {len(df_si.columns)} cols")
    guardar_csv(df_si, 'sismos_sin_afectacion_raw', RUTA_SALIDA)

    # ── Hoja 2: Catálogo de Eventos (sin encabezado) ──
    print("\n── Hoja 2: Evento (Catálogo) ──")
    df_ev = pd.read_excel(xls, sheet_name='Evento', header=None, names=['TIPO_EVENTO'])
    print(f"   {len(df_ev)} tipos de evento")
    guardar_csv(df_ev, 'catalogo_eventos_raw', RUTA_SALIDA)

    # ── Hoja 3: DIVIPOLA (header en fila 0) ──
    print("\n── Hoja 3: Divipola ──")
    df_div = pd.read_excel(xls, sheet_name='Divipola', header=0)
    print(f"   {len(df_div):,} municipios")
    guardar_csv(df_div, 'divipola_raw', RUTA_SALIDA)

    # Resumen
    print("\n" + "=" * 70)
    print("  EXTRACCIÓN COMPLETADA - 4 archivos CSV generados en data_raw/")
    print("=" * 70)


if __name__ == '__main__':
    main()
