# MODELO FISICO DE DATOS - SISTEMA WEB DE ALMACEN (SWA)

| Campo | Valor |
|---|---|
| Documento | Modelo Fisico de Datos |
| Version | 1.0 |
| Fecha | 04/12/2026 |
| Motor | MySQL 8 |
| Base de datos | almacen_db |
| Esquema origen | SQL/almacen_db_v5_completo.sql |
| Tablas | 55 |
| Revisado por | Pendiente |

## CONTROL DE CAMBIOS

| Version | Fecha | Descripcion | Autor |
|---|---|---|---|
| 1.0 | 04/12/2026 | Version inicial del modelo fisico | Equipo SWA |

================================================================================
1. CONVENCIONES
================================================================================

1.1 Nomenclatura
--------------------------------------------------------------------------------
  - Tablas y columnas en snake_case, en espanol.
  - Llave primaria: id_<entidad> (ej. id_material).
  - Llave foranea: id_<entidad_referenciada>.
  - Tablas de detalle: <entidad>_detalle.
  - Tablas de historial: <entidad>_historial.
  - Tablas de importacion: importaciones_<origen>, staging_<origen>.
  - Columnas de auditoria: fecha_registro, fecha_actualizacion, id_usuario.
  - Columnas de estado: estado, activo.

1.2 Tipos de dato
--------------------------------------------------------------------------------
  int / bigint        Identificadores y contadores.
  decimal(18,4)       Cantidades de material (4 decimales).
  decimal(18,2)       Inventario general (2 decimales).
  decimal(14,2)       Requerimientos MRP.
  varchar(n)          Texto acotado.
  text                Texto extenso (observaciones, detalle).
  date                Fechas sin hora.
  datetime            Fecha y hora.
  tinyint(1)          Booleano (activo, vigente).
  enum                Conjunto cerrado de valores.

1.3 Convenciones de nulo
--------------------------------------------------------------------------------
  - Los identificadores y las fechas de alta son NOT NULL.
  - Las columnas descriptivas admiten NULL salvo indicacion.
  - Las columnas de estado tienen valor por defecto.

================================================================================
2. RESUMEN POR DOMINIO
================================================================================

| Dominio | Tablas | Cantidad |
|---|---|---|
| Catalogos | roles, usuarios, proyectos, familias, estaciones, zonas, racks, ubicaciones, lineas_produccion | 9 |
| Materiales | materiales, arneses, material_estacion, material_conversion, material_asignado_proyecto, saldo_material_estacion | 6 |
| BOM e importaciones | bom, bom_detalle, importaciones_bom, importacion_bom_detalle, staging_bom | 5 |
| 5MF | importaciones_5mf, staging_5mf, equivalencia_familia_5mf, plan_semanal_arnes, plan_semanal_arnes_detalle | 5 |
| MRP | importaciones_mrp, requerimientos_mrp | 2 |
| Kits PICS | importacion_pics, material_kit, material_kit_movimiento | 3 |
| Plan diario | plan_diario_arnes, plan_diario_consumos, plan_diario_incidencias, plan_diario_pics, plan_diario_posposiciones, plan_diario_posicion_historial, plan_diario_aplicaciones_linea, plan_diario_completado, plan_semanal_surtido | 9 |
| Surtido MRP | surtidomrpsesion, surtidomrpsecuencia, surtidomrpescaneo, surtidomrpalerta | 4 |
| Inventario | inventario, inventario_linea, inventario_linea_movimientos, movimiento_inventario | 4 |
| Solicitudes | solicitudes, solicitud_detalle, solicitud_surtido_registro, estado_solicitud | 4 |
| Diseno | cambios_diseno, cambios_diseno_detalle, cambios_diseno_material, transiciones_diseno | 4 |
| Trazabilidad | bitacora | 1 |
| Relaciones | zona_proyecto | 1 |
| **Total** | | **55** |

================================================================================
3. DIAGRAMA ENTIDAD-RELACION
================================================================================

