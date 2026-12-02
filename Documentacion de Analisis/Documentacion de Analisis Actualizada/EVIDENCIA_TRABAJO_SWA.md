# Evidencia de Trabajo — Sistema Web de Almacén (SWA)

**Fecha de elaboración:** 2026-12-02
**Autor:** Desarrollo SWA
**Propósito:** Documentar de forma verificable el trabajo realizado, el alcance asumido y el valor aportado. Sirve como respaldo para conversaciones de rol, compensación y reconocimiento, y como material de portafolio/CV.

---

## 1. Resumen ejecutivo

SWA es un sistema de gestión de almacén de tres capas (React 19 + TypeScript + Vite / API REST .NET 10 / MySQL 8), con notificaciones en tiempo real por SignalR. Fue desarrollado **prácticamente de forma autónoma en un plazo aproximado de 3 meses**, asumiendo de facto roles de desarrollo full-stack, análisis de negocio, arquitectura, base de datos y soporte, **sin un levantamiento formal de requisitos, sin reuniones de definición de alcance y sin documentación inicial previa**. La operación previa trabajaba en Excel y papel.

**Calificación técnica del sistema (análisis 2026-11-27): 9.0 / 10.**

---

## 2. Situación inicial (antes)

- Procesos de almacén en **Excel y papel**.
- Sin sistema centralizado de información.
- Sin flujos de trabajo definidos formalmente.
- Sin requisitos documentados ni alcance acotado por la organización.

---

## 3. Qué se construyó

### 3.1 Frontend
- Aplicación SPA con **React 19 + TypeScript + Vite**.
- Pantallas de autenticación, catálogos, BOM/diseños, 5MF, solicitudes y surtido, plan diario MRP, MRP/kits, inventario, QR/etiquetas y bitácora.
- Componentes de plan diario (tabla, escáner, selector de fechas, modal de escaneo, secuencia de surtido, gráfica de avance).
- Uso de `oxlint` para lint.

### 3.2 Backend
- **API REST .NET 10** con capas Endpoints → Services → Repositories → MySQL.
- ~24 archivos de rutas, ~12 servicios (importación 5MF, kits, QR, JWT, caché), ~23 repositorios, ~29 entidades y ~47 DTOs.
- **SignalR** en `/hubs/notificaciones` para tiempo real.
- Importaciones masivas (5MF Rivian/Stellantis, PICS, BOM) con ClosedXML.
- Generación de QR/etiquetas con ZXing (un QR por material).

### 3.3 Base de datos
- Modelo relacional en **MySQL 8** (`almacen_db`) con FKs reales.
- Jerarquía: proyectos → familias → arneses → bom → bom_detalle → materiales.
- Tablas de soporte: estaciones, material_estacion, saldo_material_estacion, inventario_linea, plan_diario_*, requerimientos_mrp, material_kit, importaciones_*, equivalencia_familia_5mf, staging_*, bitácora, etc.
- Scripts de esquema versionados en `SQL/`.

---

## 4. Módulos entregados

Autenticación; catálogos (proyectos, familias, arneses, estaciones, zonas, racks, ubicaciones); BOM/diseños; 5MF (plan semanal, comparativo por proyecto, alertas); solicitudes y surtido; plan diario MRP (escaneo, consumos, posposiciones por día); MRP/kits (PICS); inventario (material/ubicación/línea); QR/etiquetas; bitácora.

---

## 5. Flujos clave implementados

- **Auth:** login (BCrypt) → JWT.
- **Solicitudes:** crear → surtir → `solicitud_surtido_registro` → `movimiento_inventario`.
- **Plan diario:** materiales del día → escaneo/consumos → posposición por día.
- **5MF:** importar → `plan_semanal_arnes` → comparativo por proyecto → alertas.
- **QR:** un QR por material (número de parte).
- **MRP/Kits:** importar MRP/PICS → requerimientos → kits.

---

## 6. Seguridad

- JWT estricto (issuer/audience/lifetime, ClockSkew 0).
- Rate limit en login (5/min).
- CORS restringido, límite de 10 MB.
- Manejo global de errores y cabeceras de seguridad (nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, HSTS+CSP en producción).
- Secretos por variables de entorno.
- Bitácora de auditoría.
- Roles con policies (Admin/Operativo/Lectura).

---

## 7. Calidad y herramientas (DevOps)

- Pruebas: xUnit (backend), Vitest + Testing Library (frontend).
- CI: GitHub Actions (`.github/workflows/ci.yml`).
- Observabilidad: Serilog, `/health`, `X-Correlation-Id`.
- Versionado de API v1 y `ProblemDetails`.
- Stack: .NET 10, SignalR, JWT, MySqlConnector, Serilog, ClosedXML, ZXing; React 19, TS, Vite, oxlint; MySQL 8.

---

## 8. Decisiones de negocio asumidas sin alcance formal

Al no existir reuniones de definición ni analista funcional, se tomaron decisiones funcionales como:

- Cómo se surte y se consume material.
- Cómo se relacionan proyectos, familias y arneses.
- Manejo de equivalencias (5MF).
- Trazabilidad de inventario.
- Interpretación y procesamiento de BOM y 5MF.
- Reglas de visibilidad y plan diario.

Esto implica que el trabajo abarcó **desarrollo + análisis + arquitectura + DBA + soporte**, no solo "pantallas".

---

## 9. Funcionalidades terminadas (estado actual)

- Sistema completo operando con datos reales.
- Importaciones 5MF/PICS/BOM funcionando.
- Plan diario con escaneo, consumos y posposiciones.
- Inventario, solicitudes y surtido.
- Seguridad, roles y bitácora.
- Tiempo real por SignalR.
- CI y observabilidad.

---

## 10. Pendientes

- **P3:** migrar acceso a datos a Dapper/EF.
- Pruebas de integración (Testcontainers).
- Desarchivar repositorio para CI.
- Completar seed de la demo con BOM/solicitudes.

---

## 11. Solicitudes adicionales recibidas

- Carga de nuevos roles/responsabilidades además del mantenimiento y desarrollo de SWA.
- Ajustes y correcciones continuas sin un backlog priorizado formalmente.

---

## 12. Impacto y valor aportado

- Digitalización de una operación que antes usaba Excel y papel.
- Centralización de información y trazabilidad.
- Reducción de trabajo manual y de errores de captura.
- Base técnica escalable (arquitectura por capas, seguridad, CI, observabilidad).

---

## 13. Evidencia verificable

- Repositorio Git: historial de commits con autoría y fechas (GitHub `EnocTheSouls/Sistema-Almacen-SWA`).
- Documento de análisis técnico: `Documentacion de Analisis/Documentacion de Analisis Actualizada/` (análisis 2026-11-27, calificación 9.0/10).
- Demo local de portafolio: carpeta `Proyectos/SWA-Demo` con datos ficticios (`almacen_db_demo`), API en 5042 y frontend en 5173.
- Scripts de esquema versionados en `SQL/`.

---

## 14. Cómo usar este documento

- **CV/Portafolio:** usar el punto 1 y 12 como logro principal, con el stack y los módulos del punto 3–4.
- **Negociación de rol/sueldo:** usar puntos 2, 8 y 11 para evidenciar el alcance asumido y la ausencia de definición formal previa.
- **Entrevista técnica:** usar puntos 3–7 y 13 como respaldo de profundidad técnica.