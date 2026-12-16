# Materiales del MRP que no tienen kits en PICS (no surtibles)

## Problema
Un material aparece en el plan diario / MRP (por requerimientos) pero **no
tiene kits registrados en PICS** (`material_kit`). Sin kits, el sistema no
lo considera recibido/disponible y **no lo deja surtir/escanear**.

Ejemplo real: `09930312` (COAX-01491145E, tipo KIT) aparece en MRP con
seriales (SJSK...) pero nunca se registraron como kits en PICS en el año.

## Solucion (en 3 pasos)

### 1. Detectar todos los afectados (sistematico)
Correr `reconciliar_materiales_mrp_sin_kits.sql`.
Lista los materiales del MRP que NO tienen ningun kit en `material_kit`.
Asi se ve el tamanio del problema y se prioriza.

### 2. Dar de alta los kits de cada material afectado (procedimiento)
Para cada material de la lista:
1. Confirmar que el material existe y esta ACTIVO en `materiales`
   (si no, crearlo/activarlo primero: requiere descripcion y generic_code C/P/S/W).
2. Confirmar los seriales reales de los kits (del inventario/etiquetas).
   NO son necesariamente los seriales del MRP (el MRP puede mostrar
   seriales que no corresponden a stock fisico).
3. Registrar los kits en `material_kit` ligados a una importacion PICS
   (la del periodo), para que el MRP los reconozca como recibidos.
   Usar `agregar_kits_por_serial.sql` (ajustar seriales, cantidad e
   id_importacion_pics).
4. Verificar con `verificar_kits_09930312.sql` (o equivalente) que quieren
   con la importacion correcta y cantidad/estado correctos.

### 3. Evitar que vuelva
- Si el material NO deberia estar en PICS (no es un kit fisico), revisar
  por que el MRP lo incluye (requerimiento sin stock legitimo) y corregir
  el requerimiento, no inventar stock.
- Si SI es un kit fisico que falta en el archivo PICS, el problema es del
  archivo/reporte: revisar que el material este incluido y reimportar.

## Por que no "crear stock" a ciegas
Los kits representan existencia fisica. Registrar seriales que no existen
o en cantidad inventada falsea el inventario y permite surtir de mas.
Por eso: (a) detectar, (b) usar seriales REALES, (c) ligar a la PICS
correcta, (d) verificar.

## Scripts en esta carpeta
- `reconciliar_materiales_mrp_sin_kits.sql`  -> detecta afectados (1).
- `agregar_kits_por_serial.sql`             -> da de alta kits puntuales (2).
- `verificar_kits_<material>.sql`            -> verifica la alta (2/3).
- `corregir_importacion_kit_<material>.sql`  -> mueve un kit a otra PICS.
