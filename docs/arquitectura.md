# Arquitectura del Sistema — Usability Test Dashboard 2.0

## 1. Visión general

**Usability Test Dashboard 2.0** es una aplicación web cliente-servidor diseñada para registrar pruebas de usabilidad, visualizar métricas filtrables, comparar versiones (antes/después), analizar observaciones con inteligencia artificial y gestionar la mejora continua mediante SCRUM.

## 2. Componentes principales

```mermaid
flowchart LR
  U["Evaluador / Equipo UX"] --> FE["Frontend React + Vite (Puerto 5173)"]
  FE -->|"REST JSON / multipart"| BE["Backend NestJS (Puerto 3000)"]
  BE -->|"TypeORM"| DB[("SQLite (sql.js)\nbackend/data/usability.sqlite")]
  BE -->|"HTTPS (GEMINI_API_KEY)"| GEM["Google Gemini API"]
  BE -->|"Fallback determinista"| REG["Motor de reglas UX"]
```

### 2.1 Frontend (`frontend/`)
- **Tecnologías:** React 18, TypeScript, React Router DOM 6, Vite 5, `jspdf`.
- **Rutas y módulos:**
  - `/` (`Dashboard.tsx`): KPIs (pruebas, tasa de éxito, tiempo promedio, observaciones, SUS promedio), filtros por pantalla/evaluador/fechas, barras de severidad, problemas frecuentes y últimas pruebas.
  - `/comparacion` (`Comparacion.tsx`): Módulo 4 (HU-03). Compara lado a lado pruebas iniciales (Antes) y finales (Después) con deltas de tasa de éxito, tiempo, errores y SUS.
  - `/registrar` y `/pruebas/:id/editar` (`Formulario.tsx`): Registro y edición (HU-01, HU-09, HU-13) con validación accesible, resumen de errores enfocable, plan de evaluación, participante codificado y cuestionario SUS de 10 ítems.
  - `/pruebas/:id` (`PruebaDetalle.tsx`): Consulta, edición y eliminación en cascada.
  - `/analisis-ia` (`AnalisisIA.tsx`): Módulo 3 (HU-04, HU-05). Clasificación UX, borrador editable de Sprint Backlog con revisión humana (aceptar, editar, descartar), tareas técnicas, vínculo con hallazgos y exportación a `.md` y `.pdf`.
  - `/evaluacion-captura` (`EvaluacionCaptura.tsx`): Evaluación heurística asistida de capturas, prototipo HTML basado en los hallazgos y matriz `.docx`.
  - `/backlog`, `/tablero`, `/retrospectiva`: Módulo 5 SCRUM (HU-06, HU-07, HU-08) con exportación `.md` y `.pdf`.

### 2.2 Backend (`backend/`)
- **Tecnologías:** NestJS 10, TypeORM 0.3, `sql.js` (SQLite en WebAssembly), `class-validator`, `docx`.
- **Módulos:**
  - `evaluaciones`: CRUD completo (`POST`, `GET`, `PATCH`, `DELETE`), cálculo automático del puntaje SUS (escala 0–100) y validación en español.
  - `dashboard`: Cálculo de métricas filtradas (`GET /dashboard/metrics`) y comparativa antes/después (`GET /dashboard/comparar`).
  - `ia`: Orquestación con Gemini (`GEMINI_API_KEY`), fallback de análisis a reglas de palabras clave (`reglas.ts`), evaluación heurística de capturas y generación de prototipos HTML accesibles.
  - `scrum`: Gestión de historias de usuario (`HistoriasService`) con cálculo de Cociente de Decisión (`BV / SP`) y retrospectivas.

## 3. Flujo de datos y persistencia

1. El frontend consume la API REST definida en `frontend/src/api.ts` (`VITE_API_URL`, por defecto `http://localhost:3000`).
2. `ValidationPipe` global en `backend/src/main.ts` valida y transforma los DTOs con mensajes en español.
3. TypeORM persiste las entidades (`pruebas`, `tareas`, `observaciones`, `historias_usuario`, `retrospectivas`, `evaluaciones_captura`) en `backend/data/usability.sqlite` mediante `autoSave: true`.
4. Las eliminaciones y ediciones de pruebas ejecutan transacciones explícitas para mantener integridad referencial.

## 4. Privacidad y manejo de errores

- **Anonimización:** Las pruebas admiten códigos de participante (`P01`, `P02`, etc.) y el módulo de IA envía observaciones junto con métricas agregadas de tareas y SUS; omite nombres de evaluadores/participantes y textos libres de objetivos/tareas. Las observaciones deben anonimizarse antes de registrarlas. En `/evaluacion-captura`, el usuario debe confirmar que la imagen está anonimizada antes de enviarla a Gemini; esa imagen también se vuelve a enviar al generar el prototipo HTML.
- **Credenciales:** La clave `GEMINI_API_KEY` se configura exclusivamente en `backend/.env` (excluido por `.gitignore`, con plantilla en `backend/.env.example`).
- **Tolerancia a fallos:** Si Gemini no está configurado, excede el tiempo límite o devuelve error HTTP, `ia.service.ts` conmuta automáticamente al motor de reglas local e informa el modo utilizado al usuario. Si el backend no responde, `api.ts` muestra un mensaje claro en español indicando cómo iniciar el servidor.
