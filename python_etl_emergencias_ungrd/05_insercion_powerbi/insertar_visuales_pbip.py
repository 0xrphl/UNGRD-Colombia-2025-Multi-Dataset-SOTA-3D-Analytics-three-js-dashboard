import os
import shutil
import json
import hashlib

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MATPLOTLIB_IMGS_DIR = os.path.normpath(os.path.join(BASE_DIR, '..', '03_matplotlib', 'imgs'))
PBIP_REPORT_DIR = os.path.normpath(os.path.join(BASE_DIR, '..', '..', 'bebidas_ventas_python_enabled.Report'))
REGISTERED_RES_DIR = os.path.join(PBIP_REPORT_DIR, 'StaticResources', 'RegisteredResources')
REPORT_JSON_PATH = os.path.join(PBIP_REPORT_DIR, 'definition', 'report.json')
PAGES_DIR = os.path.join(PBIP_REPORT_DIR, 'definition', 'pages')
PAGES_JSON_PATH = os.path.join(PAGES_DIR, 'pages.json')

SCHEMA_VISUAL = "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.13.0/schema.json"
SCHEMA_PAGE = "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json"
SCHEMA_PAGES_META = "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json"

PAGE_NETFLIX_ID = "28611af1b335ea983e4b"
PAGE_MATPLOTLIB_ID = "79c991435af6bc57f2ac"
PAGE_DYNAMIC_ID = "d3a82f91bc474e8992a1"

def make_id(seed_str):
    return hashlib.md5(seed_str.encode('utf-8')).hexdigest()[:20]

def step1_register_images():
    print("--- PASO 1: Registrando imágenes en RegisteredResources ---")
    os.makedirs(REGISTERED_RES_DIR, exist_ok=True)
    with open(REPORT_JSON_PATH, 'r', encoding='utf-8') as f:
        report_meta = json.load(f)
    
    registered_pkg = None
    for pkg in report_meta.get('resourcePackages', []):
        if pkg.get('name') == 'RegisteredResources':
            registered_pkg = pkg
            break
            
    if not registered_pkg:
        registered_pkg = {"name": "RegisteredResources", "type": "RegisteredResources", "items": []}
        report_meta.setdefault('resourcePackages', []).append(registered_pkg)
        
    existing_items = {item['name']: item for item in registered_pkg.get('items', [])}
    imagenes = [
        'top10_departamentos_afectados.png',
        'eventos_viviendas_destruidas.png',
        'serie_temporal_emergencias.png',
        'mapa_calor_eventos.png',
        'incendios_viviendas_informales.png'
    ]
    mapping = {}
    for img in imagenes:
        src = os.path.join(MATPLOTLIB_IMGS_DIR, img)
        if not os.path.exists(src):
            continue
        dst_name = f"ungrd_{img}"
        dst_path = os.path.join(REGISTERED_RES_DIR, dst_name)
        shutil.copy2(src, dst_path)
        mapping[img] = dst_name
        if dst_name not in existing_items:
            registered_pkg['items'].append({"name": dst_name, "path": dst_name, "type": "Image"})
            
    with open(REPORT_JSON_PATH, 'w', encoding='utf-8') as f:
        json.dump(report_meta, f, indent=2)
    return mapping

def create_image_visual(vis_id, x, y, width, height, image_name, resource_name, z_index=1000):
    return {
        "$schema": SCHEMA_VISUAL,
        "name": vis_id,
        "position": {
            "x": float(x), "y": float(y), "z": z_index,
            "height": float(height), "width": float(width), "tabOrder": z_index
        },
        "visual": {
            "visualType": "image",
            "objects": {
                "image": [{
                    "properties": {
                        "sourceFile": {
                            "image": {
                                "name": {"expr": {"Literal": {"Value": f"'{image_name}'"}}},
                                "url": {"expr": {"ResourcePackageItem": {"PackageName": "RegisteredResources", "PackageType": 1, "ItemName": resource_name}}},
                                "scaling": {"expr": {"Literal": {"Value": "'Normal'"}}},
                                "fit": {"expr": {"Literal": {"Value": "'Fit'"}}}
                            }
                        },
                        "transparency": {"expr": {"Literal": {"Value": "0D"}}}
                    }
                }]
            },
            "visualContainerObjects": {
                "background": [{"properties": {"transparency": {"expr": {"Literal": {"Value": "100D"}}}}}]
            },
            "drillFilterOtherVisuals": True
        }
    }

