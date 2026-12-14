# GUIA Y PLANTILLA - CASOS DE USO PROFESIONALES (SWA)

Version: 1.0
Fecha: 04/12/2026
Proposito: normalizar la documentacion de casos de uso para revision tecnica

================================================================================
PARTE 1 - POR QUE EL FORMATO ACTUAL NO SIRVE
================================================================================

Problema
--------
    El documento tiene 150 "casos de uso", uno por endpoint.
    Un endpoint (GET /api/usuarios) NO es un caso de uso.
    Un caso de uso es un OBJETIVO DE NEGOCIO que aporta valor.

Ejemplo de la diferencia
------------------------
    Incorrecto:  CU-034  GET /api/materiales
                 Consultar materiales con filtros.

    Correcto:    CU-07  Consultar catalogo de materiales
                 Actor: Supervisor
                 Objetivo: localizar un material para surtirlo.
                 (El endpoint GET /api/materiales es un DETALLE de
                  implementacion, va en el anexo tecnico.)

Consecuencia
------------
    150 casos de uso invariables = 150 pantallas, 150 pruebas, 150
    estimaciones. Nadie lo lee ni lo mantiene.

    Lo correcto son 25 a 35 casos de uso de negocio, y aparte un
    catalogo de endpoints como anexo tecnico.

================================================================================
PARTE 2 - ESTRUCTURA DE UN CASO DE USO PROFESIONAL
================================================================================

    CU-XX   Nombre del caso de uso (verbo + objeto)
    ------------------------------------------------------------------
    Actor          Quien lo ejecuta
    Objetivo       Que valor obtiene
    Precondicion   Que debe ser cierto antes
    Postcondicion  Que queda garantizado despues
    Flujo principal  Secuencia numerada de pasos
    Flujos alternativos  Desviaciones y errores
    Reglas         RN-XX aplicables
    Frecuencia     Uso tipico (diario, semanal, esporadico)
    Prioridad      Alta / Media / Baja
    Origen         Requisito o necesidad de negocio

REGLA DE REDACCION
    - Un verbo por paso.
    - El sistema se escribe "el sistema", no "el codigo".
    - Sin nombres de tablas, endpoints ni clases.
    - Cada paso debe ser verificable.

================================================================================
PARTE 3 - EJEMPLOS COMPLETOS (modelo a seguir)
================================================================================

--------------------------------------------------------------------------------
CU-01  Gestionar el surtido diario del plan de produccion
--------------------------------------------------------------------------------
    Actor          Operador de almacen
    Objetivo       Surtir los materiales del dia segun el plan MRP.
    Precondicion   Existe un plan diario para la fecha, proyecto y familia.
    Postcondicion  Los materiales surtidos quedan con estado COMPLETADO y el
                   excedente queda registrado en linea.
    Frecuencia     Diario, por turno.
    Prioridad      Alta
    Origen         Necesidad operativa del almacen.

    Flujo principal
      1. El operador selecciona fecha, proyecto y familia.
      2. El sistema muestra los materiales del plan con su cantidad requerida,
         entregada, pendiente y sobrante en linea.
      3. El operador abre el material que va a surtir.
      4. El operador captura el serial del kit fisico.
      5. El sistema valida que el kit exista y este recibido.
      6. El sistema aplica al plan la cantidad del kit, sin exceder el
         pendiente del plan.
      7. El sistema registra el consumo y actualiza el sobrante en linea.
      8. El sistema muestra el resultado del escaneo.
      9. El operador repite desde el paso 3 hasta completar el plan.

    Flujos alternativos
      4a. El kit no existe o no fue recibido:
          el sistema informa que el serial no esta disponible y no registra.
      4b. El kit ya fue consumido:
          el sistema informa que el serial ya fue surtido.
      5a. No hay mas pendiente en el material:
          el sistema marca COMPLETADO y cierra el modal.
      6a. La cantidad del kit supera el pendiente:
          el sistema aplica solo el pendiente y conserva el resto en linea.

    Reglas         RN-01, RN-02, RN-04, RN-06, RN-11

