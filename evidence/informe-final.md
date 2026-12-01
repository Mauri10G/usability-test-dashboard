# INFORME DE GUÍA PRÁCTICA

## I. PORTADA

- **Tema:** Proyecto Integrador — Usability Test Dashboard 2.0: Rediseño UX/UI, evaluación de usabilidad, inteligencia artificial y SCRUM
- **Unidad de Organización Curricular:** Unidad Profesional
- **Nivel y Paralelo:** Quinto - B
- **Alumnos participantes:**
  - Carvajal Jaya Juan José
  - Chicaiza Chango Eduardo Josue
  - Guevara López Oscar Mauricio
  - López Yantalema Erick Alexander
- **Asignatura:** Interacción Humano Computador
- **Docente:** Ing. José Rubén Caiza Caizabuano, Mg.

---

## II. INFORME DE GUÍA PRÁCTICA

### 2.1 Objetivos
- **General:** Mejorar el aplicativo existente *Usability Test Dashboard* aplicando los principios de Interacción Humano–Computador (IHC), accesibilidad WCAG 2.1, evaluación de usabilidad, inteligencia artificial y SCRUM para registrar, analizar y visualizar resultados de pruebas de usabilidad y convertir los hallazgos en acciones de mejora medibles.
- **Específicos:**
  1. Diagnosticar las limitaciones de la versión inicial (`dee5f22`) mediante las heurísticas de Nielsen y los principios POUR para fundamentar el rediseño UX/UI y los prototipos de baja y alta fidelidad.
  2. Construir una aplicación web funcional, accesible y adaptable (React + NestJS + SQLite) con gestión de evaluaciones, edición, cuestionario SUS, dashboard filtrable, módulo de comparación antes/después y módulo de IA capaz de generar y exportar el Sprint Backlog en `.md` y `.pdf`.
  3. Validar las mejoras con participantes codificados (`P01–P06`) y pruebas automatizadas, documentando la arquitectura, la trazabilidad integral y el trabajo colaborativo en GitHub.

### 2.2 Modalidad
Grupal (trabajo colaborativo de cuatro integrantes organizado en cuatro sprints incrementales mediante GitHub y entrega final en Moodle).

### 2.3 Tiempo de duración
- **Presenciales:** 16 horas (diagnóstico inicial, revisiones de avance, pilotaje de pruebas y sustentación).
- **No presenciales:** 48 horas (rediseño UX/UI, desarrollo backend/frontend, integración IA, pruebas automatizadas y evidencias durante las semanas 10 a 16).

### 2.4 Instrucciones
Lineamientos aplicados de la Guía de Entrega Final: implementación integral de los módulos de Plan de evaluación, Guía y registro (edición, participante codificado, SUS), Síntesis y hallazgos, Dashboard filtrable, IA (resumen, clasificación, borrador editable y exportación `.md`/PDF), SCRUM y Comparación antes/después; cumplimiento WCAG 2.1 AA; anonimización (`P01–P06`); `.env.example` sin secretos; y repositorio evaluable en `https://github.com/Mauri10G/usability-test-dashboard` (rama `develop`).

### 2.5 Listado de equipos, materiales y recursos
- **Equipos y materiales generales:** Computadores portátiles con Windows 11, Node.js v22.16.0, NestJS 10.4.0, TypeORM 0.3.31, `sql.js` 1.14.2, React 18.3.1, Vite 5.4.2, `jspdf`, `docx`, `sharp`, Google Gemini API, Playwright Core + Google Chrome.
- **TAC empleadas:**
  - ☑ Plataformas educativas (Moodle UTA)
  - ☐ Simuladores y laboratorios virtuales
  - ☑ Aplicaciones educativas (Usability Test Dashboard 2.0)
  - ☐ Recursos audiovisuales
  - ☐ Gamificación
  - ☑ Inteligencia Artificial (Google Gemini + reglas léxicas)
  - **Otros (Especifique):** Git/GitHub, SQLite (`sql.js`), Playwright/Chrome DevTools y verificador de contraste WCAG 2.1.

