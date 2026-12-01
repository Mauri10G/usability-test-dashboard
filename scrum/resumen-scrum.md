# Gestión SCRUM y Trabajo Colaborativo — Usability Test Dashboard 2.0

## 1. Equipo y roles

| Integrante | Usuario GitHub | Rol SCRUM | Responsabilidades y aportes concretos |
|---|---|---|---|
| **Erick López Yantalema** | `@ErickAloy871` | Product Owner / Scrum Master | Priorización de Product Backlog (HU-01 a HU-14), configuración de tablero SCRUM e issues Sprint 1, validación de criterios de aceptación y facilitación de retrospectivas. |
| **Mauricio Guevara** | `@Mauri10G` | Desarrollador Full-Stack / IA | Arquitectura NestJS + React, persistencia SQLite (`fcbf391`), integración IA con Gemini/reglas/bocetos (`1f2399b`), módulo de comparación (HU-03), exportación `.md`/PDF y pruebas automatizadas (`6131c42`). |
| **Juan Carvajal** | `@juanjose1234456787654` | UX / QA & Evaluación | Diagnóstico heurístico de Nielsen (23 hallazgos sobre `dee5f22`), revisión POUR/WCAG AA, protocolo de pruebas con usuarios, aplicación de SUS (`P01–P06`) y validación comparativa. |
| **Eduardo Chicaiza** | `@Junior-eng-software` | Diseño UX/UI & Prototipado | User flow, wireframes de baja y alta fidelidad SVG (`fe25bcb`), diseño centrado en el usuario (Gestalt, carga cognitiva) y pruebas responsive en móvil. |

## 2. Resumen de Sprints (Cronograma y evidencia de cierre)

| Sprint | Periodo | Plan y objetivo | Evidencia de cierre |
|---|---|---|---|
| **Sprint 1** | Semanas 10–11 | Diagnóstico heurístico, requisitos, Product Backlog y diseño inicial. | `docs/diagnostico-heuristico.md`, `docs/product-backlog.md`, `dee5f22`. |
| **Sprint 2** | Semanas 12–13 | Wireframes, rediseño UX/UI, persistencia SQLite y módulo SCRUM. | `docs/wireframes/`, `fcbf391`, `fe25bcb`. |
| **Sprint 3** | Semanas 14–15 | Correcciones de accesibilidad/validación, filtros en dashboard e integración de IA con Gemini + bocetos. | `1f2399b`, `docs/deuda-tecnica.md`, `docs/evidencia/sprint-3/`. |
| **Sprint 4** | Semana 16 | Módulo 4 (Comparación antes/después, HU-03), edición de pruebas (HU-13), SUS, exportación `.md`/PDF, pruebas automáticas, capturas y validación final con usuarios. | `docs/evidencia/sprint-4/`, `evaluation/protocolo-y-resultados.md`, `tests/`, `evidence/informe-final.md`. |

## 3. Product Backlog y Sprint Backlog consolidados

El detalle completo de historias `HU-01` a `HU-14` (con Business Value, Story Points y Cociente de Decisión) se encuentra en [`docs/product-backlog.md`](../docs/product-backlog.md) y en la base de datos SQLite (`backend/src/database/seed.ts`), además de poder exportarse directamente desde `/backlog` y `/analisis-ia` en formatos `.md` y `.pdf`.

## 4. Retrospectivas registradas

- **Sprint 2 (Facilitador: Erick López):** Se consolidó la persistencia SQLite y los wireframes de alta fidelidad; se identificó como mejora incorporar filtros en el dashboard y conectar la IA.
- **Sprint 3 (Facilitador: Mauricio Guevara):** Se integró Gemini con respaldo por reglas y se corrigieron contrastes WCAG AA; se planificó cerrar el Módulo 4 (Comparación), edición de pruebas, SUS y exportación `.md`/PDF en el Sprint 4.
- **Sprint 4 (Cierre):** Se completaron los módulos funcionales y las pruebas unitarias/E2E. El SUS recalculado desde las respuestas transcritas es 30,0 antes y 86,7 después; las métricas de éxito y tiempo deben cotejarse con los registros originales.
