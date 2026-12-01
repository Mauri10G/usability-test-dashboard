import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ComparacionResultado, obtenerComparacion } from '../api';
import { fecha, mensajeError, momento } from '../formato';

function DeltaBadge({
  valor,
  unidad = '',
  invertir = false,
}: {
  valor: number | null;
  unidad?: string;
  invertir?: boolean;
}) {
  if (valor === null || valor === 0) {
    return <span className="delta-badge delta-neutral">Sin cambio</span>;
  }
  const esMejora = invertir ? valor < 0 : valor > 0;
  const signo = valor > 0 ? '+' : '';
  return (
    <span className={`delta-badge ${esMejora ? 'delta-ok' : 'delta-warn'}`}>
      {signo}
      {valor}
      {unidad}
    </span>
  );
}

export default function Comparacion() {
  const [data, setData] = useState<ComparacionResultado | null>(null);
  const [pantalla, setPantalla] = useState('');
  const [antesIds, setAntesIds] = useState<string[]>([]);
  const [despuesIds, setDespuesIds] = useState<string[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function cargar(
    p = pantalla,
    aIds = antesIds,
    dIds = despuesIds,
  ) {
    setCargando(true);
    setError(null);
    try {
      const res = await obtenerComparacion({
        pantalla: p || undefined,
        antesIds: aIds.length ? aIds : undefined,
        despuesIds: dIds.length ? dIds : undefined,
      });
      setData(res);
      setAntesIds(res.antesIds);
      setDespuesIds(res.despuesIds);
    } catch (err) {
      setError(mensajeError(err, 'No se pudo cargar la comparación'));
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar('', [], []);
  }, []);

  function cambiarPantalla(nueva: string) {
    setPantalla(nueva);
    cargar(nueva, [], []);
  }

  function alternarGrupo(grupo: 'antes' | 'despues', id: string) {
    let nuevosAntes = [...antesIds];
    let nuevosDespues = [...despuesIds];

    if (grupo === 'antes') {
      if (nuevosAntes.includes(id)) {
        nuevosAntes = nuevosAntes.filter((x) => x !== id);
      } else {
        nuevosAntes.push(id);
        nuevosDespues = nuevosDespues.filter((x) => x !== id);
      }
    } else {
      if (nuevosDespues.includes(id)) {
        nuevosDespues = nuevosDespues.filter((x) => x !== id);
      } else {
        nuevosDespues.push(id);
        nuevosAntes = nuevosAntes.filter((x) => x !== id);
      }
    }

    setAntesIds(nuevosAntes);
    setDespuesIds(nuevosDespues);
    cargar(pantalla, nuevosAntes, nuevosDespues);
  }

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <h2>Comparación antes y después</h2>
          <p className="subtitle">
            Contrasta métricas de usabilidad entre la versión inicial y la
            versión rediseñada para verificar la mejora.
          </p>
        </div>
        <div className="page-header-actions">
          {data && (
            <span aria-live="polite">
              Actualizado {momento(data.generadoEn)}
            </span>
          )}
          <button
            type="button"
            className="secondary-btn"
            onClick={() => cargar()}
            disabled={cargando}
          >
            {cargando ? 'Actualizando…' : 'Actualizar'}
          </button>
        </div>
      </div>

      <div className="filtros" style={{ marginBottom: 20 }}>
        <div>
          <label htmlFor="comp-pantalla">Pantalla evaluada</label>
          <select
            id="comp-pantalla"
            value={pantalla}
            onChange={(e) => cambiarPantalla(e.target.value)}
          >
            <option value="">Todas las pantallas</option>
            {data?.pantallas.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 20 }}>
          {error}
        </div>
      )}

      {!data ? (
        !error && (
          <p className="subtitle" role="status">
            Cargando comparación…
          </p>
        )
      ) : data.pruebasDisponibles.length < 2 ? (
        <section className="card">
          <h3>Se necesitan al menos 2 pruebas para comparar</h3>
          <p className="subtitle" style={{ marginBottom: 12 }}>
            Registra una evaluación inicial y una evaluación posterior al
            rediseño para ver la evolución de las métricas lado a lado.
          </p>
          <Link to="/registrar" className="submit-btn" style={{ display: 'inline-block', textDecoration: 'none' }}>
            Registrar prueba
          </Link>
        </section>
      ) : (
        <>
          <section className="comparacion-grid" aria-label="Comparación de métricas">
            <article className="card">
              <div className="comp-card-head">
                <h3>Versión inicial (Antes)</h3>
                <span className="pill">{data.antes.totalPruebas} pruebas</span>
              </div>
              <dl className="comp-kpis">
                <div>
                  <dt>Tasa de éxito</dt>
                  <dd>{data.antes.tasaExito}%</dd>
                </div>
                <div>
                  <dt>Tiempo promedio</dt>
                  <dd>{data.antes.tiempoPromedioSegundos} s</dd>
                </div>
                <div>
                  <dt>Errores totales</dt>
                  <dd>{data.antes.erroresTotales}</dd>
                </div>
                <div>
                  <dt>Puntaje SUS (0–100)</dt>
                  <dd>
                    {data.antes.susPromedio !== null
                      ? data.antes.susPromedio
                      : 'Sin datos'}
                  </dd>
                </div>
                <div>
                  <dt>Observaciones (Alta / Media / Baja)</dt>
                  <dd>
                    {data.antes.porSeveridad.alta} / {data.antes.porSeveridad.media} /{' '}
                    {data.antes.porSeveridad.baja}
                  </dd>
                </div>
              </dl>
            </article>

            <article className="card comp-card-after">
              <div className="comp-card-head">
                <h3>Versión final (Después)</h3>
                <span className="pill">{data.despues.totalPruebas} pruebas</span>
              </div>
              <dl className="comp-kpis">
                <div>
                  <dt>Tasa de éxito</dt>
                  <dd>
                    {data.despues.tasaExito}%{' '}
                    <DeltaBadge valor={data.deltas.tasaExito} unidad="%" />
                  </dd>
                </div>
                <div>
                  <dt>Tiempo promedio</dt>
                  <dd>
                    {data.despues.tiempoPromedioSegundos} s{' '}
                    <DeltaBadge
                      valor={data.deltas.tiempoPromedioSegundos}
                      unidad=" s"
                      invertir
                    />
                  </dd>
                </div>
                <div>
                  <dt>Errores totales</dt>
                  <dd>
                    {data.despues.erroresTotales}{' '}
                    <DeltaBadge
                      valor={data.deltas.erroresTotales}
                      invertir
                    />
                  </dd>
                </div>
                <div>
                  <dt>Puntaje SUS (0–100)</dt>
                  <dd>
                    {data.despues.susPromedio !== null
                      ? data.despues.susPromedio
                      : 'Sin datos'}{' '}
                    <DeltaBadge valor={data.deltas.susPromedio} unidad=" pts" />
                  </dd>
                </div>
                <div>
                  <dt>Observaciones (Alta / Media / Baja)</dt>
                  <dd>
                    {data.despues.porSeveridad.alta} /{' '}
                    {data.despues.porSeveridad.media} /{' '}
                    {data.despues.porSeveridad.baja}
                  </dd>
                </div>
              </dl>
            </article>
          </section>

          <section className="card" style={{ marginTop: 20 }}>
            <h3 className="card-title">Selección de pruebas por fase</h3>
            <p className="subtitle" style={{ marginBottom: 12 }}>
              Por defecto se compara la mitad más antigua (Antes) contra la más
              reciente (Después). Puedes ajustar manualmente qué prueba
              pertenece a cada grupo.
            </p>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Evaluación</th>
                    <th scope="col">Pantalla</th>
                    <th scope="col">Participante</th>
                    <th scope="col">Fecha</th>
                    <th scope="col" className="num">SUS</th>
                    <th scope="col">Antes</th>
                    <th scope="col">Después</th>
                  </tr>
                </thead>
                <tbody>
                  {data.pruebasDisponibles.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <Link to={`/pruebas/${p.id}`} className="table-link">
                          {p.nombreEvaluacion}
                        </Link>
                      </td>
                      <td>{p.pantallaEvaluada}</td>
                      <td>{p.participanteCodigo || p.evaluador}</td>
                      <td>{fecha(p.fecha)}</td>
                      <td className="num">
                        {p.susPuntaje !== null && p.susPuntaje !== undefined
                          ? p.susPuntaje
                          : '–'}
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Incluir ${p.nombreEvaluacion} en Antes`}
                          checked={antesIds.includes(p.id)}
                          onChange={() => alternarGrupo('antes', p.id)}
                        />
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Incluir ${p.nombreEvaluacion} en Después`}
                          checked={despuesIds.includes(p.id)}
                          onChange={() => alternarGrupo('despues', p.id)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
