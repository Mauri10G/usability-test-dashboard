# Usability Test Dashboard 2.0

Aplicación web para registrar pruebas de usabilidad, visualizar métricas filtrables, comparar versiones (antes/después), analizar hallazgos con inteligencia artificial y gestionar la mejora continua con SCRUM.

Modulos incluidos:
1. **Evaluaciones de usabilidad (`evaluaciones`)**: registro y edición (`PATCH /evaluaciones/:id`), plan de evaluación, participante codificado, tareas, observaciones y cuestionario SUS (0–100). (HU-01, HU-09, HU-13)
2. **Dashboard de resultados (`dashboard`)**: métricas filtrables por pantalla, evaluador y fechas, SUS promedio, severidad y problemas frecuentes. (HU-02, HU-14)
3. **IA para análisis UX y Sprint Backlog (`ia`)**: clasificación de observaciones con Gemini (y respaldo por reglas), métricas de tareas/SUS como contexto, revisión humana editable, exportación a `.md` y `.pdf`, evaluación heurística de capturas y generación de prototipos HTML basados en sus hallazgos. (HU-04, HU-05)
4. **Comparación antes y después (`comparacion`)**: contraste lado a lado de métricas de éxito, tiempo, errores, severidad y puntaje SUS. (HU-03)
5. **SCRUM (`scrum`)**: Product Backlog priorizado por Cociente de Decisión con exportación `.md`/`.pdf`, tablero Kanban y retrospectivas. (HU-06, HU-07, HU-08)

## Estructura del repositorio

- `backend/` — API NestJS + TypeORM + SQLite (`sql.js`), organizada en cuatro módulos: evaluaciones, dashboard, IA y SCRUM.
- `frontend/` — App React + TypeScript + Vite (`jspdf`)
- `tests/` — Pruebas unitarias y E2E (`node --test`)
- `docs/` — Diagnóstico heurístico, arquitectura, diseño UX/IHC, wireframes y capturas (`diagnostico/`, `sprint-3/`, `sprint-4/`)
- `evaluation/` — Protocolo de evaluación de usabilidad, SUS y resultados comparativos
- `ai/` — Documentación de integración IA y ejemplo de Sprint Backlog exportado
- `scrum/` — Resumen de sprints, roles y retrospectivas
- `evidence/` — Matriz de trazabilidad e informe final del proyecto

## Que trae

- `backend/` — API en NestJS con tres modulos:
  - `evaluaciones`: registra una prueba de usabilidad completa, con sus
    tareas, tiempos, exito o fracaso, errores y observaciones. HU-01.
  - `dashboard`: calcula metricas a partir de las pruebas registradas:
    tasa de exito, observaciones por severidad, problemas mas frecuentes
    (la misma tarea agrupada entre pruebas), tiempo promedio. Se puede
    filtrar por pantalla, evaluador y fechas. HU-02, HU-14.
  - `ia`: modulo 3. Lee observaciones y métricas agregadas de tareas (éxito,
    mediana de tiempo, errores y SUS) y devuelve un resumen, la clasificación
    UX y un borrador de historia con tareas técnicas y criterios de aceptación
    para problemas recurrentes. El contexto enviado a Gemini omite nombres de
    evaluadores y participantes. HU-04, HU-05. Ver "Como funciona el analisis con IA".
  - `scrum`: Product Backlog (HU-06), tablero Kanban (HU-07) y
    retrospectivas (HU-08). CRUD completo, ver endpoints abajo.
  - Los datos se guardan en una base de datos **SQLite** con TypeORM, en
    `backend/data/usability.sqlite`. El archivo se crea solo la primera vez
    que arranca el backend. Se puede cambiar la ruta con la variable
    `DB_PATH`.
