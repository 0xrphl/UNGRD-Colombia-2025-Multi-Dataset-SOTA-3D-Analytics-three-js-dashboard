# ============================================================================
# generar_graficas.py
# Proyecto: Análisis de Emergencias UNGRD 2025
# Descripción:
#   Genera 5 visualizaciones profesionales con matplotlib usando los datos
#   procesados. Estilo dark theme consistente con el dashboard 3D.
# Salida: ./imgs/*.png
# ============================================================================

import os
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.ticker as ticker
import numpy as np

# ── Rutas ──
BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, '..', '02_limpieza', 'data_procesado')
IMGS = os.path.join(BASE, 'imgs')

# ── Estilo global dark theme ──
plt.rcParams.update({
    'figure.facecolor': '#0a0c10',
    'axes.facecolor': '#12161f',
    'axes.edgecolor': '#2a2f3a',
    'axes.labelcolor': '#f3f4f6',
    'text.color': '#f3f4f6',
    'xtick.color': '#9ca3af',
    'ytick.color': '#9ca3af',
    'grid.color': '#1f2430',
    'grid.alpha': 0.5,
    'font.family': 'sans-serif',
    'font.size': 11,
})

# Paleta temática de emergencias
COLORES = {
    'fuego': '#ff6b35',
    'rojo': '#e50914',
    'amarillo': '#f59e0b',
    'cyan': '#00f2fe',
    'esmeralda': '#10b981',
    'morado': '#8b5cf6',
    'blanco': '#f3f4f6',
    'gris': '#9ca3af',
}


def grafica_top10_departamentos(df):
    """Gráfica 1: Top 10 departamentos con mayor personas afectadas."""
    top = (df.groupby('DEPARTAMENTO')['PERSONAS'].sum()
           .sort_values(ascending=True).tail(10))
    fig, ax = plt.subplots(figsize=(12, 7))
    bars = ax.barh(top.index, top.values, color=COLORES['fuego'], height=0.7)
    for bar, val in zip(bars, top.values):
        ax.text(bar.get_width() + max(top.values)*0.01, bar.get_y() + bar.get_height()/2,
                f'{int(val):,}', va='center', fontsize=10, color=COLORES['blanco'], fontweight='bold')
    ax.set_title('Top 10 Departamentos con Mayor Personas Afectadas',
                 fontsize=16, fontweight='bold', pad=15)
    ax.set_xlabel('Total Personas Afectadas', fontsize=12)
    ax.xaxis.set_major_formatter(ticker.FuncFormatter(lambda x, _: f'{int(x):,}'))
    ax.grid(axis='x', alpha=0.3); ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
    plt.tight_layout()
    fig.savefig(os.path.join(IMGS, 'top10_departamentos_afectados.png'), dpi=150, bbox_inches='tight')
    plt.close(fig)
    print("  [OK] top10_departamentos_afectados.png")


def grafica_eventos_viviendas(df):
    """Gráfica 2: Tipos de eventos con mayor viviendas destruidas."""
    top = (df.groupby('EVENTO')['VIV.DESTRU.'].sum().sort_values(ascending=True).tail(10))
    fig, ax = plt.subplots(figsize=(12, 7))
    colors = plt.cm.YlOrRd(np.linspace(0.3, 0.9, len(top)))
    bars = ax.barh(top.index, top.values, color=colors, height=0.7)
    for bar, val in zip(bars, top.values):
        ax.text(bar.get_width() + max(top.values)*0.01, bar.get_y() + bar.get_height()/2,
                f'{int(val):,}', va='center', fontsize=10, color=COLORES['blanco'], fontweight='bold')
    ax.set_title('Tipos de Eventos con Mayor Viviendas Destruidas',
                 fontsize=16, fontweight='bold', pad=15)
    ax.set_xlabel('Total Viviendas Destruidas', fontsize=12)
    ax.grid(axis='x', alpha=0.3); ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
    plt.tight_layout()
    fig.savefig(os.path.join(IMGS, 'eventos_viviendas_destruidas.png'), dpi=150, bbox_inches='tight')
    plt.close(fig)
    print("  [OK] eventos_viviendas_destruidas.png")


