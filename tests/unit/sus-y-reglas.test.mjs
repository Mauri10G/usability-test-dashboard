import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  calcularPuntajeSus,
} = require('../../backend/dist/evaluaciones/evaluaciones.service.js');
const {
  normalizar,
  coincidencias,
  REGLAS,
} = require('../../backend/dist/ia/reglas.js');

test('calcularPuntajeSus calcula correctamente la escala 0-100', () => {
  assert.equal(calcularPuntajeSus([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]), 100);
  assert.equal(calcularPuntajeSus([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]), 0);
  assert.equal(calcularPuntajeSus([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]), 50);
  // Caso realista: impares [4,5,4,4,5] -> suma 17; pares [2,2,1,2,2] -> suma 16 => 33 * 2.5 = 82.5
  assert.equal(calcularPuntajeSus([4, 2, 5, 2, 4, 1, 4, 2, 5, 2]), 82.5);
  assert.equal(calcularPuntajeSus(null), null);
  assert.equal(calcularPuntajeSus([5, 5]), null);
});

test('clasificador de reglas IA normaliza tildes y detecta categorias UX', () => {
  assert.equal(normalizar('Navegación Difícil'), ' navegacion dificil ');
  const reglaNav = REGLAS.find((r) => r.categoria === 'navegacion');
  assert.ok(reglaNav, 'Debe existir la regla de navegacion');
  const res = coincidencias('No encuentro el menú para volver al inicio', reglaNav);
  assert.ok(res.puntaje > 0, 'Debe sumar puntos por palabras clave de navegacion');
});