- `frontend/` — App en React con estas rutas funcionales:
  - `/` Dashboard de resultados, consume `GET /dashboard/metrics`. Sigue
    el mockup de alta fidelidad: filtros, hora de actualizacion, leyenda
    de severidad, problemas mas frecuentes y fecha en las ultimas pruebas.
  - `/registrar` Formulario de evaluacion, consume `POST /evaluaciones`.
    HU-09. Resumen de errores enfocable con enlaces a cada campo,
    etiquetas asociadas, ayudas, resultado sin valor por defecto y
    contraste WCAG AA.
  - `/pruebas/:id` Detalle de una prueba, con opcion de eliminarla.
  - `/pruebas/:id/editar` Edición de una prueba registrada.
  - `/analisis-ia` Analisis UX con IA, consume `POST /ia/analizar`. Permite
    agregar al backlog las historias sugeridas.
  - `/evaluacion-captura` Evalúa capturas, genera un prototipo HTML con los hallazgos y permite descargar la matriz en Word.
  - `/comparacion` Compara resultados iniciales y finales, incluidos SUS.
  - `/backlog` Product Backlog priorizado por Cociente de Decision.
  - `/tablero` Tablero Kanban: Por hacer, En progreso, Hecho.
  - `/retrospectiva` Registro e historial de retrospectivas.
- `docs/` — Entregables de diseno y planificacion:
  - [Diagnostico heuristico](docs/diagnostico-heuristico.md) (Nielsen, con severidad).
  - [Product Backlog](docs/product-backlog.md) (mismo formato que el Excel).
  - [Wireframes](docs/wireframes/README.md) de baja y alta fidelidad.
  - [Deuda tecnica](docs/deuda-tecnica.md) revisada al inicio del Sprint 3.
  - [Evidencia del Sprint 3](docs/evidencia/sprint-3/) (capturas).

## Como correrlo en tu computador

### 1. Backend

```
cd backend
npm install
npm run start:dev
```

Queda escuchando en `http://localhost:3000`.

#### Clave de Gemini (modulo de IA)

Copia `backend/.env.example` como `backend/.env` y pon la clave de Google
AI Studio:

```
GEMINI_API_KEY=tu_clave
```

`backend/.env` esta en el `.gitignore`: la clave no se sube al repositorio.
Sin clave el sistema sigue funcionando: el analisis de observaciones usa
las reglas por palabras clave y la evaluacion de capturas avisa que
necesita la clave. Al cambiar el `.env` hay que reiniciar el backend.

#### Pruebas

Desde `backend/`, ejecuta `npm test` para compilar y correr las pruebas
unitarias. Para la prueba E2E del API, inicia el backend en otra terminal y
ejecuta `npm run test:e2e`; esta prueba crea y elimina evaluaciones de ejemplo.

#### Datos iniciales y correcciones

Opcional: para cargar en la base de datos el backlog (HU-01 a HU-14),
**con el backend detenido**, dentro de `backend/`:

```
npm run seed
```

Para aplicar las correcciones de datos del Sprint 3 (nombres de personas
en formato "Nombre Apellido" y borrado de la prueba de ensayo), tambien con
el backend detenido:

```
npm run db:corregir
```

Se puede correr varias veces, no duplica historias. Si el backend esta
encendido, el seed se niega a correr: con sql.js cada proceso tiene su
propia copia de la base en memoria y el ultimo en guardar borraria los
cambios del otro. Por la misma razon no se pueden levantar dos backends
sobre el mismo archivo.

Cada registro, cambio o eliminacion que llega por la API se escribe al
archivo en el momento (opcion `autoSave` de TypeORM).

La base de datos usa `sql.js` (SQLite compilado a WebAssembly), asi que
`npm install` no necesita compilar nada ni aprobar scripts de instalacion.
Para empezar con la base vacia, se detiene el backend y se borra la
carpeta `backend/data/`.

### 2. Frontend

En otra terminal:

```
cd frontend
npm install
npm run dev
```

Queda escuchando en `http://localhost:5173`. Abre esa direccion en el
navegador.

Si el backend corre en otro puerto o en otra maquina, crea un archivo
`.env` dentro de `frontend/` con:

```
VITE_API_URL=http://localhost:3000
```

## Endpoints

