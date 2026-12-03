# 🚨 Análisis de Emergencias UNGRD Colombia 2025

## Proyecto: Ingeniería de Datos Aplicada a Sistemas Físicos
**Docente:** Ing. Diego Fernando Flórez Trujillo, MSc

---

## 📂 Estructura del Proyecto

```
emergencias_ungrd/
├── README.md                          ← Este archivo
├── generar_json_dashboard.py          ← Genera JSON para dashboard 3D
│
├── 01_extraccion_raw/
│   ├── extraer_tablas.py              ← Extrae 4 hojas del XLS a CSV
│   └── data_raw/                      ← CSVs crudos (sin modificar)
│       ├── emergencias_general_raw.csv
│       ├── sismos_sin_afectacion_raw.csv
│       ├── catalogo_eventos_raw.csv
│       └── divipola_raw.csv
│
├── 02_limpieza/
│   ├── limpiar_datos.py               ← Limpieza y normalización
│   └── data_procesado/                ← CSVs limpios
│       ├── emergencias_procesado.csv
│       ├── sismos_procesado.csv
│       ├── incendios_estructurales.csv
│       └── master_calendar_emergencias.csv
│
├── 03_matplotlib/
│   ├── README.md                      ← Interpretación de gráficas
│   ├── generar_graficas.py            ← 5 visualizaciones
│   └── imgs/                          ← Imágenes generadas
│
├── 04_predictivo/                     ← Modelo de series de tiempo
│
└── 05_insercion_powerbi/              ← Inserción automatizada PBIP / PBIR
    ├── README.md
    └── insertar_visuales_pbip.py
```

## 🚀 Ejecución Paso a Paso

```bash
# 1. Extraer datos crudos del Excel
cd 01_extraccion_raw
python extraer_tablas.py

# 2. Limpiar y normalizar datos
cd ../02_limpieza
python limpiar_datos.py

# 3. Generar gráficas matplotlib
cd ../03_matplotlib
python generar_graficas.py

# 4. Generar JSON para dashboard 3D
cd ..
python generar_json_dashboard.py

# 5. Insertar gráficas y construir dashboard dinámico en Power BI (PBIP)
cd 05_insercion_powerbi
python insertar_visuales_pbip.py
```
cd ../03_matplotlib
python generar_graficas.py

# 4. Generar JSON para dashboard 3D
cd ..
python generar_json_dashboard.py
```

## 📊 Datos del Dataset

| Hoja | Nombre | Registros | Descripción |
|------|--------|-----------|-------------|
| 0 | REPORTE DE EMERGENCIAS | 6,505 | Registro principal de emergencias |
| 1 | SISMO SIN AFECTACIÓN | 131 | Sismos sin daños reportados |
| 2 | Evento | 34 | Catálogo de tipos de evento |
| 3 | Divipola | 1,156 | Tabla DIVIPOLA (códigos municipios) |

## 📈 Estadísticas Clave

| Indicador | Valor |
|-----------|-------|
| Total Emergencias | 6,505 |
| Muertos | 417 |
| Heridos | 1,065 |
| Personas Afectadas | 1,000,112 |
| Viviendas Destruidas | 3,713 |
| Viviendas Averiadas | 90,192 |
| Sismos sin Afectación | 131 |
| Magnitud Sísmica Promedio | 3.6 |
| Incendios Estructurales | 287 |

## 🔧 Limpieza Realizada

1. **Fechas**: Convertidas de serial Excel a `datetime`
2. **Nulos numéricos**: Rellenados con 0 (MUERTOS, HERIDOS, etc.)
3. **Textos**: Estandarizados a mayúsculas, eliminados espacios extra
4. **COMENTARIOS de sismos**: Parseados con regex para extraer:
   - Latitud, Longitud, Magnitud, Profundidad
   - ID del Sismo, Hora Local, Estado, Municipios Cercanos
5. **Análisis textual**: Incendios estructurales con búsqueda de
   términos de vivienda informal