### 2.6 Actividades por desarrollar
1. **Arquitectura (inicial vs. final):** [`docs/arquitectura.md`](../docs/arquitectura.md)
2. **Diagnóstico heurístico (`dee5f22`, 23 hallazgos):** [`docs/diagnostico-heuristico.md`](../docs/diagnostico-heuristico.md) y capturas en [`docs/evidencia/diagnostico/`](../docs/evidencia/diagnostico/)
3. **Integración IHC y Prototipado SVG:** [`docs/diseno-ux-ihc.md`](../docs/diseno-ux-ihc.md) y [`docs/wireframes/README.md`](../docs/wireframes/README.md)
4. **Gestión SCRUM y Product Backlog:** [`scrum/resumen-scrum.md`](../scrum/resumen-scrum.md) y [`docs/product-backlog.md`](../docs/product-backlog.md)
5. **Implementación Módulos 1–2, Módulo 3 (IA + exportación `.md`/PDF) y Módulo 4 (Comparación HU-03):** código en `backend/` y `frontend/`, evidencia en [`docs/evidencia/sprint-3/`](../docs/evidencia/sprint-3/), [`docs/evidencia/sprint-4/`](../docs/evidencia/sprint-4/) y [`ai/integracion-ia.md`](../ai/integracion-ia.md)
6. **Pruebas automatizadas y trazabilidad:** [`tests/`](../tests/) y [`evidence/trazabilidad.md`](./trazabilidad.md)

### 2.7 Resultados obtenidos
Ver tabla completa de desempeño, cálculo ítem por ítem SUS (`P01–P06`: promedio 30,0 → 86,7, recalculado desde las respuestas transcritas) y limitaciones en [`evaluation/protocolo-y-resultados.md`](../evaluation/protocolo-y-resultados.md). Los porcentajes de éxito y tiempos quedan pendientes de cotejo con las hojas originales de cada sesión.

### 2.8 Habilidades blandas empleadas en la práctica
☑ Liderazgo · ☑ Trabajo en equipo · ☑ Comunicación asertiva · ☑ La empatía · ☑ Pensamiento crítico · ☑ Flexibilidad · ☑ La resolución de conflictos · ☑ Adaptabilidad · ☑ Responsabilidad

### 2.9 Conclusiones
1. El diagnóstico heurístico de Nielsen identificó 23 hallazgos sobre `dee5f22` que fundamentaron las mejoras de IHC. El SUS recalculado desde las respuestas transcritas pasa de 30,0 a 86,7; los resultados de éxito y tiempo deben validarse contra los registros originales antes de atribuir la mejora.
2. La arquitectura React + NestJS + SQLite garantiza persistencia transaccional, edición/comparación de evaluaciones y cobertura automatizada en `tests/`.
3. El módulo de IA ofrece análisis UX con Gemini y respaldo determinista, revisión humana editable y exportación `.md`/PDF.

### 2.10 Recomendaciones
1. Ampliar la muestra de validación con usuarios externos (≥ 15) e incluir pruebas con lectores de pantalla.
2. Reemplazar `synchronize: true` por migraciones versionadas y añadir autenticación en despliegue productivo.
3. Mantener el motor determinista de respaldo y el generador de bocetos para entornos sin cuota de imagen en Gemini.

### 2.11 Referencias bibliográficas
1. J. Brooke, "SUS: A quick and dirty usability scale," en *Usability Evaluation in Industry*, Taylor & Francis, 1996.
2. J. Nielsen, "10 Usability Heuristics for User Interface Design," Nielsen Norman Group, 1994.
3. D. Norman, *The Design of Everyday Things*, Basic Books, 2013.
4. W3C, "Web Content Accessibility Guidelines (WCAG) 2.1," Recommendation, 2018.
5. K. Schwaber y J. Sutherland, *La Guía de Scrum*, Scrum.org, 2020.

### 2.12 Anexos
- **Anexo A:** Integrantes y usuarios GitHub: Carvajal Jaya Juan José (`@juanjose1234456787654`), Chicaiza Chango Eduardo Josue (`@Junior-eng-software`), Guevara López Oscar Mauricio (`@Mauri10G`), López Yantalema Erick Alexander (`@ErickAloy871`).
- **Anexo B:** Arranque y pruebas en [`README.md`](../README.md).
- **Anexo C:** Plantilla [`backend/.env.example`](../backend/.env.example).
- **Anexo D:** Ejemplo de Sprint Backlog exportado en [`ai/ejemplo-sprint-backlog.md`](../ai/ejemplo-sprint-backlog.md).
