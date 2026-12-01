# Sprint Backlog asistido por IA (Ejemplo exportado)

- **Generado:** 2026-11-30
- **Origen:** Módulo `/analisis-ia` (Usability Test Dashboard 2.0)
- **Total de historias incluidas:** 3

## Resumen de evaluación

Se analizaron las observaciones registradas en las sesiones iniciales (`P01–P03`). Los problemas recurrentes se concentran en **formularios** (falta de resumen de errores y mensajes técnicos en inglés), **navegación/accesibilidad** (bajo contraste y falta de foco visible) y **visualización** (ausencia de filtros en el dashboard y tareas con 0 errores en problemas frecuentes).

## Historias de usuario y trazabilidad

| Código | Historia | BV | SP | Cociente | Decisión |
|---|---|---:|---:|---:|---|
| HU-11 | Recibir mensajes de error claros y en español, y saber qué hacer cuando el sistema no responde | 6 | 2 | 3.00 | aceptada |
| HU-09 | Formulario más claro y con validación para evitar errores al registrar resultados | 8 | 3 | 2.67 | editada |
| HU-14 | Filtrar el dashboard por pantalla evaluada, evaluador y fecha | 6 | 5 | 1.20 | aceptada |

### HU-11 · Recibir mensajes de error claros y en español, y saber qué hacer cuando el sistema no responde

- **Hallazgo / evidencia vinculada:** Los mensajes de error del servidor salen en inglés y con formato técnico (Formulario); Failed to fetch con el backend apagado.
- **Revisión humana:** aceptada
- **Prioridad:** BV 6 / SP 2

**Tareas técnicas:**
- [x] Personalizar `ValidationPipe` en `backend/src/main.ts` con mensajes en español.
- [x] Traducir errores de red en `frontend/src/api.ts` mediante `ErrorApi`.

**Criterios de aceptación:**
- Todos los errores de validación y red se muestran en español con acciones claras.

### HU-09 · Formulario más claro y con validación para evitar errores al registrar resultados

- **Hallazgo / evidencia vinculada:** El formulario no muestra qué campo tiene error cuando falta un dato obligatorio (Formulario); La casilla de éxito viene marcada por defecto.
- **Revisión humana:** editada
- **Prioridad:** BV 8 / SP 3

**Tareas técnicas:**
- [x] Agregar resumen de errores enfocable con enlaces directos al primer campo inválido.
- [x] Reemplazar checkbox marcado por defecto por radio buttons sin selección inicial.

**Criterios de aceptación:**
- El foco se mueve al resumen de errores al fallar la validación y cada enlace enfoca su campo.

### HU-14 · Filtrar el dashboard por pantalla evaluada, evaluador y fecha

- **Hallazgo / evidencia vinculada:** No existen filtros para separar pruebas por pantalla o fecha en el dashboard (Dashboard).
- **Revisión humana:** aceptada
- **Prioridad:** BV 6 / SP 5

**Tareas técnicas:**
- [x] Implementar parámetros `pantalla`, `evaluador`, `desde`, `hasta` en `GET /dashboard/metrics`.
- [x] Agregar barra de filtros reactiva en `Dashboard.tsx`.

**Criterios de aceptación:**
- Los filtros actualizan KPIs, severidad y tablas sin recargar la página.
