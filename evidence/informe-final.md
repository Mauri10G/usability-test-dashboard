# Informe Final — Proyecto Integrador: Usability Test Dashboard 2.0

## Portada Institucional

- **Universidad:** Universidad Técnica de Ambato (UTA)
- **Facultad:** Facultad de Ingeniería en Sistemas, Electrónica e Industrial (FISEI)
- **Carrera:** Carrera de Software
- **Ciclo académico:** Julio – Diciembre 2026
- **Asignatura:** Interacción Humano Computador
- **Docente:** Ing. José Rubén Caiza Caizabuano, Mg.
- **Unidad de Organización Curricular:** Unidad Profesional
- **Nivel y Paralelo:** Quinto - B
- **Modalidad:** Grupal
- **Tema:** **Usability Test Dashboard 2.0**: Rediseño UX/UI, evaluación de usabilidad, inteligencia artificial y SCRUM
- **Alumnos participantes:**
  - Carvajal Jaya Juan José (`@juanjose1234456787654`) — UX / QA & Evaluación Heurística
  - Chicaiza Chango Eduardo Josue (`@Junior-eng-software`) — Diseño UX/UI & Prototipado
  - Guevara López Oscar Mauricio (`@Mauri10G`) — Desarrollador Full-Stack / IA
  - López Yantalema Erick Alexander (`@ErickAloy871`) — Product Owner / Scrum Master
- **Rama de entrega:** `develop`
- **Instrucciones de ejecución:** Ver [`README.md`](../README.md)

---

## 1. Propósito, alcance y objetivos

El proyecto mejora el aplicativo base **Usability Test Dashboard** aplicando principios de Interacción Humano–Computador (IHC), accesibilidad WCAG 2.1 AA, inteligencia artificial (Google Gemini con motor de respaldo determinista) y gestión ágil SCRUM.

**Objetivos cumplidos:**
1. Diagnosticar las limitaciones de la versión inicial (`dee5f22`) mediante las 10 heurísticas de Nielsen.
2. Rediseñar e implementar una interfaz funcional, accesible y responsive en escritorio y móvil.
3. Integrar un módulo de IA que clasifica observaciones, sugiere historias de usuario con tareas técnicas y permite revisión humana y exportación a `.md` y `.pdf`.
4. Validar las mejoras con usuarios reales (`P01–P06`) mediante métricas de desempeño y cuestionario SUS (0–100).
5. Documentar arquitectura, trazabilidad y trabajo colaborativo en GitHub.

---

## 2. Diagnóstico heurístico (Versión inicial `dee5f22`)

Se identificaron **23 hallazgos** sobre la versión inicial (`6` mayores, `12` menores, `5` cosméticos), documentados en [`docs/diagnostico-heuristico.md`](../docs/diagnostico-heuristico.md) y respaldados con capturas del estado inicial en [`docs/evidencia/diagnostico/`](../docs/evidencia/diagnostico/).

Entre los hallazgos más críticos destacan:
- **H1-1:** Fallos de validación sin retroalimentación visible al enviar el formulario.
- **H1-2:** Pérdida de datos al reiniciar el servidor por persistencia en memoria.
- **H3-1:** Imposibilidad de consultar, editar o eliminar una prueba registrada.
- **H4-1 / H9-1:** Mensajes de error técnicos en inglés.
- **H7-1:** Ausencia de filtros en el dashboard.
- **H8-1 / H8-2:** Contrastes insuficientes respecto a WCAG AA.

---

## 3. Diseño UX/UI e integración de aprendizajes de IHC

El rediseño fundamenta sus decisiones en principios POUR/WCAG 2.1 AA, leyes de Gestalt (proximidad, región común, similitud), carga cognitiva (divulgación progresiva mediante paneles desplegables para Plan de evaluación y SUS) y modelos mentales de prevención de errores.

- Detalle completo: [`docs/diseno-ux-ihc.md`](../docs/diseno-ux-ihc.md)
- Wireframes de baja y alta fidelidad: [`docs/wireframes/README.md`](../docs/wireframes/README.md)

