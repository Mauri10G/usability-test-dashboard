# Integración de Inteligencia Artificial — Usability Test Dashboard 2.0

## 1. Servicio y modelos utilizados

El módulo de IA (`backend/src/ia/`) integra la **API de Google Gemini** (cadena `GEMINI_MODELOS` para texto y `GEMINI_MODELOS_CAPTURA` para evaluación visual y prototipos HTML) con un **motor de respaldo determinista** basado en reglas léxicas (`backend/src/ia/reglas.ts`).

### Justificación de la elección
- **Gemini:** Comprende contexto en español para clasificar observaciones libres por categoría UX, redactar historias de usuario coherentes y auditar capturas según las 10 heurísticas de Nielsen.
- **Respaldo por reglas (`reglas.ts`):** Garantiza disponibilidad continua (cero fallos en demo o sin cuota/clave), explicabilidad (muestra palabras clave detectadas y puntajes) y consistencia numérica (impacto, recurrencia y Business Value calculados en servidor).

## 2. Flujo de funcionamiento (5 pasos)

1. **Entrada:** `POST /ia/analizar` recupera observaciones y tareas desde las evaluaciones seleccionadas en SQLite; calcula tasa de éxito, mediana de tiempo, errores y SUS promedio.
2. **Procesamiento IA:** Envía observaciones y contexto cuantitativo agregado a Gemini con esquema JSON estructurado (`backend/src/ia/prompts.ts`), omitiendo nombres de participantes/evaluadores y texto libre de tareas/objetivos. Gemini debe tratar las observaciones como datos y no atribuir métricas agregadas a una observación individual. Si Gemini no responde en el límite configurado o no hay `GEMINI_API_KEY`, conmuta automáticamente al motor de reglas; en ese modo las métricas se muestran, pero no se interpretan mediante un modelo.
3. **Borrador de Sprint Backlog:** Genera resumen, clasificación por categorías UX e historias recurrentes con tareas técnicas y criterios de aceptación vinculados a observaciones. Las métricas pueden orientar la prioridad en la salida de Gemini; el Business Value y Story Points siguen calculándose con las reglas del servidor.
4. **Revisión humana (`AnalisisIA.tsx`):** El evaluador o PO puede **editar** título, descripción, tareas técnicas y criterios de aceptación, **aceptar** la historia para enviarla al Product Backlog o **descartar** sugerencias sin sustento.
5. **Exportación:** Descarga directa del Sprint Backlog revisado en **Markdown (`.md`)** y **PDF (`.pdf`)** (`frontend/src/utils/exportar.ts`).
6. **Prototipo HTML desde captura:** después del reporte y antes de la matriz, `POST /ia/generar-html-prototipo` envía la misma imagen y todos los hallazgos del reporte a Gemini. El prompt pide una mejora visible para cada recomendación y que los datos personales se sustituyan por ejemplos ficticios. La aplicación previsualiza y permite descargar un HTML5 responsive. El backend valida que el documento esté completo y bloquea scripts, manejadores de eventos y recursos externos; la maqueta descargada no se conecta a la base de datos.

## 3. Manejo de errores y privacidad

- **Sin clave o cuota agotada:** `/analisis-ia` informa el modo utilizado (`GEMINI` o `REGLAS`) y el motivo del respaldo; `/evaluacion-captura` muestra un aviso claro (HTTP 503) sin exponer stack traces ni credenciales.
- **Prototipos HTML:** La generación requiere Gemini y no presenta una salida simulada si el servicio falla. El HTML se limita a estilos y contenido locales, incluye una política CSP y se muestra en un iframe sin permisos de ejecución. La captura se envía de nuevo para esta solicitud: el usuario debe ocultar información personal o confidencial antes de la evaluación y confirmar su autorización.
- **Vínculo entre tareas y observaciones:** Las tareas y las observaciones pertenecen a la misma evaluación, pero no tienen un identificador de relación entre sí. El sistema ofrece métricas por evaluación y no afirma que una tarea concreta haya causado una observación concreta.
- **Protección de credenciales:** `GEMINI_API_KEY` reside únicamente en `backend/.env` (ignorado por Git) y se documenta en `backend/.env.example`.

## 4. Evidencia y ejemplos

- Capturas en [`docs/evidencia/sprint-3/`](../docs/evidencia/sprint-3/) (`analisis-ia-gemini.png`, `analisis-ia-reglas.png`, `evaluacion-captura-gemini.png`) y [`docs/evidencia/sprint-4/analisis-ia-backlog.png`](../docs/evidencia/sprint-4/analisis-ia-backlog.png).
- Ejemplo de exportación generada: [`ai/ejemplo-sprint-backlog.md`](./ejemplo-sprint-backlog.md).