def create_kpi_card(vis_id, x, y, width, height, table_name, measure_name, z_index=1000):
    return {
        "$schema": SCHEMA_VISUAL,
        "name": vis_id,
        "position": {
            "x": float(x), "y": float(y), "z": z_index,
            "height": float(height), "width": float(width), "tabOrder": z_index
        },
        "visual": {
            "visualType": "cardVisual",
            "query": {
                "queryState": {
                    "Data": {
                        "projections": [{
                            "field": {
                                "Measure": {
                                    "Expression": {"SourceRef": {"Entity": table_name}},
                                    "Property": measure_name
                                }
                            },
                            "queryRef": f"{table_name}.{measure_name}",
                            "nativeQueryRef": measure_name
                        }]
                    }
                },
                "sortDefinition": {
                    "sort": [{
                        "field": {
                            "Measure": {
                                "Expression": {"SourceRef": {"Entity": table_name}},
                                "Property": measure_name
                            }
                        },
                        "direction": "Descending"
                    }],
                    "isDefaultSort": True
                }
            },
            "drillFilterOtherVisuals": True
        }
    }

def create_slicer(vis_id, x, y, width, height, table_name, col_name, z_index=1000, is_dropdown=False):
    slicer_dict = {
        "$schema": SCHEMA_VISUAL,
        "name": vis_id,
        "position": {
            "x": float(x), "y": float(y), "z": z_index,
            "height": float(height), "width": float(width), "tabOrder": z_index
        },
        "visual": {
            "visualType": "slicer",
            "query": {
                "queryState": {
                    "Values": {
                        "projections": [{
                            "field": {
                                "Column": {
                                    "Expression": {"SourceRef": {"Entity": table_name}},
                                    "Property": col_name
                                }
                            },
                            "queryRef": f"{table_name}.{col_name}",
                            "nativeQueryRef": col_name,
                            "active": True
                        }]
                    }
                }
            },
            "drillFilterOtherVisuals": True
        }
    }
    if is_dropdown:
        slicer_dict["visual"]["objects"] = {
            "data": [{
                "properties": {
                    "mode": {
                        "expr": {
                            "Literal": {
                                "Value": "'Dropdown'"
                            }
                        }
                    }
                }
            }]
        }
    return slicer_dict


def create_bar_chart(vis_id, x, y, width, height, table_name, cat_col, measure_name, z_index=1000):
    return {
        "$schema": SCHEMA_VISUAL,
        "name": vis_id,
        "position": {
            "x": float(x), "y": float(y), "z": z_index,
            "height": float(height), "width": float(width), "tabOrder": z_index
        },
        "visual": {
            "visualType": "barChart",
            "query": {
                "queryState": {
                    "Category": {
                        "projections": [{
                            "field": {
                                "Column": {
                                    "Expression": {"SourceRef": {"Entity": table_name}},
                                    "Property": cat_col
                                }
                            },
                            "queryRef": f"{table_name}.{cat_col}",
                            "nativeQueryRef": cat_col,
                            "active": True
                        }]
                    },
                    "Y": {
                        "projections": [{
                            "field": {
                                "Measure": {
                                    "Expression": {"SourceRef": {"Entity": table_name}},
                                    "Property": measure_name
                                }
                            },
                            "queryRef": f"{table_name}.{measure_name}",
                            "nativeQueryRef": measure_name
                        }]
                    }
                },
                "sortDefinition": {
                    "sort": [{
                        "field": {
                            "Measure": {
                                "Expression": {"SourceRef": {"Entity": table_name}},
                                "Property": measure_name
                            }
                        },
                        "direction": "Descending"
                    }],
                    "isDefaultSort": True
                }
            },
            "drillFilterOtherVisuals": True
        }
    }

