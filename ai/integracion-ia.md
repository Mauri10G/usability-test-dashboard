# Integración de Inteligencia Artificial — Usability Test Dashboard 2.0

## 1. Servicio y modelos utilizados

El módulo de IA (`backend/src/ia/`) integra la **API de Google Gemini** (`gemini-3.5-flash-lite` / cadena `GEMINI_MODELOS` para texto y `GEMINI_MODELOS_CAPTURA` para evaluación visual) con un **motor de respaldo determinista** basado en reglas léxicas (`backend/src/ia/reglas.ts`) y un **generador automático de bocetos** (`backend/src/ia/boceto/`).

### Justificación de la elección
- **Gemini:** Comprende contexto en español para clasificar observaciones libres por categoría UX, redactar historias de usuario coherentes y auditar capturas según las 10 heurísticas de Nielsen.
- **Respaldo por reglas (`reglas.ts`):** Garantiza disponibilidad continua (cero fallos en demo o sin cuota/clave), explicabilidad (muestra palabras clave detectadas y puntajes) y consistencia numérica (impacto, recurrencia y Business Value calculados en servidor).

## 2. Flujo de funcionamiento (5 pasos)

1. **Entrada:** `POST /ia/analizar` recupera las observaciones, severidades, pantallas e identificadores de prueba desde SQLite.
2. **Procesamiento IA:** Envía los datos **anonimizados** (sin nombres de evaluadores ni participantes) a Gemini con esquema JSON estructurado (`backend/src/ia/prompts.ts`). Si Gemini no responde en el límite configurado o no hay `GEMINI_API_KEY`, conmuta automáticamente al motor de reglas.
3. **Borrador de Sprint Backlog:** Genera resumen ejecutivo, clasificación por 7 categorías UX (`navegacion`, `formularios`, `accesibilidad`, `rendimiento`, `retroalimentacion`, `contenido`, `visualizacion`) e historias sugeridas con tareas técnicas, criterios de aceptación y vínculo con las observaciones que las originaron.
4. **Revisión humana (`AnalisisIA.tsx`):** El evaluador o PO puede **editar** título, descripción, tareas técnicas y criterios de aceptación, **aceptar** la historia para enviarla al Product Backlog o **descartar** sugerencias sin sustento.
5. **Exportación:** Descarga directa del Sprint Backlog revisado en **Markdown (`.md`)** y **PDF (`.pdf`)** (`frontend/src/utils/exportar.ts`).

## 3. Manejo de errores y privacidad

- **Sin clave o cuota agotada:** `/analisis-ia` informa el modo utilizado (`GEMINI` o `REGLAS`) y el motivo del respaldo; `/evaluacion-captura` muestra un aviso claro (HTTP 503) sin exponer stack traces ni credenciales.
- **Protección de credenciales:** `GEMINI_API_KEY` reside únicamente en `backend/.env` (ignorado por Git) y se documenta en `backend/.env.example`.

## 4. Evidencia y ejemplos

- Capturas en [`docs/evidencia/sprint-3/`](../docs/evidencia/sprint-3/) (`analisis-ia-gemini.png`, `analisis-ia-reglas.png`, `evaluacion-captura-gemini.png`, `prototipo-boceto-dashboard-3d.png`) y [`docs/evidencia/sprint-4/analisis-ia-backlog.png`](../docs/evidencia/sprint-4/analisis-ia-backlog.png).
- Ejemplo de exportación generada: [`ai/ejemplo-sprint-backlog.md`](./ejemplo-sprint-backlog.md).