| Metodo | Ruta | Que hace |
|---|---|---|
| POST | `/evaluaciones` | Registra una prueba |
| GET | `/evaluaciones` | Lista las pruebas, la mas reciente primero |
| GET | `/evaluaciones/:id` | Una prueba |
| DELETE | `/evaluaciones/:id` | Elimina una prueba con sus tareas y observaciones |
| GET | `/dashboard/metrics` | Metricas del dashboard. Filtros opcionales: `?pantalla=`, `?evaluador=`, `?desde=AAAA-MM-DD`, `?hasta=AAAA-MM-DD` |
| GET | `/ia/estado` | Si Gemini esta configurado y que modelos usa (nunca devuelve la clave) |
| POST | `/ia/analizar` | Analisis UX de las observaciones, con Gemini o con reglas de respaldo. Cuerpo opcional: `{ "pantallaEvaluada": "Formulario" }` o `{ "pruebaIds": ["..."] }` |
| POST | `/ia/evaluar-captura` | Evaluacion heuristica (10 heuristicas de Nielsen) de una captura con Gemini. `multipart/form-data` con la imagen en el campo `imagen` (PNG, JPG o WebP, hasta 8 MB). Devuelve un `id` y guarda el reporte (no la imagen) en la tabla `evaluaciones_captura` |
| GET | `/ia/matriz/:id` | Matriz de esa evaluacion en Word (`.docx`, A4 horizontal): resumen por severidad y una fila por hallazgo con Heuristica, Severidad, Problema, Donde y Recomendacion |
| POST | `/ia/generar-html-prototipo` | Genera un documento HTML/CSS independiente a partir de la captura y todos sus hallazgos. Recibe `multipart/form-data` con `imagen` y `hallazgos`; requiere Gemini y rechaza scripts y recursos externos |
| GET | `/scrum/historias` | Backlog priorizado. Filtros: `?sprint=2`, `?sprint=backlog`, `?estado=en_progreso` |
| GET | `/scrum/historias/:id` | Una historia |
| POST | `/scrum/historias` | Crea una historia |
| PATCH | `/scrum/historias/:id` | Edita una historia (`sprint: null` la regresa al backlog) |
| PATCH | `/scrum/historias/:id/estado` | Cambia el estado: `por_hacer`, `en_progreso`, `hecho` |
| DELETE | `/scrum/historias/:id` | Elimina una historia |
| GET | `/scrum/retrospectivas` | Lista las retrospectivas, la del sprint mas reciente primero |
| GET | `/scrum/retrospectivas/:id` | Una retrospectiva |
| POST | `/scrum/retrospectivas` | Crea una retrospectiva |
| PATCH | `/scrum/retrospectivas/:id` | Edita una retrospectiva |
| DELETE | `/scrum/retrospectivas/:id` | Elimina una retrospectiva |

## Como funciona el analisis con IA

### `POST /ia/analizar`

Primero se intenta con la **API de Gemini**; si no hay clave, si Gemini
tarda demasiado o responde con error, se usan las **reglas por palabras
clave**. Asi la demo nunca se queda sin resultado. La consola del backend
dice que modo se uso en cada respuesta:

```
[IA] POST /ia/analizar -> modo GEMINI (gemini-3.5-flash-lite, 5.5 s, 10 observaciones, 3 historias)
[IA] POST /ia/analizar -> modo REGLAS (respaldo: GEMINI_API_KEY no esta configurada)
```

y la pantalla `/analisis-ia` lo muestra junto al resumen.

- **Con Gemini**: Gemini clasifica cada observacion en una categoria UX con
  una justificacion, describe los patrones que se repiten y redacta el
  texto de las historias sugeridas. Las cifras (impacto, recurrencia,
  Business Value y codigo de la historia) las calcula el servidor con las
  mismas formulas del modo de reglas, para que el resumen no contradiga
  las tablas.
- Se prueban varios modelos en orden (`GEMINI_MODELOS`); si uno devuelve
  HTTP 503 por alta demanda o no responde en 15 s, se pasa al siguiente.
  El tope total es 45 s antes de caer a las reglas.
- Se envían las observaciones, su severidad, la pantalla, ids técnicos de
  prueba y métricas numéricas agregadas de cada evaluación (tareas exitosas y
  fallidas, mediana de tiempo, errores y SUS). No se envían nombres de
  evaluadores o participantes ni los textos libres de objetivos o tareas.
  Revisa y anonimiza las observaciones antes de registrarlas: también son
  contenido libre y se envían al proveedor de IA.