def create_column_chart(vis_id, x, y, width, height, table_name, cat_col, measure_names, z_index=1000):
    y_projections = [{
        "field": {
            "Measure": {
                "Expression": {"SourceRef": {"Entity": table_name}},
                "Property": m
            }
        },
        "queryRef": f"{table_name}.{m}",
        "nativeQueryRef": m
    } for m in measure_names]
    return {
        "$schema": SCHEMA_VISUAL,
        "name": vis_id,
        "position": {
            "x": float(x), "y": float(y), "z": z_index,
            "height": float(height), "width": float(width), "tabOrder": z_index
        },
        "visual": {
            "visualType": "columnChart",
            "query": {
                "queryState": {
                    "Category": {
                        "projections": [{
                            "field": {
                                "Column": {
                                    "Expression": {"SourceRef": {"Entity": table_name}},
                                    "Property": cat_col
                                }
                            },
                            "queryRef": f"{table_name}.{cat_col}",
                            "nativeQueryRef": cat_col,
                            "active": True
                        }]
                    },
                    "Y": {"projections": y_projections}
                },
                "sortDefinition": {
                    "sort": [{
                        "field": {
                            "Measure": {
                                "Expression": {"SourceRef": {"Entity": table_name}},
                                "Property": measure_names[0]
                            }
                        },
                        "direction": "Descending"
                    }],
                    "isDefaultSort": True
                }
            },
            "drillFilterOtherVisuals": True
        }
    }


def create_line_chart(vis_id, x, y, width, height, table_name, cat_col, measure_names, z_index=1000, sort_asc=False):
    y_projections = [{
        "field": {
            "Measure": {
                "Expression": {"SourceRef": {"Entity": table_name}},
                "Property": m
            }
        },
        "queryRef": f"{table_name}.{m}",
        "nativeQueryRef": m
    } for m in measure_names]
    res = {
        "$schema": SCHEMA_VISUAL,
        "name": vis_id,
        "position": {
            "x": float(x), "y": float(y), "z": z_index,
            "height": float(height), "width": float(width), "tabOrder": z_index
        },
        "visual": {
            "visualType": "lineChart",
            "query": {
                "queryState": {
                    "Category": {
                        "projections": [{
                            "field": {
                                "Column": {
                                    "Expression": {"SourceRef": {"Entity": table_name}},
                                    "Property": cat_col
                                }
                            },
                            "queryRef": f"{table_name}.{cat_col}",
                            "nativeQueryRef": cat_col,
                            "active": True
                        }]
                    },
                    "Y": {"projections": y_projections}
                }
            },
            "drillFilterOtherVisuals": True
        }
    }
    if sort_asc:
        res["visual"]["query"]["sortDefinition"] = {
            "sort": [{
                "field": {
                    "Column": {
                        "Expression": {"SourceRef": {"Entity": table_name}},
                        "Property": cat_col
                    }
                },
                "direction": "Ascending"
            }],
            "isDefaultSort": True
        }
    return res

def create_map(vis_id, x, y, width, height, table_name, loc_col, z_index=1000):
    return {
        "$schema": SCHEMA_VISUAL,
        "name": vis_id,
        "position": {
            "x": float(x), "y": float(y), "z": z_index,
            "height": float(height), "width": float(width), "tabOrder": z_index
        },
        "visual": {
            "visualType": "map",
            "query": {
                "queryState": {
                    "Category": {
                        "projections": [{
                            "field": {
                                "Column": {
                                    "Expression": {"SourceRef": {"Entity": table_name}},
                                    "Property": loc_col
                                }
                            },
                            "queryRef": f"{table_name}.{loc_col}",
                            "nativeQueryRef": loc_col,
                            "active": True
                        }]
                    }
                }
            },
            "drillFilterOtherVisuals": True
        }
    }

