import { Injectable } from '@nestjs/common';
import { EvaluacionesService } from '../evaluaciones/evaluaciones.service';

export interface FiltroMetricas {
  pantalla?: string;
  evaluador?: string;
  // Fechas AAAA-MM-DD, ambas inclusive.
  desde?: string;
  hasta?: string;
}

// Agrupa la misma tarea escrita con distintas mayusculas, espacios o tildes.
function claveTarea(descripcion: string) {
  return descripcion
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ');
}

export interface FiltroComparacion {
  pantalla?: string;
  antesIds?: string[];
  despuesIds?: string[];
  desdeAntes?: string;
  hastaAntes?: string;
  desdeDespues?: string;
  hastaDespues?: string;
}

function diaLocal(iso: string) {
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function resumirGrupo(
  pruebas: Awaited<ReturnType<EvaluacionesService['listar']>>,
) {
  const todasLasTareas = pruebas.flatMap((p) =>
    p.tareas.map((t) => ({ ...t, pruebaId: p.id })),
  );
  const todasLasObservaciones = pruebas.flatMap((p) => p.observaciones);
  const totalTareas = todasLasTareas.length;
  const tareasExitosas = todasLasTareas.filter((t) => t.exito).length;
  const tasaExito =
    totalTareas === 0 ? 0 : Math.round((tareasExitosas / totalTareas) * 100);
  const tiempoPromedioSegundos =
    totalTareas === 0
      ? 0
      : Math.round(
          todasLasTareas.reduce((acc, t) => acc + t.tiempoSegundos, 0) /
            totalTareas,
        );
  const erroresTotales = todasLasTareas.reduce((acc, t) => acc + t.errores, 0);
  const porSeveridad = {
    baja: todasLasObservaciones.filter((o) => o.severidad === 'baja').length,
    media: todasLasObservaciones.filter((o) => o.severidad === 'media').length,
    alta: todasLasObservaciones.filter((o) => o.severidad === 'alta').length,
  };
  const puntajesSus = pruebas
    .map((p) => p.susPuntaje)
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  const susPromedio =
    puntajesSus.length === 0
      ? null
      : Number(
          (
            puntajesSus.reduce((acc, v) => acc + v, 0) / puntajesSus.length
          ).toFixed(1),
        );

  return {
    totalPruebas: pruebas.length,
    totalTareas,
    tasaExito,
    tiempoPromedioSegundos,
    erroresTotales,
    totalObservaciones: todasLasObservaciones.length,
    porSeveridad,
    susPromedio,
    susEvaluaciones: puntajesSus.length,
  };
}

@Injectable()
export class DashboardService {
  constructor(private readonly evaluaciones: EvaluacionesService) {}

  async obtenerMetricas(filtro: FiltroMetricas = {}) {
    const todas = await this.evaluaciones.listar();

    const pruebas = todas.filter(
      (p) =>
        (!filtro.pantalla || p.pantallaEvaluada === filtro.pantalla) &&
        (!filtro.evaluador || p.evaluador === filtro.evaluador) &&
        (!filtro.desde || diaLocal(p.fecha) >= filtro.desde) &&
        (!filtro.hasta || diaLocal(p.fecha) <= filtro.hasta),
    );

    const resumen = resumirGrupo(pruebas);
    const todasLasTareas = pruebas.flatMap((p) =>
      p.tareas.map((t) => ({ ...t, pruebaId: p.id })),
    );

    // Problemas mas frecuentes: la misma tarea se agrupa entre pruebas y se
    // suman sus errores. Las tareas sin errores no son un problema y no se
    // listan (hallazgo H2-1 del diagnostico heuristico).
    const grupos = new Map<
      string,
      { descripcion: string; errores: number; pruebas: Set<string> }
    >();
    for (const t of todasLasTareas) {
      if (t.errores <= 0) continue;
      const clave = claveTarea(t.descripcion);
      const grupo = grupos.get(clave) ?? {
        descripcion: t.descripcion.trim(),
        errores: 0,
        pruebas: new Set<string>(),
      };
      grupo.errores += t.errores;
      grupo.pruebas.add(t.pruebaId);
      grupos.set(clave, grupo);
    }
    const tareasConMasErrores = [...grupos.values()]
      .map((g) => ({
        descripcion: g.descripcion,
        errores: g.errores,
        pruebas: g.pruebas.size,
      }))
      .sort((a, b) => b.errores - a.errores || b.pruebas - a.pruebas)
      .slice(0, 5);

    const unicos = (valores: string[]) =>
      [...new Set(valores)].sort((a, b) => a.localeCompare(b, 'es'));

    return {
      generadoEn: new Date().toISOString(),
      // Opciones de los filtros: salen de todas las pruebas, no solo de las
      // filtradas, para que el usuario siempre pueda cambiar de filtro.
      opcionesFiltro: {
        pantallas: unicos(todas.map((p) => p.pantallaEvaluada)),
        evaluadores: unicos(todas.map((p) => p.evaluador)),
      },
      ...resumen,
      tareasConMasErrores,
      ultimasPruebas: pruebas.slice(0, 5).map((p) => ({
        id: p.id,
        nombreEvaluacion: p.nombreEvaluacion,
        pantallaEvaluada: p.pantallaEvaluada,
        evaluador: p.evaluador,
        participanteCodigo: p.participanteCodigo ?? null,
        susPuntaje: p.susPuntaje ?? null,
        fecha: p.fecha,
        totalTareas: p.tareas.length,
        totalObservaciones: p.observaciones.length,
      })),
    };
  }

  async comparar(filtro: FiltroComparacion = {}) {
    const todas = await this.evaluaciones.listar();
    const filtradas = filtro.pantalla
      ? todas.filter((p) => p.pantallaEvaluada === filtro.pantalla)
      : todas;

    const filtrarGrupo = (
      ids?: string[],
      desde?: string,
      hasta?: string,
    ) => {
      if (ids && ids.length > 0) {
        const set = new Set(ids);
        return filtradas.filter((p) => set.has(p.id));
      }
      if (desde || hasta) {
        return filtradas.filter(
          (p) =>
            (!desde || diaLocal(p.fecha) >= desde) &&
            (!hasta || diaLocal(p.fecha) <= hasta),
        );
      }
      return [];
    };

    let grupoAntes = filtrarGrupo(
      filtro.antesIds,
      filtro.desdeAntes,
      filtro.hastaAntes,
    );
    let grupoDespues = filtrarGrupo(
      filtro.despuesIds,
      filtro.desdeDespues,
      filtro.hastaDespues,
    );

    // Si no se especificaron grupos, divide cronologicamente: mitad mas antigua vs mitad mas reciente.
    const sinSeleccion =
      !filtro.antesIds?.length &&
      !filtro.despuesIds?.length &&
      !filtro.desdeAntes &&
      !filtro.hastaAntes &&
      !filtro.desdeDespues &&
      !filtro.hastaDespues;

    if (sinSeleccion && filtradas.length >= 2) {
      const ordenadas = [...filtradas].sort((a, b) =>
        a.fecha.localeCompare(b.fecha),
      );
      const mitad = Math.floor(ordenadas.length / 2);
      grupoAntes = ordenadas.slice(0, mitad);
      grupoDespues = ordenadas.slice(mitad);
    }

    const antes = resumirGrupo(grupoAntes);
    const despues = resumirGrupo(grupoDespues);

    const pantallas = [
      ...new Set(todas.map((p) => p.pantallaEvaluada)),
    ].sort((a, b) => a.localeCompare(b, 'es'));

    return {
      generadoEn: new Date().toISOString(),
      pantalla: filtro.pantalla ?? '',
      pantallas,
      pruebasDisponibles: filtradas.map((p) => ({
        id: p.id,
        nombreEvaluacion: p.nombreEvaluacion,
        pantallaEvaluada: p.pantallaEvaluada,
        evaluador: p.evaluador,
        participanteCodigo: p.participanteCodigo ?? null,
        susPuntaje: p.susPuntaje ?? null,
        fecha: p.fecha,
      })),
      antesIds: grupoAntes.map((p) => p.id),
      despuesIds: grupoDespues.map((p) => p.id),
      antes,
      despues,
      deltas: {
        tasaExito: despues.tasaExito - antes.tasaExito,
        tiempoPromedioSegundos:
          despues.tiempoPromedioSegundos - antes.tiempoPromedioSegundos,
        erroresTotales: despues.erroresTotales - antes.erroresTotales,
        susPromedio:
          antes.susPromedio !== null && despues.susPromedio !== null
            ? Number((despues.susPromedio - antes.susPromedio).toFixed(1))
            : null,
      },
    };
  }
}
