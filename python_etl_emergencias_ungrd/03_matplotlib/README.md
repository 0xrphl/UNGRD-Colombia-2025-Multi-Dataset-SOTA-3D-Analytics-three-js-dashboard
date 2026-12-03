# 📊 Visualizaciones Matplotlib - Emergencias UNGRD 2025

## Gráficas Generadas

### 1. Top 10 Departamentos con Mayor Personas Afectadas
**Archivo:** `imgs/top10_departamentos_afectados.png`

Barras horizontales mostrando los 10 departamentos de Colombia con más personas
afectadas por emergencias en 2025. Permite identificar las regiones más vulnerables.

### 2. Tipos de Eventos con Mayor Viviendas Destruidas
**Archivo:** `imgs/eventos_viviendas_destruidas.png`

Muestra qué tipos de emergencia causan mayor destrucción de viviendas.
Escala de color YlOrRd (amarillo a rojo) para resaltar severidad.

### 3. Evolución Temporal de Emergencias (2025)
**Archivo:** `imgs/serie_temporal_emergencias.png`

Gráfica de área mostrando la frecuencia mensual de emergencias.
Permite identificar patrones estacionales y picos de actividad.

### 4. Distribución: Departamentos × Tipo de Evento
**Archivo:** `imgs/mapa_calor_eventos.png`

Mapa de calor que cruza los 10 departamentos más activos con los 8 tipos
de evento más frecuentes. Permite identificar combinaciones críticas.

### 5. Incendios Estructurales con Viviendas Informales
**Archivo:** `imgs/incendios_viviendas_informales.png`

Análisis de incendios por departamento, destacando los que mencionan
viviendas informales, tugurios o invasiones en los comentarios.

## Ejecución

```bash
cd 03_matplotlib
python generar_graficas.py
```

## Estilo Visual
- Dark theme (#0a0c10 fondo, #12161f ejes)
- Paleta temática: naranja (#ff6b35), rojo (#e50914), cyan (#00f2fe)
- Resolución: 150 DPI
- Compatible con el tema del dashboard 3D