3.1 Nucleo de catalogos
--------------------------------------------------------------------------------

    proyectos ||--o{ familias ||--o{ estaciones
        |              |
        |              +--o{ arneses ||--o{ bom ||--o{ bom_detalle }o--|| materiales
        |              |
        |              +--o{ zonas ||--o{ racks ||--o{ ubicaciones

3.2 Flujo MRP a plan diario
--------------------------------------------------------------------------------

    importaciones_mrp ||--o{ requerimientos_mrp
                                  |
    importaciones_5mf ||--o{ staging_5mf
                                  |
    plan_semanal_arnes ||--o{ plan_semanal_arnes_detalle
                                  |
    plan_semanal_arnes ||--o{ plan_diario_arnes ||--o{ plan_diario_consumos
                                                              |
    material_kit ||--o{ material_kit_movimiento <-----------------+
                                                              |
    inventario_linea ||--o{ inventario_linea_movimientos <------+

3.3 Solicitudes
--------------------------------------------------------------------------------

    solicitudes ||--o{ solicitud_detalle }o--|| materiales
        |
        +--o{ solicitud_surtido_registro
        |
        +--o{ movimiento_inventario

3.4 Diseno
--------------------------------------------------------------------------------

    cambios_diseno ||--o{ cambios_diseno_detalle
        |
        +--o{ cambios_diseno_material
        |
        +--o{ transiciones_diseno

================================================================================
4. DICCIONARIO DE DATOS
================================================================================

4.1 roles
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_rol | int | NO | PK |
| nombre | varchar(50) | NO | |
| descripcion | varchar(255) | SI | |

4.2 usuarios
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_usuario | int | NO | PK |
| nombre | varchar(150) | NO | |
| usuario | varchar(50) | NO | |
| password_hash | varchar(500) | NO | |
| id_rol | int | NO | FK -> roles |
| activo | tinyint(1) | NO | |
| fecha_registro | datetime | NO | |

4.3 proyectos
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_proyecto | int | NO | PK |
| nombre | varchar(50) | NO | |
| descripcion | varchar(255) | SI | |
| activo | tinyint(1) | NO | |

4.4 familias
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_familia | int | NO | PK |
| id_proyecto | int | NO | FK -> proyectos |
| nombre | varchar(100) | NO | |
| descripcion | varchar(255) | SI | |
| activo | tinyint(1) | NO | |

4.5 estaciones
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_estacion | int | NO | PK |
| id_familia | int | NO | FK -> familias |
| nombre | varchar(100) | NO | |
| activo | tinyint(1) | NO | |

4.6 zonas
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_zona | int | NO | PK |
| codigo | varchar(10) | NO | |
| nombre | varchar(50) | NO | |
| descripcion | varchar(255) | SI | |
| activo | tinyint(1) | NO | |

4.7 zona_proyecto
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_zona_proyecto | int | NO | PK |
| id_zona | int | NO | FK -> zonas |
| id_proyecto | int | NO | FK -> proyectos |
| activo | tinyint(1) | NO | |

4.8 racks
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_rack | int | NO | PK |
| id_zona | int | NO | FK -> zonas |
| id_familia | int | NO | FK -> familias |
| nombre | varchar(30) | NO | |
| altura_total | int | NO | |
| activo | tinyint(1) | NO | |

4.9 ubicaciones
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_ubicacion | int | NO | PK |
| id_rack | int | NO | FK -> racks |
| nivel | char(1) | NO | |
| posicion | varchar(10) | NO | |
| capacidad_maxima | decimal(18,2) | SI | |
| activo | tinyint(1) | NO | |

4.10 lineas_produccion
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_linea | int | NO | PK |
| nombre | varchar(50) | NO | |
| activo | tinyint(1) | NO | |

4.11 materiales
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_material | int | NO | PK |
| numero_parte_material | varchar(100) | NO | |
| descripcion | varchar(255) | SI | |
| unidad_medida | varchar(20) | SI | |
| codigo_barras | varchar(100) | SI | |
| serial_kits | varchar(100) | SI | |
| generic_code | char(1) | SI | |
| tipo_empaque | varchar(30) | SI | |
| std_pack | decimal(18,4) | SI | |
| activo | tinyint(1) | NO | |

4.12 arneses
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_arnes | int | NO | PK |
| id_familia | int | NO | FK -> familias |
| numero_parte_arnes | varchar(100) | NO | |
| descripcion | varchar(255) | SI | |
| nivel_diseno | varchar(50) | SI | |
| fecha_vigencia | date | SI | |
| activo | tinyint(1) | NO | |
| estado | enum | NO | ACTIVO/OBSOLETO/INACTIVO |
| mostrar_plan_diario | tinyint(1) | NO | |
| mostrar_mrp | tinyint(1) | NO | |

4.13 material_estacion
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_material_estacion | int | NO | PK |
| id_material | int | NO | FK -> materiales |
| id_estacion | int | NO | FK -> estaciones |
| activo | tinyint(1) | NO | |
| fecha_registro | datetime | NO | |
| fecha_actualizacion | datetime | NO | |

4.14 material_conversion
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_material_conversion | bigint | NO | PK |
| id_material | int | NO | FK -> materiales |
| tipo_control | varchar(20) | SI | |
| unidad_plan | varchar(20) | SI | |
| unidad_surtido | varchar(20) | SI | |
| metros_por_rollo | decimal(18,4) | SI | |
| rollos_por_caja_referencia | decimal(18,4) | SI | |
| permite_entrega_completa | tinyint(1) | SI | |
| permite_entrega_parcial | tinyint(1) | SI | |
| activo | tinyint(1) | NO | |
| observaciones | varchar(500) | SI | |
| fecha_creacion | datetime | NO | |
| fecha_actualizacion | datetime | NO | |

4.15 material_asignado_proyecto
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_material_asignado | bigint | NO | PK |
| id_material | int | NO | FK -> materiales |
| id_proyecto | int | NO | FK -> proyectos |
| id_ubicacion | int | SI | FK -> ubicaciones |
| localizacion_bom | varchar(50) | SI | |
| origen_localizacion | varchar(20) | SI | |
| estado_localizacion | varchar(20) | SI | |
| prioridad | int | SI | |
| activo | tinyint(1) | NO | |

4.16 saldo_material_estacion
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_saldo | bigint | NO | PK |
| id_material | int | NO | FK -> materiales |
| id_estacion | int | NO | FK -> estaciones |
| cantidad_disponible | decimal(18,4) | NO | |
| ultima_actualizacion | datetime | NO | |

4.17 bom
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_bom | int | NO | PK |
| id_importacion | bigint | SI | FK -> importaciones_bom |
| id_arnes | int | NO | FK -> arneses |
| version | varchar(50) | SI | |
| fecha_inicio | date | SI | |
| fecha_final | date | SI | |
| archivo_origen | varchar(255) | SI | |
| fecha_importacion | datetime | SI | |
| usuario_importacion | int | SI | FK -> usuarios |
| vigente | tinyint(1) | NO | |

4.18 bom_detalle
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_detalle | bigint | NO | PK |
| id_bom | int | NO | FK -> bom |
| id_material | int | NO | FK -> materiales |
| id_estacion | int | SI | FK -> estaciones |
| numero_fila | int | SI | |
| cantidad_requerida | decimal(18,4) | SI | |
| plan_diario | decimal(18,4) | SI | |
| localizacion_bom | varchar(50) | SI | |
| std_pack_bom | decimal(18,4) | SI | |
| tiene_advertencia | tinyint(1) | SI | |
| detalle_advertencia | varchar(255) | SI | |

4.19 importaciones_bom
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_importacion | bigint | NO | PK |
| nombre_archivo | varchar(255) | SI | |
| fecha_importacion | datetime | SI | |
| id_usuario | int | SI | FK -> usuarios |
| total_filas | int | SI | |
| filas_correctas | int | SI | |
| filas_advertencia | int | SI | |
| filas_con_error | int | SI | |
| estado | varchar(30) | SI | |
| mensaje | text | SI | |

4.20 importacion_bom_detalle
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_detalle | bigint | NO | PK |
| id_importacion | bigint | NO | FK -> importaciones_bom |
| numero_fila | int | SI | |
| tipo | varchar(20) | SI | |
| product_number | varchar(100) | SI | |
| material_number | varchar(100) | SI | |
| mensaje | varchar(500) | SI | |
| fecha_registro | datetime | SI | |

4.21 staging_bom
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_staging | bigint | NO | PK |
| id_importacion | bigint | SI | FK -> importaciones_bom |
| numero_fila | int | SI | |
| linea | varchar(50) | SI | |
| material_number | varchar(100) | SI | |
| material_name | varchar(255) | SI | |
| generic_code | char(1) | SI | |
| bom_qty | varchar(50) | SI | |
| localizacion | varchar(50) | SI | |
| std_pack | varchar(50) | SI | |
| arnes | varchar(100) | SI | |
| nivel_diseno_1 | varchar(20) | SI | |
| nivel_diseno_2 | varchar(20) | SI | |
| nivel_diseno_3 | varchar(20) | SI | |
| nivel_diseno_completo | varchar(70) | SI | |
| familia | varchar(255) | SI | |
| es_valido | tinyint(1) | SI | |
| tiene_advertencia | tinyint(1) | SI | |
| detalle_validacion | text | SI | |

4.22 importaciones_5mf
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_importacion_5mf | bigint | NO | PK |
| nombre_archivo | varchar(255) | SI | |
| fecha_importacion | datetime | SI | |
| id_usuario | int | SI | FK -> usuarios |
| total_filas | int | SI | |
| filas_correctas | int | SI | |
| filas_advertencia | int | SI | |
| filas_con_error | int | SI | |
| estado | varchar(30) | SI | |
| mensaje | text | SI | |

4.23 staging_5mf
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_staging_5mf | bigint | NO | PK |
| id_importacion_5mf | bigint | SI | FK -> importaciones_5mf |
| numero_fila | int | SI | |
| familia_archivo | varchar(255) | SI | |
| numero_arnes | varchar(100) | SI | |
| nivel_diseno | varchar(50) | SI | |
| cliente_5mf | varchar(50) | SI | |
| fecha_inicio | date | SI | |
| fecha_final | date | SI | |
| numero_requisicion | varchar(100) | SI | |
| sets_planeados | decimal(18,4) | SI | |
| id_familia_coincidente | int | SI | |
| id_arnes_coincidente | int | SI | |
| es_valido | tinyint | SI | |
| tiene_advertencia | tinyint | SI | |
| detalle_validacion | text | SI | |
| semana_iso | int | SI | |

4.24 equivalencia_familia_5mf
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_equivalencia | int | NO | PK |
| id_familia | int | NO | FK -> familias |
| nombre_familia_5mf | varchar(255) | SI | |
| activo | tinyint(1) | NO | |

4.25 plan_semanal_arnes
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_plan_semanal | bigint | NO | PK |
| id_importacion_5mf | bigint | SI | FK -> importaciones_5mf |
| id_arnes | int | NO | FK -> arneses |
| cliente_5mf | varchar(50) | SI | |
| fecha_inicio | date | NO | |
| fecha_final | date | NO | |
| fecha_corrida | date | SI | |
| numero_requisicion | varchar(100) | SI | |
| sets_planeados | decimal(18,4) | SI | |
| fecha_registro | datetime | SI | |
| activo | tinyint | SI | |
| semana_iso | int | SI | |

4.26 plan_semanal_arnes_detalle
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_plan_detalle | bigint | NO | PK |
| id_plan_semanal | bigint | SI | FK -> plan_semanal_arnes |
| fecha | date | SI | |
| sets_planeados | decimal(18,4) | SI | |

4.27 importaciones_mrp
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_importacion | bigint | NO | PK |
| nombre_archivo | varchar(255) | SI | |
| fecha_inicio | date | SI | |
| fecha_fin | date | SI | |
| total_registros | int | SI | |
| registros_importados | int | SI | |
| registros_rechazados | int | SI | |
| estado | varchar(20) | SI | |
| vigente | tinyint(1) | SI | |
| id_usuario | int | SI | FK -> usuarios |
| fecha_importacion | datetime | SI | |

4.28 requerimientos_mrp
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_requerimiento | bigint | NO | PK |
| id_importacion | bigint | SI | FK -> importaciones_mrp |
| numero_requisicion | varchar(50) | SI | |
| numero_material | varchar(50) | SI | |
| id_material | int | SI | FK -> materiales |
| nombre_material | varchar(255) | SI | |
| tipo_material | char(1) | SI | |
| familia | varchar(150) | SI | |
| id_familia | int | SI | FK -> familias |
| proyecto | varchar(50) | SI | |
| id_proyecto | int | SI | FK -> proyectos |
| fecha_eta | date | SI | |
| cantidad_requerida | decimal(14,2) | SI | |
| pack_size | decimal(14,2) | SI | |
| bolsas_necesarias | int | SI | |
| tipo_coincidencia | varchar(30) | SI | |
| requiere_revision | tinyint(1) | SI | |

4.29 importacion_pics
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_importacion_pics | bigint | NO | PK |
| nombre_archivo | varchar(255) | SI | |
| periodo_inicio | date | SI | |
| periodo_fin | date | SI | |
| fecha_importacion | datetime | SI | |
| id_usuario | int | SI | FK -> usuarios |
| total_filas | int | SI | |
| total_correctas | int | SI | |
| total_errores | int | SI | |
| total_recibidos | int | SI | |
| total_por_recibir | int | SI | |
| activo | tinyint(1) | NO | |

4.30 material_kit
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_material_kit | bigint | NO | PK |
| id_importacion_pics | bigint | SI | FK -> importacion_pics |
| numero_fila_origen | int | SI | |
| id_material | int | NO | FK -> materiales |
| numero_material_origen | varchar(100) | SI | |
| serial_caja | varchar(100) | SI | |
| numero_asn | varchar(50) | SI | |
| numero_req | varchar(100) | SI | |
| fecha_orden | date | SI | |
| numero_camion | varchar(50) | SI | |
| numero_pallet | varchar(50) | SI | |
| localidad | varchar(50) | SI | |
| rack | varchar(50) | SI | |
| cantidad_inicial | decimal(18,4) | SI | |
| cantidad_disponible | decimal(18,4) | SI | |
| unidad_cantidad | varchar(20) | SI | |
| cantidad_rollos | decimal(18,4) | SI | |
| estado_origen | varchar(50) | SI | |
| ship_from | varchar(50) | SI | |
| estado_kit | varchar(20) | SI | DISPONIBLE/PARCIAL/CONSUMIDO/POR_RECIBIR |
| activo | tinyint(1) | NO | |
| fecha_importacion | datetime | SI | |
| fecha_actualizacion | datetime | SI | |

4.31 material_kit_movimiento
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_movimiento | bigint | NO | PK |
| id_material_kit | bigint | SI | FK -> material_kit |
| id_requerimiento_mrp | bigint | SI | FK -> requerimientos_mrp |
| id_material_estacion | int | SI | FK -> material_estacion |
| id_solicitud | bigint | SI | FK -> solicitudes |
| id_solicitud_detalle | bigint | SI | FK -> solicitud_detalle |
| id_usuario | int | SI | FK -> usuarios |
| tipo_movimiento | varchar(30) | SI | |
| cantidad | decimal(18,4) | SI | |
| existencia_anterior | decimal(18,4) | SI | |
| existencia_nueva | decimal(18,4) | SI | |
| observacion | varchar(500) | SI | |
| fecha_movimiento | datetime | SI | |

4.32 plan_semanal_surtido
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_surtido | bigint | NO | PK |
| id_plan_semanal | bigint | SI | FK -> plan_semanal_arnes |
| fecha_surtido | date | SI | |
| id_usuario | int | SI | FK -> usuarios |
| fecha_registro | datetime | SI | |

4.33 plan_diario_arnes
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_plan_diario_arnes | bigint | NO | PK |
| id_plan_semanal | bigint | SI | FK -> plan_semanal_arnes |
| id_linea | int | SI | FK -> lineas_produccion |
| fecha | date | SI | |
| cantidad | decimal(18,2) | SI | |
| id_usuario | int | SI | FK -> usuarios |
| fecha_creacion | datetime | SI | |

4.34 plan_diario_consumos
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_consumo | bigint | NO | PK |
| fecha_surtido | date | SI | |
| fecha_produccion | date | SI | |
| id_proyecto | int | SI | FK -> proyectos |
| id_familia | int | SI | FK -> familias |
| id_material | int | SI | FK -> materiales |
| id_bom_detalle | bigint | SI | FK -> bom_detalle |
| id_material_kit | bigint | SI | FK -> material_kit |
| id_requerimiento | bigint | SI | FK -> requerimientos_mrp |
| serial_kit | varchar(100) | SI | |
| tipo_control | varchar(20) | SI | |
| unidad_plan | varchar(20) | SI | |
| unidad_surtido | varchar(20) | SI | |
| tipo_entrega | varchar(20) | SI | |
| metros_por_rollo | decimal(18,4) | SI | |
| rollos_disponibles_antes | decimal(18,4) | SI | |
| rollos_entregados | decimal(18,4) | SI | |
| rollos_aplicados | decimal(18,4) | SI | |
| rollos_restantes_kit | decimal(18,4) | SI | |
| rollos_excedente_linea | decimal(18,4) | SI | |
| metros_aplicados_plan | decimal(18,4) | SI | |
| metros_excedente_linea | decimal(18,4) | SI | |
| cantidad_consumida | decimal(18,4) | SI | |
| cantidad_entregada | decimal(18,4) | SI | |
| cantidad_excedente_linea | decimal(18,4) | SI | |
| cantidad_aplicada_linea | decimal(18,4) | SI | |
| numero_req | varchar(100) | SI | |
| fecha_orden | date | SI | |
| id_usuario | int | SI | FK -> usuarios |
| fecha_consumo | datetime | SI | |

4.35 plan_diario_incidencias
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_incidencia | bigint | NO | PK |
| fecha_surtido | date | SI | |
| fecha_produccion | date | SI | |
| id_proyecto | int | SI | FK -> proyectos |
| id_familia | int | SI | FK -> familias |
| id_material | int | SI | FK -> materiales |
| id_bom_detalle | bigint | SI | FK -> bom_detalle |
| tipo_incidencia | varchar(30) | SI | |
| serial_referencia | varchar(100) | SI | |
| captura_manual | tinyint(1) | SI | |
| cantidad_reportada | decimal(18,4) | SI | |
| observaciones | varchar(500) | SI | |
| id_usuario | int | SI | FK -> usuarios |
| fecha_registro | datetime | SI | |

4.36 plan_diario_pics
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_registro | bigint | NO | PK |
| id_material | int | SI | FK -> materiales |
| material_no | varchar(50) | SI | |
| material_name | varchar(255) | SI | |
| no_req | varchar(100) | SI | |
| proyecto | varchar(50) | SI | |
| familia | varchar(50) | SI | |
| due_date | date | SI | |
| serial_kit | varchar(100) | SI | |
| plan_diario_requerido | decimal(18,4) | SI | |
| semana_iso | int | SI | |
| id_importacion_5mf | bigint | SI | FK -> importaciones_5mf |

4.37 plan_diario_posposiciones
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_posposicion | bigint | NO | PK |
| fecha_surtido | date | SI | |
| fecha_produccion | date | SI | |
| id_proyecto | int | SI | FK -> proyectos |
| id_familia | int | SI | FK -> familias |
| id_material | int | SI | FK -> materiales |
| id_bom_detalle | bigint | SI | FK -> bom_detalle |
| causa | varchar(50) | SI | |
| observaciones | varchar(500) | SI | |
| prioridad | varchar(20) | SI | |
| estado | varchar(30) | SI | |
| id_usuario_solicita | int | SI | FK -> usuarios |
| fecha_solicitud | datetime | SI | |
| id_usuario_resuelve | int | SI | FK -> usuarios |
| fecha_resolucion | datetime | SI | |
| comentario_resolucion | varchar(500) | SI | |
| id_usuario_reactiva | int | SI | FK -> usuarios |
| fecha_reactivacion | datetime | SI | |
| comentario_reactivacion | varchar(500) | SI | |

4.38 plan_diario_posposicion_historial
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_historial | bigint | NO | PK |
| id_posposicion | bigint | SI | FK -> plan_diario_posposiciones |
| accion | varchar(30) | SI | |
| estado_anterior | varchar(30) | SI | |
| estado_nuevo | varchar(30) | SI | |
| comentario | varchar(500) | SI | |
| id_usuario | int | SI | FK -> usuarios |
| fecha_registro | datetime | SI | |

4.39 plan_diario_aplicaciones_linea
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_aplicacion | bigint | NO | PK |
| fecha_surtido | date | SI | |
| id_proyecto | int | SI | FK -> proyectos |
| id_familia | int | SI | FK -> familias |
| id_linea | int | SI | FK -> lineas_produccion |
| id_material | int | SI | FK -> materiales |
| id_bom_detalle | bigint | SI | FK -> bom_detalle |
| cantidad_aplicada | decimal(18,4) | SI | |
| id_usuario | int | SI | FK -> usuarios |
| fecha_registro | datetime | SI | |

4.40 plan_diario_completado
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_completado | bigint | NO | PK |
| id_plan_semanal | bigint | SI | FK -> plan_semanal_arnes |
| id_arnes | int | SI | FK -> arneses |
| fecha_surtido | date | SI | |
| fecha_produccion | date | SI | |
| proyecto | varchar(100) | SI | |
| familia | varchar(100) | SI | |
| materiales_totales | int | SI | |
| materiales_completados | int | SI | |
| porcentaje_completado | decimal(5,2) | SI | |
| fecha_completado | datetime | SI | |
| id_usuario | int | SI | FK -> usuarios |

4.41 surtidomrpsesion
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| IdSesion | bigint | NO | PK |
| Fecha | date | SI | |
| Proyecto | varchar(100) | SI | |
| Familia | varchar(100) | SI | |
| Turno | tinyint | SI | |
| IdUsuarioInicio | int | SI | |
| Estado | varchar(30) | SI | |
| FechaInicio | datetime | SI | |
| FechaFin | datetime | SI | |

4.42 surtidomrpsecuencia
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| IdSecuencia | bigint | NO | PK |
| IdSesion | bigint | SI | FK -> surtidomrpsesion |
| IdPlanDetalle | bigint | SI | |
| Orden | int | SI | |
| NumeroMaterial | varchar(100) | SI | |
| CantidadRequerida | decimal(18,4) | SI | |
| CantidadSurtida | decimal(18,4) | SI | |
| Estado | varchar(30) | SI | |

4.43 surtidomrpescaneo
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| IdEscaneo | bigint | NO | PK |
| IdSesion | bigint | SI | FK -> surtidomrpsesion |
| IdSecuencia | bigint | SI | FK -> surtidomrpsecuencia |
| SerialKit | varchar(150) | SI | |
| NumeroMaterial | varchar(100) | SI | |
| Cantidad | decimal(18,4) | SI | |
| ExisteEnPics | tinyint(1) | SI | |
| EsExcepcion | tinyint(1) | SI | |
| IdUsuarioEscaneo | int | SI | |
| FechaEscaneo | datetime | SI | |

4.44 surtidomrpalerta
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| IdAlerta | bigint | NO | PK |
| IdSesion | bigint | SI | FK -> surtidomrpsesion |
| SerialKit | varchar(150) | SI | |
| NumeroMaterialEsperado | varchar(100) | SI | |
| NumeroMaterialDetectado | varchar(100) | SI | |
| Motivo | varchar(500) | SI | |
| Estado | varchar(30) | SI | |
| IdUsuarioRegistro | int | SI | |
| FechaRegistro | datetime | SI | |
| IdUsuarioConfirmacion | int | SI | |
| FechaConfirmacion | datetime | SI | |

4.45 inventario
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_inventario | bigint | NO | PK |
| id_material | int | NO | FK -> materiales |
| id_ubicacion | int | NO | FK -> ubicaciones |
| disponible | decimal(18,2) | SI | |
| reservado | decimal(18,2) | SI | |
| no_disponible | decimal(18,2) | SI | |
| ultima_actualizacion | datetime | SI | |

4.46 inventario_linea
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_inventario_linea | bigint | NO | PK |
| id_proyecto | int | SI | FK -> proyectos |
| id_familia | int | SI | FK -> familias |
| id_linea | int | SI | FK -> lineas_produccion |
| id_bom | int | SI | FK -> bom |
| id_material | int | SI | FK -> materiales |
| cantidad_disponible | decimal(18,4) | SI | |
| unidad_control | varchar(20) | SI | |
| factor_conversion | decimal(18,4) | SI | |
| fecha_actualizacion | datetime | SI | |

4.47 inventario_linea_movimientos
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_movimiento | bigint | NO | PK |
| id_inventario_linea | bigint | SI | FK -> inventario_linea |
| fecha_operacion | date | SI | |
| id_bom_detalle | bigint | SI | FK -> bom_detalle |
| id_material_kit | bigint | SI | FK -> material_kit |
| tipo_movimiento | varchar(40) | SI | |
| cantidad | decimal(18,4) | SI | |
| unidad_control | varchar(20) | SI | |
| factor_conversion | decimal(18,4) | SI | |
| cantidad_equivalente | decimal(18,4) | SI | |
| saldo_anterior | decimal(18,4) | SI | |
| saldo_nuevo | decimal(18,4) | SI | |
| observaciones | varchar(255) | SI | |
| id_usuario | int | SI | FK -> usuarios |
| fecha_registro | datetime | SI | |

4.48 movimiento_inventario
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_movimiento | bigint | NO | PK |
| id_solicitud | bigint | SI | FK -> solicitudes |
| id_arnes | int | SI | FK -> arneses |
| fecha_hora | datetime | SI | |
| id_material | int | SI | FK -> materiales |
| cantidad | decimal(18,2) | SI | |
| tipo_movimiento | varchar(20) | SI | |
| id_ubicacion_origen | int | SI | FK -> ubicaciones |
| id_ubicacion_destino | int | SI | FK -> ubicaciones |
| id_usuario | int | SI | FK -> usuarios |
| referencia | varchar(100) | SI | |
| comentarios | varchar(200) | SI | |

4.49 estado_solicitud
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_estado | int | NO | PK |
| nombre | varchar(50) | NO | |
| descripcion | varchar(255) | SI | |
| color | varchar(30) | SI | |
| activo | tinyint(1) | NO | |

4.50 solicitudes
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_solicitud | bigint | NO | PK |
| id_estado | int | NO | FK -> estado_solicitud |
| fecha_solicitud | datetime | NO | |
| id_familia | int | SI | FK -> familias |
| nombre_familia_historico | varchar(100) | SI | |
| id_proyecto | int | SI | FK -> proyectos |
| nombre_proyecto_historico | varchar(100) | SI | |
| id_estacion | int | SI | FK -> estaciones |
| nombre_estacion_historico | varchar(100) | SI | |
| usuario_solicitud | int | SI | FK -> usuarios |
| origen_solicitud | varchar(20) | SI | |

4.51 solicitud_detalle
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_detalle | bigint | NO | PK |
| id_solicitud | bigint | SI | FK -> solicitudes |
| id_material | int | SI | FK -> materiales |
| id_bom_detalle | bigint | SI | FK -> bom_detalle |
| id_arnes | int | SI | FK -> arneses |
| id_estacion | int | SI | FK -> estaciones |
| requiere_cantidad | tinyint(1) | SI | |
| cantidad_bolsas | int | SI | |
| std_pack_historico | decimal(18,4) | SI | |
| cantidad_solicitada | decimal(18,2) | SI | |
| cantidad_surtida | decimal(18,2) | SI | |

4.52 solicitud_surtido_registro
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_registro | bigint | NO | PK |
| id_solicitud | bigint | SI | FK -> solicitudes |
| id_detalle | bigint | SI | FK -> solicitud_detalle |
| id_proyecto | int | SI | FK -> proyectos |
| id_familia | int | SI | FK -> familias |
| id_estacion | int | SI | FK -> estaciones |
| id_material | int | SI | FK -> materiales |
| numero_parte_material | varchar(100) | SI | |
| descripcion_material | varchar(400) | SI | |
| nombre_proyecto | varchar(150) | SI | |
| nombre_familia | varchar(150) | SI | |
| nombre_estacion | varchar(150) | SI | |
| cantidad_solicitada | decimal(18,4) | SI | |
| cantidad_surtida | decimal(18,4) | SI | |
| cantidad_bolsas | int | SI | |
| id_usuario | int | SI | FK -> usuarios |
| fecha_surtido | datetime | SI | |

4.53 cambios_diseno
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_cambio | bigint | NO | PK |
| id_familia | int | SI | FK -> familias |
| numero_arnes_anterior | varchar(100) | SI | |
| numero_arnes_nuevo | varchar(100) | SI | |
| nivel_diseno_anterior | varchar(50) | SI | |
| nivel_diseno_nuevo | varchar(50) | SI | |
| id_bom_anterior | int | SI | FK -> bom |
| id_bom_nuevo | int | SI | FK -> bom |
| fecha_detectada | datetime | SI | |
| fecha_efectiva | date | SI | |
| estado | varchar(30) | SI | |
| autorizado_por | int | SI | FK -> usuarios |
| fecha_autorizacion | datetime | SI | |
| observaciones | text | SI | |
| estado_transicion | varchar(30) | SI | |

4.54 cambios_diseno_detalle
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_detalle_cambio | bigint | NO | PK |
| id_cambio | bigint | SI | FK -> cambios_diseno |
| id_material_anterior | int | SI | |
| id_material_nuevo | int | SI | |
| numero_parte_material | varchar(100) | SI | |
| tipo_cambio | varchar(30) | SI | |
| cantidad_anterior | decimal(18,6) | SI | |
| cantidad_nueva | decimal(18,6) | SI | |
| descripcion | varchar(500) | SI | |
| fecha_registro | datetime | SI | |

4.55 cambios_diseno_material
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_cambio_material | bigint | NO | PK |
| id_cambio | bigint | SI | FK -> cambios_diseno |
| id_material | int | SI | FK -> materiales |
| tipo_cambio | enum | SI | AGREGADO/ELIMINADO/MODIFICADO/SIN_CAMBIO |
| cantidad_anterior | decimal(18,4) | SI | |
| cantidad_nueva | decimal(18,4) | SI | |

4.56 transiciones_diseno
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_transicion | bigint | NO | PK |
| id_cambio | bigint | SI | FK -> cambios_diseno |
| estado | varchar(30) | SI | |
| fecha_propuesta | date | SI | |
| fecha_liberacion | date | SI | |
| fecha_cierre | date | SI | |
| dias_extension | int | SI | |
| observaciones | text | SI | |
| fecha_registro | datetime | SI | |

4.57 bitacora
--------------------------------------------------------------------------------
| Columna | Tipo | Nulo | Clave |
|---|---|---|---|
| id_log | bigint | NO | PK |
| fecha_hora | datetime | NO | |
| id_usuario | int | SI | FK -> usuarios |
| accion | varchar(255) | NO | |
| tabla_afectada | varchar(100) | SI | |
| id_registro | varchar(50) | SI | |
| detalle | text | SI | |

================================================================================
5. RESTRICCIONES DE INTEGRIDAD
================================================================================

5.1 Llaves primarias
--------------------------------------------------------------------------------
  Todas las tablas tienen PK. Tipo bigint en tablas transaccionales
  (consumos, movimientos, importaciones) e int en catalogos.

5.2 Llaves foráneas
--------------------------------------------------------------------------------
  - 60+ restricciones FK declaradas.
  - Politicas de borrado:
      ON DELETE CASCADE      importacion_bom_detalle
      ON DELETE SET NULL     bom_detalle.id_estacion, importacion_pics.id_usuario
      ON DELETE RESTRICT     material_kit, material_estacion, material_conversion
      Sin accion (default)   resto

5.3 Reglas de integridad aplicadas
--------------------------------------------------------------------------------
  RI-01  Un material_kit pertenece a una importacion_pics y a un material.
  RI-02  Un bom_detalle pertenece a un bom y a un material.
  RI-03  Un requerimiento_mrp pertenece a una importacion_mrp.
  RI-04  Un plan_diario_consumo referencia kit, material y bom_detalle.
  RI-05  Un movimiento de linea referencia la linea y el kit.
  RI-06  Una solicitud_detalle pertenece a una solicitud.
  RI-07  Un cambio de diseno referencia familia y usuarios autorizantes.

================================================================================
6. INDICES
================================================================================

  idx_requerimientos_mrp_5mf
  idx_requerimientos_mrp_material
  idx_requerimientos_mrp_fecha_eta
  idx_requerimientos_mrp_familia
  idx_material_kit_serial
  idx_material_kit_estado
  idx_plan_diario_consumos_fecha
  idx_plan_diario_consumos_detalle
  idx_inventario_linea_bom
  idx_bitacora_fecha

  Nota: los indices se versionan en SQL/ y deben revisarse si crece el
  volumen de requerimientos_mrp y plan_diario_consumos.

================================================================================
7. GLOSARIO
================================================================================

  ARNÉS         Conjunto de cables y conectores (diseno).
  BOM           Lista de materiales.
  KIT / BOLSA   Unidad fisica que contiene piezas.
  MRP           Requerimiento de materiales por produccion.
  PICS          Sistema de origen de los kits fisicos.
  PLAN DIARIO   Cantidad a surtir por material en un dia.
  POSPOSICION   Aplazamiento autorizado de un material.
  SET PLANEADO  Unidad de produccion semanal.
  STAGING       Tabla temporal de validacion de importaciones.

================================================================================
8. CONTROL DE REVISION
================================================================================

  [ ] Nombres de tablas y columnas verificados contra el esquema.
  [ ] Tipos de dato coinciden con el DDL.
  [ ] Llaves primarias y foraneas documentadas.
  [ ] Politicas de borrado documentadas.
  [ ] Indices documentados.
  [ ] Diagrama entidad-relacion revisado.
  [ ] Glosario completo.

================================================================================
FIN DEL DOCUMENTO
================================================================================