def grafica_serie_temporal(df):
    """Gráfica 3: Serie temporal mensual de emergencias."""
    df_t = df.copy()
    df_t['MES_ANIO'] = df_t['FECHA'].dt.to_period('M')
    serie = df_t.groupby('MES_ANIO').size()
    fig, ax = plt.subplots(figsize=(14, 6))
    x = range(len(serie))
    ax.fill_between(x, serie.values, alpha=0.3, color=COLORES['cyan'])
    ax.plot(x, serie.values, color=COLORES['cyan'], linewidth=2, marker='o', markersize=4)
    labels = [str(p) for p in serie.index]
    ax.set_xticks(list(x)); ax.set_xticklabels(labels, rotation=45, ha='right', fontsize=9)
    ax.set_title('Evolución Temporal de Emergencias (2025)', fontsize=16, fontweight='bold', pad=15)
    ax.set_ylabel('Número de Emergencias', fontsize=12)
    ax.grid(axis='y', alpha=0.3); ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
    plt.tight_layout()
    fig.savefig(os.path.join(IMGS, 'serie_temporal_emergencias.png'), dpi=150, bbox_inches='tight')
    plt.close(fig)
    print("  [OK] serie_temporal_emergencias.png")


def grafica_mapa_calor(df):
    """Gráfica 4: Mapa de calor top departamentos × tipo de evento."""
    top_d = df['DEPARTAMENTO'].value_counts().head(10).index
    top_e = df['EVENTO'].value_counts().head(8).index
    sub = df[df['DEPARTAMENTO'].isin(top_d) & df['EVENTO'].isin(top_e)]
    pivot = sub.pivot_table(index='DEPARTAMENTO', columns='EVENTO',
                            values='PERSONAS', aggfunc='count', fill_value=0)
    fig, ax = plt.subplots(figsize=(14, 8))
    im = ax.imshow(pivot.values, cmap='YlOrRd', aspect='auto')
    ax.set_xticks(range(len(pivot.columns))); ax.set_xticklabels(pivot.columns, rotation=45, ha='right', fontsize=9)
    ax.set_yticks(range(len(pivot.index))); ax.set_yticklabels(pivot.index, fontsize=10)
    for i in range(len(pivot.index)):
        for j in range(len(pivot.columns)):
            v = pivot.values[i, j]
            c = '#000' if v > pivot.values.max()*0.6 else '#fff'
            ax.text(j, i, int(v), ha='center', va='center', fontsize=8, color=c, fontweight='bold')
    fig.colorbar(im, ax=ax, shrink=0.8, label='Cantidad de Emergencias')
    ax.set_title('Distribución: Departamentos × Tipo de Evento', fontsize=16, fontweight='bold', pad=15)
    plt.tight_layout()
    fig.savefig(os.path.join(IMGS, 'mapa_calor_eventos.png'), dpi=150, bbox_inches='tight')
    plt.close(fig)
    print("  [OK] mapa_calor_eventos.png")


def grafica_incendios(df_inc):
    """Gráfica 5: Incendios estructurales por departamento con informales."""
    top = (df_inc.groupby('DEPARTAMENTO')
           .agg(total=('EVENTO', 'count'), informales=('MENCION_INFORMAL', 'sum'))
           .sort_values('total', ascending=True).tail(10))
    fig, ax = plt.subplots(figsize=(12, 7))
    y = range(len(top))
    ax.barh(y, top['total'], color=COLORES['rojo'], label='Total Incendios', height=0.6, alpha=0.8)
    ax.barh(y, top['informales'], color=COLORES['amarillo'], label='Con mención informal', height=0.6)
    ax.set_yticks(y); ax.set_yticklabels(top.index)
    ax.set_title('Incendios Estructurales por Departamento\n(con menciones de vivienda informal)',
                 fontsize=14, fontweight='bold', pad=15)
    ax.set_xlabel('Cantidad', fontsize=12)
    ax.legend(loc='lower right', fontsize=10)
    ax.grid(axis='x', alpha=0.3); ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
    plt.tight_layout()
    fig.savefig(os.path.join(IMGS, 'incendios_viviendas_informales.png'), dpi=150, bbox_inches='tight')
    plt.close(fig)
    print("  [OK] incendios_viviendas_informales.png")


def main():
    """Genera todas las gráficas."""
    print("=" * 60)
    print("  GENERACIÓN DE GRÁFICAS - EMERGENCIAS UNGRD 2025")
    print("=" * 60)
    os.makedirs(IMGS, exist_ok=True)
    df = pd.read_csv(os.path.join(DATA, 'emergencias_procesado.csv'), parse_dates=['FECHA'])
    df_inc = pd.read_csv(os.path.join(DATA, 'incendios_estructurales.csv'), parse_dates=['FECHA'])
    print(f"\n  Emergencias: {len(df):,} | Incendios: {len(df_inc):,}\n")
    grafica_top10_departamentos(df)
    grafica_eventos_viviendas(df)
    grafica_serie_temporal(df)
    grafica_mapa_calor(df)
    grafica_incendios(df_inc)
    print(f"\n  ¡5 gráficas generadas en {IMGS}!")


if __name__ == '__main__':
    main()