--------------------------------------------------------------------------------
CU-02  Recepcionar kits fisicos de PICS
--------------------------------------------------------------------------------
    Actor          Administrador
    Objetivo       Incorporar los kits recibidos para habilitar su escaneo.
    Precondicion   Se cuenta con el archivo de kits de PICS.
    Postcondicion  Los kits recibidos quedan disponibles y los no recibidos
                   quedan bloqueados para escaneo.
    Frecuencia     Diaria, al recibir mercancia.
    Prioridad      Alta
    Origen         Control de recepcion fisica.

    Flujo principal
      1. El administrador carga el archivo de kits.
      2. El sistema lee cada kit y determina su estado de recepcion.
      3. El sistema registra los kits recibidos como disponibles.
      4. El sistema registra los kits pendientes como no recibidos.
      5. El sistema muestra el resumen de la importacion.

    Flujos alternativos
      2a. El archivo no tiene el formato esperado:
          el sistema rechaza la importacion e informa el detalle.
      3a. El kit ya fue consumido:
          el sistema conserva el estado consumido y no lo habilita.

    Reglas         RN-02, RN-03

--------------------------------------------------------------------------------
CU-03  Autorizar una posposicion de material
--------------------------------------------------------------------------------
    Actor          Supervisor
    Objetivo       Reprogramar un material que no se puede surtir hoy.
    Precondicion   Existe una posposicion pendiente de resolucion.
    Postcondicion  El material queda pospuesto y excluido del avance del dia.
    Frecuencia     Esporadica.
    Prioridad      Media
    Origen         Gestion de faltantes.

    Flujo principal
      1. El supervisor consulta las posposiciones pendientes.
      2. El supervisor selecciona una posposicion.
      3. El supervisor confirma la resolucion.
      4. El sistema actualiza el estado del material a pospuesto.
      5. El sistema registra el movimiento en el historial.

    Flujos alternativos
      3a. El supervisor cancela:
          el sistema no realiza cambios.
      4a. El material ya fue surtido:
          el sistema informa la inconsistencia y no actualiza.

    Reglas         RN-07

--------------------------------------------------------------------------------
CU-04  Importar la necesidad semanal del MRP
--------------------------------------------------------------------------------
    Actor          Administrador
    Objetivo       Generar los requerimientos que alimentan el plan diario.
    Precondicion   Se cuenta con el archivo MRP de la semana.
    Postcondicion  Los requerimientos quedan disponibles para el plan diario.
    Frecuencia     Semanal.
    Prioridad      Alta
    Origen         Planeacion de produccion.

    Flujo principal
      1. El administrador carga el archivo MRP.
      2. El sistema identifica los materiales y sus cantidades requeridas.
      3. El sistema cruza la informacion con el BOM y los kits recibidos.
      4. El sistema registra los requerimientos de la semana.
      5. El sistema muestra el resumen de la importacion.

    Flujos alternativos
      2a. El archivo contiene materiales sin coincidencia:
          el sistema los marca para revision.
      3a. No existe BOM para un material:
          el sistema registra el requerimiento sin cantidad calculada.

    Reglas         RN-01

================================================================================
PARTE 4 - DIAGRAMA DE CASOS DE USO
================================================================================

    Diagrama de contexto (actores y casos de uso principales):

                    +-------------------------------------------+
                    |         SISTEMA WEB DE ALMACEN            |
                    |                                           |
    Operador  ------|----> (Gestionar surtido diario)         |
                    |                                           |
    Supervisor ------|----> (Autorizar posposicion)            |
                    |      (Consultar avance del plan)          |
                    |                                           |
    Administrador ---|----> (Recepcionar kits PICS)            |
                    |      (Importar MRP semanal)               |
                    |      (Administrar catalogos)              |
                    |      (Gestionar visibilidad de disenios)  |
                    |                                           |
    Consulta    ------|----> (Consultar tablero)                |
                    +-------------------------------------------+

    Relaciones:
      - Include:  "Gestionar surtido diario" incluye
                  "Validar kit fisico".
      - Extend:   "Gestionar surtido diario" extiende
                  "Registrar incidencia sin kit".
      - Generalizacion: "Administrador" hereda de "Consulta".

================================================================================
PARTE 5 - PLANTILLA VACIA (copiar y llenar)
================================================================================