---

## 4. Arquitectura del software e implementación

Aplicación cliente-servidor:
- **Backend (`backend/`):** NestJS + TypeORM + SQLite (`sql.js`) con módulos `evaluaciones` (CRUD + cálculo SUS), `dashboard` (métricas filtradas + comparativa antes/después), `ia` (Gemini + reglas + bocetos) y `scrum` (backlog priorizado por Cociente de Decisión + retrospectivas).
- **Frontend (`frontend/`):** React + TypeScript + Vite + `jspdf`, con 9 rutas funcionales y diseño responsive.
- **Pruebas automatizadas (`tests/`):** Pruebas unitarias de cálculo SUS y clasificador de reglas (`tests/unit/sus-y-reglas.test.mjs`) y prueba E2E de flujo completo sobre la API (`tests/e2e/api-flujo.test.mjs`).

Detalle completo en [`docs/arquitectura.md`](../docs/arquitectura.md).

---

## 5. Módulo de Inteligencia Artificial y exportación de Sprint Backlog

El módulo `/analisis-ia` procesa observaciones anonimizadas con Google Gemini (o reglas léxicas de respaldo), genera un borrador editable de Sprint Backlog con **tareas técnicas, criterios de aceptación y vínculo con el hallazgo**, permite **revisión humana** (editar, aceptar, descartar) y exporta el resultado en **Markdown (`.md`) y PDF (`.pdf`)**.

Detalle completo en [`ai/integracion-ia.md`](../ai/integracion-ia.md) y ejemplo en [`ai/ejemplo-sprint-backlog.md`](../ai/ejemplo-sprint-backlog.md).

---

## 6. Evaluación de usabilidad, SUS y comparativa Antes vs. Después

| Indicador | Versión Inicial (`P01–P03`) | Versión Final (`P04–P06`) | Mejora (Delta) |
|---|---:|---:|---:|
| Tasa de éxito de tareas | 33 % | 100 % | **+67 %** |
| Tiempo promedio por tarea | 52,8 s | 18,8 s | **−34 s (−64 %)** |
| Errores totales | 13 | 0 | **−13 errores** |
| Puntaje SUS promedio (0–100) | 30,8 | 85,8 | **+55,0 puntos** |

Detalle del protocolo, consentimiento, cálculo ítem por ítem y limitaciones en [`evaluation/protocolo-y-resultados.md`](../evaluation/protocolo-y-resultados.md).

---

## 7. Gestión SCRUM y matriz de trazabilidad

- **Gestión ágil (Sprints 1–4):** [`scrum/resumen-scrum.md`](../scrum/resumen-scrum.md) y [`docs/product-backlog.md`](../docs/product-backlog.md).
- **Trazabilidad completa Hallazgo → Historia → Tarea → Criterio → Evidencia:** [`evidence/trazabilidad.md`](./trazabilidad.md).
- **Capturas finales (Sprint 4):** [`docs/evidencia/sprint-4/`](../docs/evidencia/sprint-4/).

---

## 8. Conclusiones

1. La aplicación sistemática de evaluación heurística e IHC permitió transformar un prototipo inicial con fricciones críticas en un sistema accesible (WCAG AA) con un incremento de **+55,0 puntos en SUS**.
2. La arquitectura híbrida del módulo de IA (Gemini + respaldo determinista por reglas) garantiza disponibilidad continua en entornos académicos y trazabilidad directa desde la observación hasta el Sprint Backlog exportado.
3. El módulo de Comparación Antes/Después cierra el ciclo de mejora continua al ofrecer evidencia cuantitativa verificable de cada corrección implementada.

## 9. Referencias

- Brooke, J. (1996). *SUS: A quick and dirty usability scale*. Usability Evaluation in Industry.
- Nielsen, J. (1994). *10 Usability Heuristics for User Interface Design*. Nielsen Norman Group.
- W3C (2018). *Web Content Accessibility Guidelines (WCAG) 2.1*.
