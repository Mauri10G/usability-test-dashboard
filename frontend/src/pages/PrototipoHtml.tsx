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
}

function nombreBase(archivo: string) {
  return archivo.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').slice(0, 60) || 'captura';
}

export default function PrototipoHtml({ reporte, imagen }: Props) {
  const [generando, setGenerando] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [prototipo, setPrototipo] = useState<PrototipoHtmlRespuesta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hallazgos = reporte.grupos.flatMap((grupo) => grupo.hallazgos);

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
      setPrototipo(await generarPrototipoHtml(imagen, hallazgos));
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
      <h3 id="t-prototipo-html" className="card-title">
        Prototipo HTML mejorado
      </h3>
      <p className="muted">
        Genera una versión completa y adaptable de la pantalla usando los hallazgos de Gemini
        que aparecen arriba. Cada recomendación se envía junto con la captura y se aplica en
        el diseño; después podrás previsualizar y descargar el archivo HTML.
      </p>
      {hallazgos.length === 0 ? (
        <p>No hay hallazgos que aplicar, así que no se genera un prototipo.</p>
      ) : (
        <>
          <p className="help-text">
            Privacidad: la captura se vuelve a enviar a Gemini para crear el HTML. Antes de
            continuar, anonimiza nombres, identificaciones, teléfonos, correos, direcciones y
            cualquier otra información personal o confidencial.
          </p>
          <div className="button-row">
            <button type="button" className="submit-btn" onClick={generar} disabled={generando}>
              {generando
                ? 'Generando HTML…'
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
              Gemini está aplicando los {hallazgos.length} hallazgos y reconstruyendo la pantalla…{' '}
              <span aria-hidden="true">{segundos} s</span>
            </p>
          )}
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}
          {prototipo && (
            <>
              <p className="muted" role="status">
                HTML generado por Gemini ({prototipo.modelo}) en {prototipo.segundos} s.
                Revisa la maqueta y las mejoras antes de presentarla.
              </p>
              <iframe
                className="html-prototipo-preview"
                title="Vista previa del prototipo HTML mejorado"
                sandbox=""
                srcDoc={prototipo.html}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
