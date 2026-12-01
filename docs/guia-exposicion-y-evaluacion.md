# Guía para exponer y evaluar una interfaz con Usability Test Dashboard 2.0

## 1. Qué hace el proyecto

Usability Test Dashboard 2.0 ayuda a planificar y registrar pruebas de
usabilidad, consolidar resultados, detectar problemas, proponer mejoras y
comparar versiones. No evalúa automáticamente una URL en vivo: la evaluación
heurística visual recibe una captura PNG, JPG o WebP.

La aplicación tiene dos usos relacionados:

1. **Evaluar otro producto**, como una página web con autorización del dueño.
2. **Evaluar el propio Dashboard**, registrar los resultados, corregirlo y
   comparar sus versiones.

## 2. Flujo completo del sistema

1. **Preparar la ejecución.** Configura `backend/.env` con una clave vigente de
   Gemini guardada como secreto, instala dependencias e inicia backend y
   frontend siguiendo el [README](../README.md). Nunca incluyas una clave real
   en capturas, GitHub, informes o archivos compartidos.
2. **Definir la evaluación.** En `/registrar`, describe el objetivo, el alcance,
   los criterios de éxito y las tareas. Usa códigos anónimos para participantes.
3. **Probar la interfaz con una persona.** Entrega una tarea sin guiar al
   participante; registra el tiempo, si la completó, errores y observaciones.
   Si aplica, registra las diez respuestas SUS. Repite el mismo protocolo y
   condiciones en la versión inicial y final cuando sea posible.
4. **Consultar el dashboard.** `/` muestra métricas derivadas de las pruebas
   registradas. Usa filtros para elegir pantalla, evaluador o fechas.
5. **Analizar observaciones.** `/analisis-ia` envía las observaciones guardadas
   al backend. Gemini intenta clasificarlas y redactar patrones; si no está
   configurado o falla, se usa el clasificador determinista por palabras clave.
   Revisa el modo y la respuesta: la IA propone, no valida por sí sola.
6. **Evaluar una captura.** En `/evaluacion-captura`, sube una captura
   anonimizada. El backend la envía a Gemini para revisar las heurísticas de
   Nielsen y devuelve problemas, severidad y recomendaciones. La aplicación
   exige confirmar que la imagen no contiene datos personales o confidenciales.
7. **Generar las mejoras.** Antes de la matriz, pulsa **Generar HTML con estos
   hallazgos**. Gemini recibe la misma captura y todas las recomendaciones para
   generar una página completa, adaptable, previsualizable y descargable. La
   matriz se puede descargar como Word. El HTML es una reconstrucción visual
   estática, no una copia funcional del sistema evaluado ni una implementación
   conectada a sus datos.
8. **Decidir qué implementar.** En `/analisis-ia`, revisa, edita, acepta o
   descarta las historias sugeridas. Las historias aceptadas pueden agregarse
   al Product Backlog. No presentes sugerencias automáticas como decisiones del
   equipo hasta que una persona las revise.
9. **Planificar y dar seguimiento.** `/backlog`, `/tablero` y `/retrospectiva`
   ayudan a organizar el trabajo SCRUM. El backlog puede exportarse como
   Markdown o PDF.
10. **Validar y comparar.** Implementa una mejora en el aplicativo objetivo,
    repite tareas equivalentes y registra las nuevas pruebas. En `/comparacion`
    selecciona los grupos inicial y final y explica tamaño de muestra,
    diferencias de condiciones y limitaciones.

## 3. Evaluación inicial de la página de login

