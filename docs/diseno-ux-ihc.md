# Integración de Aprendizajes de IHC — Diseño UX/UI y Accesibilidad

## 1. Usabilidad y Accesibilidad (POUR y WCAG 2.1 AA)

| Principio POUR | Criterio WCAG aplicado | Evidencia en Usability Test Dashboard 2.0 |
|---|---|---|
| **Perceptible** | 1.4.3 Contraste mínimo (≥ 4.5:1 texto normal, ≥ 3:1 bordes UI) | Tokens en `styles.css`: errores en `#b91c1c` (6.5:1), texto secundario `#4b5563`, bordes de campo `#868e9c` (3.3:1). |
| **Operable** | 2.1.1 Teclado · 2.4.1 Evitar bloques · 2.4.7 Foco visible | Enlace `Saltar al contenido` (`.skip-link`), foco visible de `3px` en todos los controles, tablero Kanban operable por botones y teclado, enlaces de resumen de errores enfocables. |
| **Comprensible** | 3.3.1 Identificación de errores · 3.3.2 Etiquetas o instrucciones | Mensajes de validación en español con tildes, resumen de errores superior con enlaces directos al campo, ayudas contextuales en severidad y campos numéricos vacíos por defecto. |
| **Robusto** | 4.1.2 Nombre, función, valor · 4.1.3 Mensajes de estado | Uso de `<label for>`, `<fieldset>/<legend>`, `aria-invalid`, `aria-describedby`, `role="alert"` y `role="status"` / `aria-live="polite"`. |

## 2. Factor Humano, Carga Cognitiva y Leyes de Gestalt

- **Carga cognitiva (Ley de Miller y divulgación progresiva):** El formulario agrupa los datos en secciones numeradas (1. Datos generales, 2. Tareas, 3. Observaciones, 4. Cuestionario SUS) y utiliza paneles desplegables (`<details>`) para el Plan de evaluación y el cuestionario SUS opcional, evitando sobrecargar la vista inicial.
- **Modelos mentales y prevención de errores (Norman):**
  - Se eliminó el valor por defecto en el resultado de la tarea (*Completó* / *No completó*) para evitar falsos positivos accidentales (H5-1).
  - Los campos numéricos inician vacíos con `placeholder` ilustrativo en lugar de `0` (H5-2).
  - Las acciones destructivas (*Eliminar prueba*, *Eliminar historia*, *Descartar*) requieren confirmación explícita o permiten restauración.
- **Principios de Gestalt:**
  - *Proximidad y región común:* Cada tarea y cada observación se encierran en tarjetas/recuadros (`fieldset`) que agrupan visualmente sus controles relacionados.
  - *Similitud:* Badges de severidad (`Alta` rojo, `Media` ámbar, `Baja` verde/neutro) y badges de delta en Comparación (`+` mejora en verde, retroceso en rojo) mantienen codificación consistente en todo el sistema.
- **Metáforas y retroalimentación:** Tablero Kanban por columnas (*Por hacer*, *En progreso*, *Hecho*), marca de última actualización (`Actualizado hace...`) y spinners con estado legible durante llamadas a Gemini.

## 3. Emoción, UX y Perfil de Usuarios

- **Perfil primario:** Evaluadores de usabilidad y estudiantes/docentes de IHC que registran sesiones en vivo y necesitan resultados rápidos sin fricción.
- **Perfil secundario:** Product Owner y equipo de desarrollo SCRUM que priorizan hallazgos y planifican sprints.
- **Curva emocional:**
  - *Versión inicial (`dee5f22`):* Frustración alta al enviar el formulario sin feedback visible (H1-1), confusión por mensajes técnicos en inglés (H4-1) e incertidumbre al no poder filtrar ni editar pruebas (H3-1, H7-1).
  - *Versión final (2.0):* Confianza y control mediante validación inmediata, diseño limpio, exportación directa del Sprint Backlog en `.md`/`.pdf` y verificación objetiva en el módulo de Comparación.

## 4. Correspondencia Prototipo — Software Funcional

- Los wireframes de baja y alta fidelidad (`docs/wireframes/`) se implementaron respetando la jerarquía de KPIs del Dashboard, la estructura de tarjetas del Formulario y las columnas del Tablero SCRUM, adaptándose de forma responsive a escritorio (`1280px`) y móvil (`390px`).
