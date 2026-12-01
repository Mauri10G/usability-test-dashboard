import test from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.API_URL ?? 'http://localhost:3000';

test('Flujo completo API: crear, editar, metricas, comparar, IA y eliminar', async () => {
  // 1. Crear dos pruebas (una inicial y una final)
  const resAntes = await fetch(`${BASE}/evaluaciones`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombreEvaluacion: 'Test E2E Antes',
      pantallaEvaluada: 'Formulario',
      evaluador: 'Equipo QA',
      participanteCodigo: 'P98',
      objetivo: 'Verificar flujo E2E',
      alcance: 'Formulario de registro',
      criteriosExito: 'Completar sin errores',
      susRespuestas: [2, 4, 2, 4, 3, 4, 2, 4, 2, 4], // SUS = 27.5
      tareas: [
        {
          descripcion: 'Enviar formulario con error',
          tiempoSegundos: 45,
          exito: false,
          errores: 3,
        },
      ],
      observaciones: [
        {
          texto: 'El formulario no muestra qué campo tiene error de validación',
          severidad: 'alta',
        },
      ],
    }),
  });
  assert.equal(resAntes.status, 201);
  const pruebaAntes = await resAntes.json();
  assert.equal(pruebaAntes.susPuntaje, 27.5);
  assert.equal(pruebaAntes.participanteCodigo, 'P98');

  // 2. Editar prueba (PATCH)
  const resPatch = await fetch(`${BASE}/evaluaciones/${pruebaAntes.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombreEvaluacion: 'Test E2E Antes Editado',
      pantallaEvaluada: 'Formulario',
      evaluador: 'Equipo QA',
      participanteCodigo: 'P98',
      susRespuestas: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], // SUS = 50
      tareas: [
        {
          descripcion: 'Enviar formulario con error',
          tiempoSegundos: 40,
          exito: false,
          errores: 2,
        },
      ],
      observaciones: [
        {
          texto: 'El formulario no muestra qué campo tiene error de validación',
          severidad: 'alta',
        },
      ],
    }),
  });
  assert.equal(resPatch.status, 200);
  const editada = await resPatch.json();
  assert.equal(editada.nombreEvaluacion, 'Test E2E Antes Editado');
  assert.equal(editada.susPuntaje, 50);

  // 3. Crear segunda prueba (Despues)
  const resDespues = await fetch(`${BASE}/evaluaciones`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombreEvaluacion: 'Test E2E Despues',
      pantallaEvaluada: 'Formulario',
      evaluador: 'Equipo QA',
      participanteCodigo: 'P99',
      susRespuestas: [5, 1, 5, 1, 5, 1, 5, 1, 5, 1], // SUS = 100
      tareas: [
        {
          descripcion: 'Enviar formulario con error',
          tiempoSegundos: 15,
          exito: true,
          errores: 0,
        },
      ],
      observaciones: [
        {
          texto: 'Validación clara y accesible',
          severidad: 'baja',
        },
      ],
    }),
  });
  assert.equal(resDespues.status, 201);
  const pruebaDespues = await resDespues.json();

  // 4. Dashboard metrics & comparar
  const resMetrics = await fetch(`${BASE}/dashboard/metrics`);
  assert.equal(resMetrics.status, 200);
  const metrics = await resMetrics.json();
  assert.ok(metrics.totalPruebas >= 2);
  assert.ok(metrics.susEvaluaciones >= 2);

  const resComp = await fetch(
    `${BASE}/dashboard/comparar?pantalla=Formulario&antesIds=${pruebaAntes.id}&despuesIds=${pruebaDespues.id}`,
  );
  assert.equal(resComp.status, 200);
  const comp = await resComp.json();
  assert.equal(comp.deltas.tasaExito, 100);
  assert.equal(comp.deltas.susPromedio, 50);

  // 5. IA analizar
  const resIa = await fetch(`${BASE}/ia/analizar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pantallaEvaluada: 'Formulario' }),
  });
  assert.equal(resIa.status, 200);
  const ia = await resIa.json();
  assert.ok(ia.resumen?.texto);
  assert.ok(Array.isArray(ia.categorias));

  // 6. Limpiar pruebas de test E2E
  const del1 = await fetch(`${BASE}/evaluaciones/${pruebaAntes.id}`, {
    method: 'DELETE',
  });
  const del2 = await fetch(`${BASE}/evaluaciones/${pruebaDespues.id}`, {
    method: 'DELETE',
  });
  assert.equal(del1.status, 204);
  assert.equal(del2.status, 204);
});