Revisión **solo visual** de
[la página de acceso de AutoSolución Mecánica](https://autosolucion-mecanica-a8194d62bbbf.herokuapp.com/login).
No se inició sesión, no se probaron credenciales y no se verificó el
comportamiento interno. La evaluación formal debe repetirse con una captura
limpia y con participantes autorizados.

### Elementos visibles

- Marca y nombre del sistema del taller.
- Campos de correo y contraseña.
- Control para mostrar/ocultar contraseña.
- Botón principal de inicio de sesión.
- Opción para instalar la aplicación.
- Control para cambiar a modo oscuro.

### Observaciones preliminares, sujetas a validación

| Heurística | Observación de la captura | Siguiente comprobación |
|---|---|---|
| H1 · Visibilidad del estado | No se ve un estado de carga, error o éxito en la captura inicial; una imagen no permite saber qué aparece al enviar el formulario. | Con una cuenta de prueba autorizada, revisar si el sistema informa carga, credenciales incorrectas y acceso correcto. |
| H3 · Control y libertad | No se observa una opción visible para recuperar contraseña. | Preguntar cómo recuperaría el acceso un usuario y comprobar si existe un flujo disponible. |
| H5 · Prevención de errores | Se reconocen los campos, pero la captura no demuestra validación del correo ni mensajes junto a cada campo. | Probar valores vacíos y un correo con formato inválido, sin usar cuentas reales. |
| H6 · Reconocimiento | Los campos tienen etiquetas visibles y el control de contraseña muestra su función; esto reduce la necesidad de recordar qué escribir. | Comprobar navegación con teclado y nombres accesibles de controles. |
| H7 · Flexibilidad y eficiencia | La opción de instalar puede ser útil para usuarios frecuentes, pero su relevancia depende del contexto y del dispositivo. | Preguntar a usuarios si entienden cuándo conviene instalar y verificar el comportamiento en móvil. |
| H9 · Recuperación de errores | No aparece una acción de recuperación junto al acceso en la captura. No se puede afirmar que no exista en otras rutas. | Revisar el mensaje y las alternativas cuando falla la autenticación. |
| H10 · Ayuda y documentación | No se observa un enlace de ayuda o contacto en esta vista. | Confirmar si los usuarios nuevos saben a quién acudir si no pueden ingresar. |

La jerarquía visual parece dar prioridad al formulario y al botón de acceso.
Eso es una impresión preliminar, no un resultado de contraste WCAG ni una
conclusión de usabilidad. Contraste, foco, teclado, lector de pantalla y diseño
responsive requieren pruebas específicas.

## 4. Protocolo sugerido para probar el login

Solicita permiso al responsable del sistema y pide una **cuenta de prueba
creada para la evaluación**, sin datos de clientes ni contraseñas personales.
Si no te la proporcionan, no intentes entrar: evalúa solo la vista pública.

Tareas posibles con una cuenta autorizada:

1. Identifica los campos necesarios para iniciar sesión sin ayuda del moderador.
2. Usa la opción de mostrar y ocultar la contraseña y explica qué cambió.
3. Envía el formulario vacío y describe qué te indica el sistema.
4. Con una cuenta de prueba y autorización, inicia sesión y describe cómo sabes
   que el acceso fue exitoso.
5. Repite la tarea principal con teclado solamente.

Para cada tarea registra éxito (según el criterio definido), tiempo, errores y
observaciones. No guardes contraseñas en las observaciones. Aplica SUS solo
después de que la persona haya usado el sistema, registra las diez respuestas
de 1 a 5 y comprueba el cálculo del puntaje.

## 5. Guion corto para la defensa

> “Nuestro producto parte de una aplicación existente. Primero registramos
> evaluaciones con tareas, participantes codificados, tiempos, errores y
> satisfacción. El dashboard consolida esos datos. La IA ayuda a clasificar
> observaciones y proponer mejoras; el equipo revisa esas propuestas. Para
> capturas, el sistema devuelve hallazgos heurísticos y genera un prototipo
> HTML con esas mejoras antes de descargar la matriz. Después implementamos las mejoras,
> volvemos a evaluar bajo condiciones comparables y contrastamos los
> resultados. La IA es apoyo, no reemplaza la evaluación con personas.”

No afirmes que la IA analiza directamente cualquier URL, que el HTML descargado
ya es una aplicación funcional, ni que hubo una mejora medida sin registros
verificables.

## 6. Pendientes que conviene cerrar antes de entregar

- Rotar cualquier contraseña o clave que se haya mostrado en capturas y
  reemplazar las imágenes por versiones sin secretos.
- Probar en vivo la evaluación, el análisis, la exportación del backlog y la
  generación/descarga HTML con una clave válida; conservar evidencia real.
- Cotejar las respuestas SUS, éxitos, tiempos y errores con las hojas originales
  de las sesiones. El informe de resultados señala discrepancias pendientes.
- Agregar el enlace del prototipo navegable de Figma/Penpot y un enlace de
  despliegue, o confirmar las instrucciones locales y el commit evaluable.
- Verificar aportes de todos los integrantes mediante ramas, issues, PRs y
  commits pertinentes.
- Confirmar qué datos reales consume el análisis IA: en la versión actual el
  análisis de observaciones se centra en observaciones, severidad y contexto;
  no debe afirmarse que sus recomendaciones se basan en tiempos, errores y SUS
  si no se amplía esa integración.
- Regenerar el PDF final después de corregir las métricas y guardar evidencia
  real del prototipo generado.
