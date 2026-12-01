import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  PrototipoHtmlService,
  normalizarHtmlGenerado,
  validarHtmlPrototipo,
} = require('../../backend/dist/ia/prototipo-html.service.js');

const documento =
  '<!doctype html><html lang="es"><head><meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<title>Dashboard</title><style>@media (max-width: 600px) { main { padding: 1rem; } }</style></head>' +
  '<body><main><h1>Resultados</h1><a href="#metricas">Ver métricas</a>' +
  '<section id="metricas">Contenido</section></main></body></html>';

test('valida el documento HTML completo e inserta una política de seguridad', () => {
  const resultado = validarHtmlPrototipo(documento);
  assert.match(resultado, /Content-Security-Policy/);
  assert.match(resultado, /style-src 'unsafe-inline'/);
  assert.match(resultado, /<h1>Resultados<\/h1>/);
});

test('rechaza HTML incompleto y contenido activo', () => {
  assert.throws(() => validarHtmlPrototipo('<html><body>incompleto</body></html>'));
  assert.throws(() =>
    validarHtmlPrototipo(
      documento.replace('</body>', '<script>alert(1)</script></body>'),
    ),
  );
  assert.throws(() =>
    validarHtmlPrototipo(
      documento.replace('href="#metricas"', 'href="https://example.com"'),
    ),
  );
});

test('genera HTML con la imagen y las recomendaciones, sin llamar a Gemini real', async () => {
  let opcionesRecibidas;
  const gemini = {
    modelosCaptura: ['modelo-prueba'],
    generarJson: async (opciones) => {
      opcionesRecibidas = opciones;
      return {
        datos: { html: documento },
        modelo: 'modelo-prueba',
        ms: 1200,
      };
    },
  };
  const service = new PrototipoHtmlService(gemini);
  const hallazgos = [
    {
      heuristica: 'H8',
      titulo: 'Texto de bajo contraste',
      problema: 'El texto se pierde sobre el fondo.',
      ubicacion: 'Encabezado',
      recomendacion: 'Aumentar el contraste.',
    },
    {
      heuristica: 'H5',
      titulo: 'Acciones destructivas cercanas',
      problema: 'Eliminar está junto a editar.',
      ubicacion: 'Tabla de registros',
      recomendacion: 'Separar las acciones y pedir confirmación antes de eliminar.',
    },
  ];

  const resultado = await service.generar(
    {
      originalname: 'pantalla.png',
      mimetype: 'image/png',
      size: 3,
      buffer: Buffer.from('imagen de prueba'),
    },
    JSON.stringify(hallazgos),
  );

  assert.equal(resultado.modelo, 'modelo-prueba');
  assert.equal(resultado.segundos, 1.2);
  assert.match(resultado.html, /Content-Security-Policy/);
  assert.equal(opcionesRecibidas.partes[0].inline_data.mime_type, 'image/png');
  assert.match(opcionesRecibidas.partes[1].text, /Aumentar el contraste/);
  assert.match(opcionesRecibidas.partes[1].text, /Separar las acciones y pedir confirmación/);
  assert.match(opcionesRecibidas.instrucciones, /no copies nombres, identificaciones/i);
  assert.match(opcionesRecibidas.instrucciones, /TODOS los hallazgos/i);
  assert.match(opcionesRecibidas.instrucciones, /paso visual de confirmación/i);
  assert.match(opcionesRecibidas.instrucciones, /ihc-inspector/i);
  assert.match(opcionesRecibidas.instrucciones, /skip-link/i);
  assert.equal(opcionesRecibidas.maxOutputTokens, 16_000);
});

test('reintenta con el siguiente modelo si el primer HTML no supera la validación', async () => {
  const modelosUsados = [];
  const gemini = {
    modelosCaptura: ['modelo-invalido', 'modelo-valido'],
    generarJson: async (opciones) => {
      const actual = opciones.modelos[0];
      modelosUsados.push(actual);
      if (actual === 'modelo-invalido') {
        return {
          datos: { html: '<html><body>incompleto</body></html>' },
          modelo: 'modelo-invalido',
          ms: 400,
        };
      }
      return {
        datos: { html: documento },
        modelo: 'modelo-valido',
        ms: 900,
      };
    },
  };
  const service = new PrototipoHtmlService(gemini);
  const hallazgos = [
    {
      heuristica: 'H5',
      titulo: 'Sin ayuda preventiva',
      problema: 'No indica formato.',
      ubicacion: 'Formulario',
      recomendacion: 'Agregar texto de ayuda.',
    },
  ];
  const resultado = await service.generar(
    {
      originalname: 'login.png',
      mimetype: 'image/png',
      size: 4,
      buffer: Buffer.from('test'),
    },
    JSON.stringify(hallazgos),
  );
  assert.deepEqual(modelosUsados, ['modelo-invalido', 'modelo-valido']);
  assert.equal(resultado.modelo, 'modelo-valido');
  assert.match(resultado.html, /Content-Security-Policy/);
});

test('normaliza ausencia de @media y rutas relativas internas sin aceptar URLs externas', () => {
  const sinMedia =
    '<!doctype html><html lang="es-EC"><head><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Login</title><style>body { margin: 0; }</style></head>' +
    '<body><main><a href="">Inicio</a><a href="/recuperar">Recuperar</a></main></body></html>';
  const validado = validarHtmlPrototipo(normalizarHtmlGenerado(sinMedia));
  assert.match(validado, /lang="es"/);
  assert.match(validado, /@media\b/);
  assert.match(validado, /href="#"/);
  assert.match(validado, /href="#recuperar"/);

  const conExterno = sinMedia.replace('href="/recuperar"', 'href="https://malicioso.example"');
  assert.throws(() => validarHtmlPrototipo(normalizarHtmlGenerado(conExterno)));
});
