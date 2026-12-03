# 05 - Inserción Automatizada de Gráficas y Dashboard en Power BI (PBIP)

Este módulo automatiza la construcción y actualización del reporte de Power BI (`bebidas_ventas_python_enabled.pbip`) en formato **PBIR (Power BI Enhanced Report)**.

---

## 🎯 ¿Qué hace este script?

El script `insertar_visuales_pbip.py`:
1. **Registra los recursos gráficos**: Copia los 5 gráficos generados con matplotlib (`03_matplotlib/imgs/`) a la carpeta de recursos estáticos del reporte (`StaticResources/RegisteredResources/`) y actualiza `definition/report.json`.
2. **Construye la Página 2 ("UNGRD - Gráficas Matplotlib")**:
   - Header oficial con el logo de la UNGRD.
   - 5 contenedores de imágenes en cuadrícula de alta resolución con las visualizaciones analíticas estáticas.
3. **Construye la Página 3 ("UNGRD - Dashboard Dinámico")**:
   - Logo UNGRD en cabecera.
   - **3 Segmentadores interactivos**: `DEPARTAMENTO`, `FECHA`, y `EVENTO`.
   - **7 Tarjetas KPI (`cardVisual`)**:
     - `Total_Emergencias`
     - `Total_Muertos`
     - `Total_Heridos`
     - `Total_Personas_Afectadas`
     - `Total_Viviendas_Destruidas`
     - `Total_Incendios_Estructurales`
     - `Incendios_Vivienda_Informal`
   - **5 Gráficos Nativos Dinámicos**:
     - `barChart`: Top 10 Departamentos por Personas Afectadas
     - `columnChart`: Viviendas Destruidas por Tipo de Evento
     - `columnChart`: Incendios Estructurales Totales vs Vivienda Informal
     - `lineChart`: Serie Temporal Mensual de Emergencias y Muertos
     - `map`: Mapa Interactivo de Colombia por Departamento
4. **Actualiza el índice del reporte (`pages.json`)** asegurando el orden:
   - Página 1: Netflix
   - Página 2: UNGRD - Gráficas Matplotlib
   - Página 3: UNGRD - Dashboard Dinámico (Página activa predeterminada)

---

## 🚀 Cómo Ejecutar

Desde la terminal en esta carpeta:

```bash
python insertar_visuales_pbip.py
```

Una vez finalizado, abre el archivo `bebidas_ventas_python_enabled.pbip` en **Power BI Desktop**.
