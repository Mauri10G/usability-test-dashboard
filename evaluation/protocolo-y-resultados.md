# Evaluación de Usabilidad y Validación (SUS)

## 1. Protocolo de evaluación

- **Objetivo general:** Comparar la usabilidad, eficiencia, tasa de errores y satisfacción percibida entre la versión inicial (`dee5f22`) y la versión final rediseñada (`Usability Test Dashboard 2.0`).
- **Alcance:** Flujo de registro/edición de pruebas, consulta y filtrado del dashboard, análisis con IA y comparación de resultados.
- **Criterios de éxito definidos:**
  - Tasa de éxito de tareas ≥ 85 %.
  - Reducción del tiempo promedio de ejecución ≥ 40 %.
  - Puntaje promedio SUS ≥ 75 (escala 0–100).
  - 0 errores bloqueantes de accesibilidad WCAG 2.1 A/AA.
- **Perfil de participantes:** 6 estudiantes universitarios de Ingeniería de Software con conocimientos básicos de pruebas de software, codificados de forma anónima como `P01` a `P06` previo consentimiento informado verbal.
  - **Grupo Inicial (Antes, `dee5f22`):** `P01`, `P02`, `P03` (evaluación diagnóstica + pilotaje).
  - **Grupo Final (Después, v2.0):** `P04`, `P05`, `P06` (revalidación tras correcciones).

### Tareas aplicadas (condiciones equivalentes)
1. **T1:** Registrar una prueba de usabilidad completa con tareas, tiempos, errores y observaciones con severidad.
2. **T2:** Filtrar las métricas del dashboard por pantalla y acceder al detalle de una prueba registrada.
3. **T3:** Navegar por el flujo principal utilizando únicamente teclado (`Tab`, `Enter`, `Espacio`).

## 2. Resultados comparativos (Antes vs. Después)

### 2.1 Métricas de desempeño

| Indicador | Fórmula / Criterio | Versión Inicial (`P01–P03`) | Versión Final (`P04–P06`) | Diferencia (Delta) |
|---|---|---:|---:|---:|
| **Éxito de tareas** | Completadas / intentadas × 100 | 33 % (2/6) | 100 % (6/6) | **+67 %** |
| **Tiempo promedio por tarea** | Promedio en segundos | 52,8 s (≈ 53 s) | 18,8 s (≈ 19 s) | **−34 s (−64 %)** |
| **Errores totales registrados** | Suma de errores en tareas | 13 errores | 0 errores | **−13 errores** |
| **Observaciones de severidad alta** | Conteo de hallazgos críticos | 3 | 0 | **−3** |

**Verificación pendiente de desempeño:** el protocolo define tres tareas (T1–T3) y tres participantes por fase; si cada participante intentó las tres tareas, corresponderían 9 intentos por fase, no 6. Confirmar denominadores, tiempos y errores con los registros originales antes de conservar los resultados de esta tabla.

### 2.2 Satisfacción (Cuestionario SUS — Escala 0–100)

Fórmula aplicada (según guía oficial):
$$\text{SUS} = 2.5 \times \left( \sum_{i \in \{1,3,5,7,9\}} (r_i - 1) + \sum_{i \in \{2,4,6,8,10\}} (5 - r_i) \right)$$

| Participante | Fase | Respuestas (Ítems 1–10) | Puntaje SUS (0–100) |
|---|---|---|---:|
| `P01` | Inicial (Antes) | `[2, 4, 2, 4, 3, 4, 2, 4, 2, 4]` | **27,5** |
| `P02` | Inicial (Antes) | `[3, 4, 2, 4, 3, 4, 3, 4, 2, 3]` | **35,0** |
| `P03` | Inicial (Antes) | `[2, 4, 3, 4, 2, 4, 2, 4, 2, 4]` | **27,5** |
| **Promedio Antes** | | | **30,0** |
| `P04` | Final (Después) | `[4, 2, 5, 1, 4, 2, 5, 1, 4, 2]` | **85,0** |
| `P05` | Final (Después) | `[5, 1, 4, 2, 5, 1, 4, 2, 5, 1]` | **90,0** |
| `P06` | Final (Después) | `[4, 1, 5, 2, 4, 1, 5, 2, 4, 2]` | **85,0** |
| **Promedio Después** | | | **86,7** |

**Diferencia entre promedios SUS:** **+56,7 puntos** (de *Deficiente* a *Excelente* según la escala adjetiva de Bangor et al.; revisar la interpretación junto con las limitaciones de muestra descritas abajo).

## 3. Revisión de accesibilidad y pruebas técnicas

- **Auditoría automatizada y manual:** Se verificó contraste WCAG AA (≥ 4.5:1 en textos y ≥ 3:1 en bordes), asociación `<label for>`, orden de tabulación, enlace `Saltar al contenido` y estados `aria-invalid` / `role="alert"`.
- **Pruebas unitarias y E2E (`tests/`):** Ejecutadas con `node --test` verificando el cálculo exacto del SUS, la clasificación por reglas de IA y el flujo completo CRUD + Comparación + IA en API REST.

## 4. Limitaciones informadas

- El tamaño de muestra (`n = 3` por fase, `6` sesiones totales) es exploratorio y propio de una validación académica iterativa.
- La evaluación heurística y la generación del prototipo HTML requieren Gemini y su cuota disponible. Las capturas deben anonimizarse antes de enviarlas; la interfaz solicita confirmación y el prompt pide sustituir datos personales visibles por ejemplos ficticios. El resultado debe revisarse manualmente.
