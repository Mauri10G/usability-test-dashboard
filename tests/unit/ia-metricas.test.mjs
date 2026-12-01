import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { IaService, calcularMetricasEvaluacion } = require(
  '../../backend/dist/ia/ia.service.js',
);

function prueba({
  id,
  susPuntaje,
  tareas,
  observacionId,
}) {
  return {
    id,
    nombreEvaluacion: `Evaluación ${id}`,
    pantallaEvaluada: 'Login',
    evaluador: 'No enviar',
    participanteCodigo: 'P01',
    fecha: '2026-11-01T10:00:00.000Z',
    susPuntaje,
    tareas,
    observaciones: [
      {
        id: observacionId,
        texto: 'No aparece un mensaje cuando falla el acceso',
        severidad: 'alta',
      },
    ],
  };
}

const pruebas = [
  prueba({
    id: 'eval-1',
    susPuntaje: 50,
    tareas: [
      { descripcion: 'Acceso', tiempoSegundos: 16, exito: true, errores: 0 },
      { descripcion: 'Acceso fallido', tiempoSegundos: 20, exito: false, errores: 2 },
    ],
    observacionId: 'obs-1',
  }),
  prueba({
    id: 'eval-2',
    susPuntaje: 85,
    tareas: [
      { descripcion: 'Acceso', tiempoSegundos: 40, exito: true, errores: 1 },
    ],
    observacionId: 'obs-2',
  }),
];

test('calcula métricas de tareas y SUS sin asumir datos faltantes', () => {
  assert.deepEqual(calcularMetricasEvaluacion(pruebas), {
    totalPruebas: 2,
    totalTareas: 3,
    tareasExitosas: 2,
    tasaExitoTareas: 67,
    tiempoMedianoSegundos: 20,
    erroresTotales: 3,
    evaluacionesConSus: 2,
    susPromedio: 67.5,
  });
  assert.equal(
    calcularMetricasEvaluacion([{ ...pruebas[0], tareas: [], susPuntaje: null }])
      .tiempoMedianoSegundos,
    null,
  );
});

test('envía contexto agregado a Gemini sin nombres de evaluador ni códigos de participante', async () => {
  let entrada;
  const evaluaciones = { listar: async () => pruebas };
  const historias = { listar: async () => [] };
  const gemini = {
    generarJson: async ({ partes }) => {
      entrada = JSON.parse(partes[0].text);
      return {
        datos: {
          resumen: { patrones: [], prioridad: 'Revisar el flujo de acceso' },
          clasificacion: [],
          historias: [
            {
              categoria: 'retroalimentacion',
              nombre: 'Informar errores de acceso',
              quiero: 'recibir un mensaje claro cuando no puedo ingresar',
              para: 'saber cómo corregir mis datos',
              tareasTecnicas: [
                'Definir mensajes de validación para credenciales incorrectas.',
                'Probar los estados de error y éxito del acceso.',
              ],
              criterios: ['El mensaje explica el problema sin revelar datos.'],
            },
          ],
        },
        modelo: 'modelo-prueba',
        ms: 100,
      };
    },
  };

  const analisis = await new IaService(evaluaciones, historias, gemini).analizar();

  assert.equal(analisis.metricasEvaluacion.tiempoMedianoSegundos, 20);
  assert.equal(analisis.metricasEvaluacion.susPromedio, 67.5);
  assert.equal(entrada.metricasEvaluacion.erroresTotales, 3);
  assert.equal(entrada.evaluaciones[0].tareas.fallidas, 1);
  assert.equal(entrada.evaluaciones[1].susPuntaje, 85);
  assert.deepEqual(analisis.sugerencias[0].tareasTecnicas, [
    'Definir mensajes de validación para credenciales incorrectas.',
    'Probar los estados de error y éxito del acceso.',
  ]);
  assert.ok(!JSON.stringify(entrada).includes('No enviar'));
  assert.ok(!JSON.stringify(entrada).includes('P01'));
});