def step2_build_page2_matplotlib(img_mapping):
    print("--- PASO 2: Construyendo Pagina 2 (UNGRD - Graficas Matplotlib) ---")
    page_folder = os.path.join(PAGES_DIR, PAGE_MATPLOTLIB_ID)
    visuals_folder = os.path.join(page_folder, 'visuals')
    if os.path.exists(visuals_folder):
        shutil.rmtree(visuals_folder)
    os.makedirs(visuals_folder, exist_ok=True)
    
    page_json = {
        "$schema": SCHEMA_PAGE,
        "name": PAGE_MATPLOTLIB_ID,
        "displayName": "UNGRD - Graficas Matplotlib",
        "displayOption": "FitToPage",
        "height": 1080, "width": 1920
    }
    with open(os.path.join(page_folder, 'page.json'), 'w', encoding='utf-8') as f:
        json.dump(page_json, f, indent=2)
        
    visuals = []
    logo_id = make_id(f"{PAGE_MATPLOTLIB_ID}_logo")
    visuals.append(create_image_visual(
        logo_id, x=20, y=10, width=170, height=80,
        image_name="Logo-UNGRD.png",
        resource_name="Logo-UNGRD11045732038425116.png",
        z_index=100
    ))
    
    coords = [
        ('top10_departamentos_afectados.png', 20, 100, 925, 460),
        ('eventos_viviendas_destruidas.png', 975, 100, 925, 460),
        ('serie_temporal_emergencias.png', 20, 580, 600, 480),
        ('mapa_calor_eventos.png', 640, 580, 640, 480),
        ('incendios_viviendas_informales.png', 1300, 580, 600, 480),
    ]
    for i, (img_file, x, y, w, h) in enumerate(coords):
        vis_id = make_id(f"{PAGE_MATPLOTLIB_ID}_{img_file}")
        res_name = img_mapping.get(img_file, f"ungrd_{img_file}")
        visuals.append(create_image_visual(
            vis_id, x, y, w, h,
            image_name=img_file, resource_name=res_name,
            z_index=1000 + (i * 100)
        ))
        
    for vis in visuals:
        v_dir = os.path.join(visuals_folder, vis['name'])
        os.makedirs(v_dir, exist_ok=True)
        with open(os.path.join(v_dir, 'visual.json'), 'w', encoding='utf-8') as f:
            json.dump(vis, f, indent=2)
    print(f"  [OK] Pagina 2 creada con {len(visuals)} visuales.")