--------------------------------------------------------------------------------
CU-XX  [Nombre del caso de uso]
--------------------------------------------------------------------------------
    Actor          [Rol]
    Objetivo       [Valor de negocio]
    Precondicion   [Estado inicial requerido]
    Postcondicion  [Estado final garantizado]
    Frecuencia     [Diaria / Semanal / Esporadica]
    Prioridad      [Alta / Media / Baja]
    Origen         [Requisito o necesidad]

    Flujo principal
      1. [Actor hace algo]
      2. [El sistema responde]
      3. [...]

    Flujos alternativos
      Na. [Condicion]: [resultado]

    Reglas         [RN-XX]

================================================================================
PARTE 6 - MATRIZ DE TRAZABILIDAD
================================================================================

    | Caso de uso | Requisito | Modulo | Endpoint(s) |
    |-------------|-----------|--------|-------------|
    | CU-01 | RF-01 | Plan diario | POST /api/plan-diario/escanear |
    | CU-02 | RF-05 | Kits PICS | POST /api/material-kits/importar |
    | CU-03 | RF-08 | Posposiciones | POST .../resolver |
    | CU-04 | RF-02 | MRP | POST /api/mrp/importar |

    La columna Endpoint es la UNICA parte tecnica del caso de uso.
    Todo lo demas es negocio.

================================================================================
PARTE 7 - REQUISITOS NO FUNCIONALES
================================================================================

    RNF-01  Seguridad    Autenticacion por JWT, autorizacion por rol.
    RNF-02  Rendimiento  El plan diario debe cargar en menos de 2 s.
    RNF-03  Disponibilidad 99.5% en horario operativo.
    RNF-04  Escalabilidad Soporte para 50 usuarios concurrentes.
    RNF-05  Usabilidad    Operable con lector de codigo y pantalla tactil.
    RNF-06  Auditabilidad Toda accion critica queda en bitacora.
    RNF-07  Compatibilidad  Navegadores modernos y iPad Safari.
    RNF-08  Mantenibilidad Codigo tipado, modulos separados, pruebas.

================================================================================
PARTE 8 - GLOSARIO
================================================================================

    ARNÉS        Conjunto de cables y conectores (diseno).
    BOM          Lista de materiales.
    KIT / BOLSA  Unidad fisica que contiene piezas.
    MRP          Requerimiento de materiales por produccion.
    PICS         Sistema de origen de los kits fisicos.
    PLAN DIARIO  Cantidad a surtir por material en un dia.
    POSPOSICION  Aplazamiento autorizado de un material.
    SET PLANEADO Unidad de produccion semanal.
    SURTIR       Entregar material fisico al plan.

================================================================================
PARTE 9 - CHECKLIST DE REVISION
================================================================================

    [ ] Cada caso de uso tiene actor, objetivo y postcondicion.
    [ ] No se mencionan endpoints, tablas ni clases en el cuerpo.
    [ ] Los flujos alternativos cubren errores y cancelaciones.
    [ ] Cada caso de uso referencia al menos una regla de negocio.
    [ ] Existe diagrama de contexto.
    [ ] Existe matriz de trazabilidad.
    [ ] Los endpoints van en un anexo tecnico separado.
    [ ] Hay requisitos no funcionales.
    [ ] Hay glosario.
    [ ] El documento se puede leer sin conocer el codigo.

================================================================================
PARTE 10 - QUE HACER CON EL ARCHIVO ACTUAL
================================================================================

    El archivo CASOS_DE_USO_SWA.txt NO se elimina: se reetiqueta.

    1. Renombrar a:  ANEXO_CATALOGO_ENDPOINTS_SWA.txt
       (es un catalogo de API, no casos de uso)

    2. Crear:        CASOS_DE_USO_SWA_v3.txt
       con 25 a 35 casos de uso de negocio, formato Parte 5.

    3. Crear:        MATRIZ_TRAZABILIDAD_SWA.xlsx
       con la tabla de la Parte 6.

    4. Mantener:     DOCUMENTACION_TECNICA_SWA.md
       (arquitectura, modelo de datos, despliegue)

    Resultado: documentacion que un equipo real acepta en revision.

================================================================================
FIN DE LA GUIA
================================================================================