import { useEffect, useState } from 'react';
import {
  EvaluacionCaptura,
  generarPrototipoHtml,
  PrototipoHtml as PrototipoHtmlRespuesta,
} from '../api';
import { mensajeError } from '../formato';

interface Props {
  reporte: EvaluacionCaptura;
  imagen: File;
  imagenUrl?: string;
}

type ModoVista = 'comparar' | 'escritorio' | 'movil';

function nombreBase(archivo: string) {
  return archivo.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').slice(0, 60) || 'captura';
}

export default function PrototipoHtml({ reporte, imagen, imagenUrl }: Props) {
  const [generando, setGenerando] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [prototipo, setPrototipo] = useState<PrototipoHtmlRespuesta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modoVista, setModoVista] = useState<ModoVista>(imagenUrl ? 'comparar' : 'escritorio');
  const [mostrarGuias, setMostrarGuias] = useState(true);
  const hallazgos = reporte.grupos.flatMap((grupo) => grupo.hallazgos);

  const htmlVistaPrevia =
    prototipo && !mostrarGuias
      ? prototipo.html.replace(
          /<\/style\s*>/i,
          '\n.ihc-inspector, .ihc-badge { display: none !important; }\n</style>',
        )
      : prototipo?.html ?? '';

  useEffect(() => {
    if (!generando) return;
    setSegundos(0);
    const timer = setInterval(() => setSegundos((valor) => valor + 1), 1000);
    return () => clearInterval(timer);
  }, [generando]);

  async function generar() {
    setGenerando(true);
    setError(null);
    setPrototipo(null);
    try {
      const respuesta = await generarPrototipoHtml(imagen, hallazgos);
      setPrototipo(respuesta);
      setModoVista(imagenUrl ? 'comparar' : 'escritorio');
    } catch (err) {
      setError(mensajeError(err, 'No se pudo generar el prototipo HTML'));
    } finally {
      setGenerando(false);
    }
  }

  function descargar() {
    if (!prototipo) return;
    const blob = new Blob([prototipo.html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `prototipo-mejorado-${nombreBase(reporte.archivo)}.html`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="card html-prototipo" aria-labelledby="t-prototipo-html" aria-busy={generando}>
      <div className="resumen-cabecera">
        <h3 id="t-prototipo-html" className="card-title">
          Prototipo HTML mejorado con criterios IHC
        </h3>
        {prototipo && (
          <span className="badge badge-gemini">
            Rediseño estático · {hallazgos.length} mejoras aplicadas
          </span>
        )}
      </div>
      <p className="muted">
        Reconstruye una propuesta visual completa, accesible (WCAG 2.1 AA) y adaptable aplicando
        uno por uno los <strong>{hallazgos.length} hallazgos heurísticos</strong> detectados arriba,
        con guía desplegable de trazabilidad e insignias por heurística para contrastar el antes y
        el después.
      </p>
      {hallazgos.length === 0 ? (
        <p>No hay hallazgos que aplicar, así que no se genera un prototipo.</p>
      ) : (
        <>
          <details className="prototipo-checklist">
            <summary>
              Ver lista de mejoras heurísticas que aplicará el prototipo ({hallazgos.length})
            </summary>
            <ol className="prototipo-checklist-lista">
              {hallazgos.map((h, i) => (
                <li key={`${h.heuristica}-${i}`}>
                  <span className="codigo-h">{h.heuristica}</span>{' '}
                  <strong>{h.titulo}:</strong> {h.recomendacion}
                </li>
              ))}
            </ol>
          </details>

          <p className="help-text">
            Privacidad y alcance: la captura anonimizada se reenvía a Gemini para maquetar el HTML.
            El archivo resultante es una <strong>maqueta visual estática de referencia</strong> (sin
            scripts ni conexión a bases de datos): revísala con el equipo antes de implementar los
            cambios en el producto real.
          </p>
          <div className="button-row">
            <button type="button" className="submit-btn" onClick={generar} disabled={generando}>
              {generando
                ? 'Generando rediseño HTML…'
                : error
                  ? 'Reintentar generación'
                  : prototipo
                    ? 'Generar HTML de nuevo'
                    : 'Generar HTML con estos hallazgos'}
            </button>
            {prototipo && (
              <button type="button" className="secondary-btn" onClick={descargar}>
                Descargar archivo .html
              </button>
            )}
          </div>
          {generando && (
            <p className="cargando-texto" role="status">
              <span className="spinner" aria-hidden="true" />
              Gemini está aplicando los {hallazgos.length} hallazgos de Nielsen, mejorando jerarquía,
              contraste y ayudas… <span aria-hidden="true">{segundos} s</span>
            </p>
          )}
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}
          {prototipo && (
            <>
              <div className="prototipo-barra-vista">
                <p className="muted" role="status" style={{ margin: 0 }}>
                  HTML generado por Gemini ({prototipo.modelo}) en {prototipo.segundos} s. Dentro
                  de la vista previa puedes plegar o desplegar la barra superior de trazabilidad IHC.
                </p>
                <div className="prototipo-modos" role="group" aria-label="Modo de visualización">
                  {imagenUrl && (
                    <button
                      type="button"
                      className={`modo-btn ${modoVista === 'comparar' ? 'activo' : ''}`}
                      aria-pressed={modoVista === 'comparar'}
                      onClick={() => setModoVista('comparar')}
                    >
                      Antes vs. Después
                    </button>
                  )}
                  <button
                    type="button"
                    className={`modo-btn ${modoVista === 'escritorio' ? 'activo' : ''}`}
                    aria-pressed={modoVista === 'escritorio'}
                    onClick={() => setModoVista('escritorio')}
                  >
                    Escritorio (100 %)
                  </button>
                  <button
                    type="button"
                    className={`modo-btn ${modoVista === 'movil' ? 'activo' : ''}`}
                    aria-pressed={modoVista === 'movil'}
                    onClick={() => setModoVista('movil')}
                  >
                    Móvil (390 px)
                  </button>
                  <button
                    type="button"
                    className={`modo-btn ${mostrarGuias ? 'activo' : ''}`}
                    aria-pressed={mostrarGuias}
                    onClick={() => setMostrarGuias((prev) => !prev)}
                  >
                    {mostrarGuias ? 'Etiquetas IHC: visibles' : 'Etiquetas IHC: ocultas'}
                  </button>
                </div>
              </div>

              {modoVista === 'comparar' && imagenUrl ? (
                <div className="prototipo-comparacion">
                  <figure className="prototipo-panel">
                    <figcaption className="prototipo-panel-titulo">
                      Antes · Captura original evaluada ({reporte.totalHallazgos} hallazgos)
                    </figcaption>
                    <div className="prototipo-original-contenedor">
                      <img
                        src={imagenUrl}
                        alt={`Captura original evaluada: ${reporte.archivo}`}
                      />
                    </div>
                  </figure>
                  <figure className="prototipo-panel prototipo-panel-despues">
                    <figcaption className="prototipo-panel-titulo">
                      Después · Prototipo HTML mejorado (WCAG AA + trazabilidad IHC)
                    </figcaption>
                    <iframe
                      className="html-prototipo-preview en-comparacion"
                      title="Vista previa del prototipo HTML mejorado"
                      sandbox=""
                      srcDoc={htmlVistaPrevia}
                    />
                  </figure>
                </div>
              ) : (
                <div
                  className={
                    modoVista === 'movil' ? 'prototipo-contenedor-movil' : undefined
                  }
                >
                  <iframe
                    className={`html-prototipo-preview ${modoVista === 'movil' ? 'vista-movil' : ''}`}
                    title="Vista previa del prototipo HTML mejorado"
                    sandbox=""
                    srcDoc={htmlVistaPrevia}
                  />
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