def step3_build_page3_dynamic():
    print("--- PASO 3: Construyendo Pagina 3 (UNGRD - Dashboard Dinamico) ---")
    page_folder = os.path.join(PAGES_DIR, PAGE_DYNAMIC_ID)
    visuals_folder = os.path.join(page_folder, 'visuals')
    if os.path.exists(visuals_folder):
        shutil.rmtree(visuals_folder)
    os.makedirs(visuals_folder, exist_ok=True)
    
    page_json = {
        "$schema": SCHEMA_PAGE,
        "name": PAGE_DYNAMIC_ID,
        "displayName": "UNGRD - Dashboard Dinamico",
        "displayOption": "FitToPage",
        "height": 1080, "width": 1920
    }
    with open(os.path.join(page_folder, 'page.json'), 'w', encoding='utf-8') as f:
        json.dump(page_json, f, indent=2)
        
    visuals = []
    logo_id = make_id(f"{PAGE_DYNAMIC_ID}_logo")
    visuals.append(create_image_visual(
        logo_id, x=20, y=10, width=170, height=80,
        image_name="Logo-UNGRD.png",
        resource_name="Logo-UNGRD11045732038425116.png",
        z_index=100
    ))
    
    # Segmentadores
    visuals.append(create_slicer(
        make_id(f"{PAGE_DYNAMIC_ID}_slicer_depto"),
        x=205, y=10, width=245, height=80,
        table_name="emergencias_procesado", col_name="DEPARTAMENTO", z_index=200, is_dropdown=True
    ))
    visuals.append(create_slicer(
        make_id(f"{PAGE_DYNAMIC_ID}_slicer_evento"),
        x=460, y=10, width=245, height=80,
        table_name="emergencias_procesado", col_name="EVENTO", z_index=210, is_dropdown=True
    ))
    visuals.append(create_slicer(
        make_id(f"{PAGE_DYNAMIC_ID}_slicer_fecha"),
        x=715, y=10, width=290, height=80,
        table_name="emergencias_procesado", col_name="FECHA", z_index=220
    ))
    
    # 7 Tarjetas KPI
    kpis = [
        ("Total_Emergencias", 1020),
        ("Total_Muertos", 1150),
        ("Total_Heridos", 1280),
        ("Total_Personas_Afectadas", 1410),
        ("Total_Viviendas_Destruidas", 1540),
        ("Total_Incendios_Estructurales", 1670),
        ("Incendios_Vivienda_Informal", 1800),
    ]
    for measure, x_pos in kpis:
        vis_id = make_id(f"{PAGE_DYNAMIC_ID}_kpi_{measure}")
        visuals.append(create_kpi_card(
            vis_id, x=x_pos, y=10, width=115, height=80,
            table_name="emergencias_procesado", measure_name=measure, z_index=300
        ))
        
    # Fila 1 de Graficos
    visuals.append(create_bar_chart(
        make_id(f"{PAGE_DYNAMIC_ID}_barchart_top_deptos"),
        x=20, y=105, width=610, height=465,
        table_name="emergencias_procesado", cat_col="DEPARTAMENTO", measure_name="Total_Personas_Afectadas",
        z_index=500
    ))
    visuals.append(create_column_chart(
        make_id(f"{PAGE_DYNAMIC_ID}_colchart_viviendas_evento"),
        x=650, y=105, width=610, height=465,
        table_name="emergencias_procesado", cat_col="EVENTO", measure_names=["Total_Viviendas_Destruidas"],
        z_index=510
    ))
    visuals.append(create_map(
        make_id(f"{PAGE_DYNAMIC_ID}_map_colombia"),
        x=1280, y=105, width=620, height=465,
        table_name="emergencias_procesado", loc_col="DEPARTAMENTO", z_index=520
    ))
    
    # Fila 2 de Graficos
    visuals.append(create_line_chart(
        make_id(f"{PAGE_DYNAMIC_ID}_linechart_serie_temporal"),
        x=20, y=590, width=940, height=470,
        table_name="emergencias_procesado", cat_col="MES_NOMBRE", measure_names=["Total_Emergencias", "Total_Muertos"],
        z_index=600, sort_asc=True
    ))
    visuals.append(create_column_chart(
        make_id(f"{PAGE_DYNAMIC_ID}_colchart_incendios_informales"),
        x=980, y=590, width=920, height=470,
        table_name="emergencias_procesado", cat_col="DEPARTAMENTO",
        measure_names=["Total_Incendios_Estructurales", "Incendios_Vivienda_Informal"],
        z_index=610
    ))
    
    for vis in visuals:
        v_dir = os.path.join(visuals_folder, vis['name'])
        os.makedirs(v_dir, exist_ok=True)
        with open(os.path.join(v_dir, 'visual.json'), 'w', encoding='utf-8') as f:
            json.dump(vis, f, indent=2)
    print(f"  [OK] Pagina 3 creada con {len(visuals)} visuales interactivos.")


