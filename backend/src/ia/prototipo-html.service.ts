import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ArchivoSubido, TIPOS_IMAGEN } from './captura.service';
import {
  GeminiError,
  GeminiNoConfiguradoError,
  GeminiService,
} from './gemini.service';
import {
  instruccionesHtmlPrototipo,
  pedidoHtmlPrototipo,
} from './prompts';

const MAX_HALLAZGOS = 30;
const MAX_HTML_CARACTERES = 120_000;

interface HallazgoHtml {
  heuristica: string;
  titulo: string;
  problema: string;
  ubicacion: string;
  recomendacion: string;
}

interface RespuestaHtmlGemini {
  html: string;
}

export function normalizarHtmlGenerado(crudo: string): string {
  let html = crudo
    .trim()
    .replace(/^```(?:html)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  if (/<html\b/i.test(html) && !/<html\b[^>]*\blang\s*=/i.test(html)) {
    html = html.replace(/<html\b/i, '<html lang="es"');
  } else {
    html = html.replace(
      /(<html\b[^>]*\blang\s*=\s*["'])es-[a-z0-9-]+(["'])/i,
      '$1es$2',
    );
  }

  if (/<style\b[^>]*>[\s\S]*?<\/style\s*>/i.test(html) && !/@media\b/i.test(html)) {
    html = html.replace(
      /<\/style\s*>/i,
      '\n@media (max-width: 640px) { body { padding: 12px; } main { width: 100%; box-sizing: border-box; } }\n</style>',
    );
  }

  html = html.replace(
    /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
    (completo, doble?: string, simple?: string) => {
      const valor = (doble ?? simple ?? '').trim();
      if (valor === '' || valor === '/') return 'href="#"';
      if (
        valor.startsWith('/') &&
        !valor.startsWith('//') &&
        !/[\s:]/.test(valor)
      ) {
        const ancla = valor.replace(/^\/+/, '').replace(/[^\w-]/g, '-') || 'seccion';
        return `href="#${ancla}"`;
      }
      return completo;
    },
  );

  return html;
}

export function validarHtmlPrototipo(respuesta: string): string {
  const html = respuesta
    .trim()
    .replace(/^```(?:html)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  if (
    html.length > MAX_HTML_CARACTERES ||
    !/^<!doctype html>/i.test(html) ||
    !/<html\b[^>]*lang=["']es["'][^>]*>/i.test(html) ||
    !/<head\b[^>]*>/i.test(html) ||
    !/<title\b[^>]*>[\s\S]+?<\/title\s*>/i.test(html) ||
    !/<meta\b[^>]*name=["']viewport["']/i.test(html) ||
    !/<style\b[^>]*>[\s\S]+?<\/style\s*>/i.test(html) ||
    !/<body\b[^>]*>/i.test(html) ||
    !/<main\b[^>]*>/i.test(html) ||
    !/@media\b/i.test(html) ||
    !/<\/body\s*>/i.test(html) ||
    !/<\/html\s*>/i.test(html)
  ) {
    throw new BadGatewayException(
      'La respuesta de IA no contiene un documento HTML completo y válido. Vuelve a intentarlo.',
    );
  }

  const prohibido =
    /<\s*(script|iframe|object|embed|base)\b|\son[a-z][\w:-]*\s*=|javascript\s*:|data\s*:\s*text\/html|<meta\b[^>]*http-equiv\s*=\s*["']?refresh|@import\b|url\(\s*["']?\s*(?:https?:|\/\/|file:)/i;
  if (prohibido.test(html)) {
    throw new BadGatewayException(
      'El HTML generado contiene contenido activo o recursos no permitidos. Vuelve a intentarlo.',
    );
  }

  const atributos = /\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  for (const match of html.matchAll(atributos)) {
    const atributo = match[1].toLowerCase();
    const valor = match[2] ?? match[3] ?? match[4] ?? '';
    const permitido =
      atributo === 'href'
        ? valor.startsWith('#')
        : /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(valor);
    if (!permitido) {
      throw new BadGatewayException(
        'El HTML generado intenta cargar contenido externo. Vuelve a intentarlo.',
      );
    }
  }

  const politicas =
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; connect-src \'none\'; img-src data:; style-src \'unsafe-inline\'; font-src data:; form-action \'none\'; base-uri \'none\'; object-src \'none\'">';
  return html.replace(/<head\b[^>]*>/i, (head) => `${head}\n${politicas}`);
}

@Injectable()
export class PrototipoHtmlService {
  private readonly log = new Logger('IA');

  constructor(private readonly gemini: GeminiService) {}

  async generar(
    archivo: ArchivoSubido | undefined,
    hallazgosJson: string | undefined,
  ): Promise<{ html: string; modelo: string; segundos: number }> {
    if (!archivo) {
      throw new BadRequestException(
        'Adjunta la captura original en el campo "imagen" (PNG, JPG o WebP).',
      );
    }
    if (!TIPOS_IMAGEN.includes(archivo.mimetype)) {
      throw new BadRequestException(
        `El archivo "${archivo.originalname}" no es una imagen PNG, JPG o WebP.`,
      );
    }
    const hallazgos = this.leerHallazgos(hallazgosJson);

    try {
      const modelosBase = this.gemini.modelosHtml ?? this.gemini.modelosCaptura;
      let modelosPendientes = [...modelosBase];
      let ultimoErrorValidacion: BadGatewayException | null = null;
      const inicioTotal = Date.now();

      while (modelosPendientes.length > 0) {
        const transcurrido = Date.now() - inicioTotal;
        const presupuestoRestante = 140_000 - transcurrido;
        if (presupuestoRestante < 5_000) break;

        const resultado = await this.gemini.generarJson<RespuestaHtmlGemini>({
          instrucciones: instruccionesHtmlPrototipo(),
          esquema: {
            type: 'OBJECT',
            properties: { html: { type: 'STRING' } },
            required: ['html'],
          },
          partes: [
            {
              inline_data: {
                mime_type: archivo.mimetype,
                data: archivo.buffer.toString('base64'),
              },
            },
            { text: pedidoHtmlPrototipo(hallazgos) },
          ],
          modelos: modelosPendientes,
          presupuestoMs: presupuestoRestante,
          intentoMs: 35_000,
          maxOutputTokens: 16_000,
        });

        try {
          const html = validarHtmlPrototipo(
            normalizarHtmlGenerado(resultado.datos?.html ?? ''),
          );
          const segundos = Math.round((Date.now() - inicioTotal) / 100) / 10;
          const segundosFinales = segundos > 0 ? segundos : Math.round(resultado.ms / 100) / 10;
          this.log.log(
            `POST /ia/generar-html-prototipo -> ${resultado.modelo}, ${segundosFinales} s, ` +
              `${hallazgos.length} hallazgos`,
          );
          return { html, modelo: resultado.modelo, segundos: segundosFinales };
        } catch (errValidacion) {
          if (errValidacion instanceof BadGatewayException) {
            ultimoErrorValidacion = errValidacion;
            const idx = modelosPendientes.indexOf(resultado.modelo);
            modelosPendientes =
              idx >= 0 ? modelosPendientes.slice(idx + 1) : [];
            this.log.warn(
              `HTML de ${resultado.modelo} no pasó validación (${errValidacion.message}); ` +
                `restan ${modelosPendientes.length} modelos`,
            );
            continue;
          }
          throw errValidacion;
        }
      }

      throw (
        ultimoErrorValidacion ??
        new BadGatewayException(
          'Gemini no pudo generar un prototipo HTML válido en este momento. Vuelve a intentarlo.',
        )
      );
    } catch (error) {
      if (error instanceof GeminiNoConfiguradoError) {
        throw new ServiceUnavailableException(
          'La generación de HTML necesita GEMINI_API_KEY configurada en backend/.env.',
        );
      }
      if (
        error instanceof BadGatewayException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      const detalle =
        error instanceof GeminiError ? error.intentos.join(' · ') : String(error);
      this.log.error(`POST /ia/generar-html-prototipo -> falló (${detalle})`);
      throw new BadGatewayException(
        'Gemini no pudo generar el prototipo HTML en este momento. Vuelve a intentarlo.',
      );
    }
  }

  private leerHallazgos(json: string | undefined): HallazgoHtml[] {
    let lista: unknown;
    try {
      lista = JSON.parse(json ?? '');
    } catch {
      throw new BadRequestException(
        'Envía los hallazgos de la evaluación en el campo "hallazgos" como una lista JSON.',
      );
    }
    if (!Array.isArray(lista) || lista.length === 0) {
      throw new BadRequestException(
        'No hay hallazgos que aplicar: evalúa la captura antes de generar el prototipo HTML.',
      );
    }

    const texto = (valor: unknown, maximo: number) =>
      String(valor ?? '').trim().slice(0, maximo);
    const hallazgos = lista
      .slice(0, MAX_HALLAZGOS)
      .map((item) => ({
        heuristica: texto(item?.heuristica, 4),
        titulo: texto(item?.titulo, 160),
        problema: texto(item?.problema, 600),
        ubicacion: texto(item?.ubicacion, 300),
        recomendacion: texto(item?.recomendacion, 600),
      }))
      .filter(
        (item) =>
          /^H(?:[1-9]|10)$/.test(item.heuristica) &&
          item.recomendacion.length > 0,
      );
    if (hallazgos.length === 0) {
      throw new BadRequestException(
        'Los hallazgos deben incluir una heurística válida (H1 a H10) y una recomendación.',
      );
    }
    return hallazgos;
  }
}
