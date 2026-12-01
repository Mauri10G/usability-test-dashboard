import { useState } from 'react';
import { descargarMatrizWord, EvaluacionCaptura } from '../api';
import { mensajeError } from '../formato';

const SEVERIDADES = [
  ['4', 'catastróficos'],
  ['3', 'mayores'],
  ['2', 'menores'],
  ['1', 'cosméticos'],
] as const;

interface Props {
  reporte: EvaluacionCaptura;
}

function nombreBase(archivo: string) {
  return archivo.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').slice(0, 60) || 'captura';
}

export default function MatrizPrototipo({ reporte }: Props) {
  const [descargando, setDescargando] = useState(false);
  const [errorWord, setErrorWord] = useState<string | null>(null);
  const filas = reporte.grupos.flatMap((grupo) =>
    grupo.hallazgos.map((hallazgo) => ({ ...hallazgo, nombre: grupo.nombre })),
  );

  async function descargarWord() {
    setDescargando(true);
    setErrorWord(null);
    try {
      const blob = await descargarMatrizWord(reporte.id);
      const url = URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = `matriz-heuristica-${nombreBase(reporte.archivo)}.docx`;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setErrorWord(mensajeError(err, 'No se pudo descargar la matriz en Word'));
    } finally {
      setDescargando(false);
    }
  }

  return (
    <section className="card matriz" aria-labelledby="t-matriz">
      <div className="resumen-cabecera">
        <h3 id="t-matriz" className="card-title">
          Matriz de evaluación heurística
        </h3>
        <button
          type="button"
          className="secondary-btn boton-compacto"
          onClick={descargarWord}
          disabled={descargando}
        >
          {descargando ? 'Preparando Word…' : 'Descargar matriz en Word'}
        </button>
      </div>
      <p className="muted">
        {reporte.archivo} · {reporte.pantalla}
      </p>
      {errorWord && (
        <div className="alert alert-error" role="alert">
          {errorWord}
        </div>
      )}

      <div className="table-scroll" tabIndex={0} role="region" aria-label="Hallazgos por severidad">
        <table className="tabla-resumen-sev">
          <caption className="sr-only">Hallazgos por severidad</caption>
          <thead>
            <tr>
              {SEVERIDADES.map(([numero, etiqueta]) => (
                <th key={numero} scope="col" className="num">
                  {etiqueta[0].toUpperCase() + etiqueta.slice(1)} ({numero})
                </th>
              ))}
              <th scope="col" className="num">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              {SEVERIDADES.map(([numero]) => (
                <td key={numero} className="num">
                  <span
                    className={`chip-sev ${reporte.porSeveridad[numero] ? `sev-n-${numero}` : 'chip-vacio'}`}
                  >
                    {reporte.porSeveridad[numero]}
                  </span>
                </td>
              ))}
              <td className="num">
                <strong>{reporte.totalHallazgos}</strong>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="table-scroll" tabIndex={0} role="region" aria-label="Matriz de evaluación">
        <table className="tabla-matriz">
          <caption className="sr-only">
            Matriz de evaluación: un hallazgo por fila, de mayor a menor severidad
          </caption>
          <thead>
            <tr>
              <th scope="col" className="num">#</th>
              <th scope="col">Heurística</th>
              <th scope="col">Severidad</th>
              <th scope="col">Problema</th>
              <th scope="col">Dónde</th>
              <th scope="col">Recomendación</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((hallazgo, indice) => (
              <tr key={`${hallazgo.heuristica}-${indice}`}>
                <td className="num">{indice + 1}</td>
                <td>
                  <span className="codigo-h">{hallazgo.heuristica}</span> {hallazgo.nombre}
                </td>
                <td>
                  <span className={`chip-sev sev-n-${hallazgo.severidad}`}>
                    {hallazgo.severidad} · {hallazgo.etiquetaSeveridad}
                  </span>
                </td>
                <td>
                  <strong>{hallazgo.titulo}.</strong> {hallazgo.problema}
                </td>
                <td>{hallazgo.ubicacion}</td>
                <td>{hallazgo.recomendacion}</td>
              </tr>
            ))}
            {filas.length === 0 && (
              <tr>
                <td colSpan={6}>Sin hallazgos visibles en la captura.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