def step4_update_pages_metadata():
    print("--- PASO 4: Actualizando pages.json ---")
    pages_meta = {
        "$schema": SCHEMA_PAGES_META,
        "pageOrder": [
            PAGE_NETFLIX_ID,
            PAGE_MATPLOTLIB_ID,
            PAGE_DYNAMIC_ID
        ],
        "activePageName": PAGE_DYNAMIC_ID
    }
    with open(PAGES_JSON_PATH, 'w', encoding='utf-8') as f:
        json.dump(pages_meta, f, indent=2)
    print("  [OK] pages.json actualizado correctamente:")
    print(f"       1. Netflix ({PAGE_NETFLIX_ID})")
    print(f"       2. UNGRD - Graficas Matplotlib ({PAGE_MATPLOTLIB_ID})")
    print(f"       3. UNGRD - Dashboard Dinamico ({PAGE_DYNAMIC_ID}) [ACTIVA]")

def step5_update_netflix_page():
    print("--- PASO 5: Agregando Filtros y Graficos a Pagina Netflix ---")
    visuals_folder = os.path.join(PAGES_DIR, PAGE_NETFLIX_ID, 'visuals')
    
    new_visuals = []
    # 3 Slicers en la barra superior (y=15, h=80)
    new_visuals.append(create_slicer(
        make_id(f"{PAGE_NETFLIX_ID}_slicer_type"),
        x=1150, y=15, width=235, height=80,
        table_name="processed_netflix", col_name="type", z_index=200, is_dropdown=True
    ))
    new_visuals.append(create_slicer(
        make_id(f"{PAGE_NETFLIX_ID}_slicer_rating"),
        x=1405, y=15, width=235, height=80,
        table_name="processed_netflix", col_name="rating", z_index=210, is_dropdown=True
    ))
    new_visuals.append(create_slicer(
        make_id(f"{PAGE_NETFLIX_ID}_slicer_year"),
        x=1660, y=15, width=240, height=80,
        table_name="processed_netflix", col_name="release_year", z_index=220
    ))
    
    # Grafico 1: Barra de Categorias/Generos (listed_in)
    new_visuals.append(create_bar_chart(
        make_id(f"{PAGE_NETFLIX_ID}_barchart_genres"),
        x=22, y=270, width=410, height=795,
        table_name="processed_netflix", cat_col="listed_in", measure_name="Total_Netflix_Titles",
        z_index=500
    ))
    
    # Grafico 2: Columna de Distribucion por Clasificacion (rating)
    new_visuals.append(create_column_chart(
        make_id(f"{PAGE_NETFLIX_ID}_colchart_rating"),
        x=452, y=120, width=538, height=515,
        table_name="processed_netflix", cat_col="rating", measure_names=["Total_Netflix_Titles"],
        z_index=510
    ))
    
    # Grafico 3: Barra de Top Paises Productores (country)
    new_visuals.append(create_bar_chart(
        make_id(f"{PAGE_NETFLIX_ID}_barchart_country"),
        x=1015, y=120, width=895, height=375,
        table_name="processed_netflix", cat_col="country", measure_name="Total_Netflix_Titles",
        z_index=520
    ))
    
    for vis in new_visuals:
        v_dir = os.path.join(visuals_folder, vis['name'])
        os.makedirs(v_dir, exist_ok=True)
        with open(os.path.join(v_dir, 'visual.json'), 'w', encoding='utf-8') as f:
            json.dump(vis, f, indent=2)
            
    print(f"  [OK] Pagina Netflix actualizada con {len(new_visuals)} nuevos visuales (3 filtros + 3 graficos).")

if __name__ == '__main__':
    print("=" * 75)
    print(" INICIANDO INSERCION AUTOMATIZADA DE VISUALES EN POWER BI PROJECT (PBIP)")
    print("=" * 75)
    img_map = step1_register_images()
    step2_build_page2_matplotlib(img_map)
    step3_build_page3_dynamic()
    step4_update_pages_metadata()
    step5_update_netflix_page()
    print("=" * 75)
    print(" PROCESO COMPLETADO EXITOSAMENTE")
    print(" Abre 'bebidas_ventas_python_enabled.pbip' en Power BI Desktop.")
    print("=" * 75)