### Reglas de respaldo

Es un clasificador por reglas, sin modelo entrenado, para que cada
resultado se pueda explicar.

1. Cada observacion se normaliza (minusculas, sin tildes) y se buscan las
   palabras clave de cada categoria en `backend/src/ia/reglas.ts`. Las
   palabras fuertes suman 1 punto y las debiles (como "boton" o "pantalla",
   que aparecen en muchos contextos) suman 0,5. Gana la categoria con mas
   puntos; si ninguna coincide, queda en "Otros".
2. El impacto de una categoria es la suma de las severidades de sus
   observaciones (alta 3, media 2, baja 1).
3. Una categoria es un problema recurrente si aparece en 2 o mas pruebas
   distintas, o si tiene 2 o mas observaciones de severidad alta. Para
   cada una se sugiere una historia de usuario con Business Value
   = 2 × severidad promedio + pruebas afectadas (maximo 10), Story Points
   segun la categoria, criterios de aceptacion y la evidencia que la
   origino.
4. El resumen se arma con plantillas a partir de esos numeros.

La pantalla `/analisis-ia` muestra las palabras que disparo cada
clasificacion (o la justificacion de Gemini) y la tabla completa de reglas.

### `POST /ia/evaluar-captura`

Envia la imagen a Gemini con un prompt que aplica las 10 heuristicas de
Nielsen con la escala de severidad 0 a 4 de
[`docs/diagnostico-heuristico.md`](docs/diagnostico-heuristico.md). Por
cada hallazgo devuelve la heuristica, la severidad, el problema visible,
donde esta en la pantalla y una recomendacion. El servidor descarta los de
severidad 0 y agrupa por heuristica, de mayor a menor severidad. Usa una
cadena de modelos propia (`GEMINI_MODELOS_CAPTURA`) que prioriza calidad:
con los modelos "lite" salian muchos menos hallazgos. Esta funcion no tiene
respaldo por reglas (hace falta un modelo que vea la imagen); sin clave
responde 503 con un mensaje claro.

La pantalla `/evaluacion-captura` permite elegir o pegar (Ctrl+V) la
imagen, muestra el progreso mientras Gemini responde y permite copiar el
reporte como tabla Markdown con el formato del diagnostico. **Revisa los
hallazgos antes de usarlos**: en las pruebas Gemini tambien reporto
problemas que no existen (por ejemplo, que fechas de 2026 "estan en el
futuro").

### Prototipo HTML desde los hallazgos

Después del reporte de Gemini, **Generar HTML con estos hallazgos** envía la
misma captura y todos los hallazgos del reporte a
`POST /ia/generar-html-prototipo`. El HTML aparece antes de la matriz
heurística, se puede previsualizar y descargar. Gemini debe convertir cada
recomendación en una mejora visible y producir una página completa y adaptable;
la maqueta es independiente y sus controles no guardan datos ni se conectan
con la aplicación. La matriz Word se descarga desde `GET /ia/matriz/:id`.

La generación de imágenes y el boceto automático fueron retirados porque
producían resultados genéricos y dependían de una cuota distinta. El prototipo
HTML requiere Gemini y muestra un error con opción de reintento si el servicio
no responde; no se presenta una salida simulada como resultado de la IA.

**Privacidad:** la captura se envía a Google Gemini para la evaluación y se
vuelve a enviar para generar el prototipo. Antes de continuar, oculta nombres,
identificaciones, teléfonos, correos, direcciones y cualquier otro dato
personal o confidencial. El prompt instruye a Gemini a sustituir esos datos
por ejemplos ficticios; revisa el resultado antes de descargarlo o compartirlo,
porque la salida debe validarse manualmente.

## Antes de entregar

- Confirmar que el docente puede acceder al repositorio y que la rama/versión
  evaluable está identificada.
- Añadir y verificar los enlaces activos al prototipo navegable y al aplicativo
  desplegado, o mantener instrucciones locales completas.
- Adjuntar evidencia real del flujo de HTML generado y descargado, así como las
  evidencias de evaluación y accesibilidad requeridas.
- Revisar los pendientes de infraestructura y evidencia de
  [deuda técnica](docs/deuda-tecnica.md).
