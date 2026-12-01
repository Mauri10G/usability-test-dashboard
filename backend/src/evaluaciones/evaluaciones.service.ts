import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import {
  ObservacionEntity,
  Prueba,
  PruebaEntity,
  TareaEntity,
} from './entities/prueba.entity';
import { CreatePruebaDto } from './dto/create-prueba.dto';

export function calcularPuntajeSus(
  respuestas?: number[] | null,
): number | null {
  if (!respuestas || respuestas.length !== 10) return null;
  let suma = 0;
  for (let i = 0; i < 10; i++) {
    const r = respuestas[i];
    // Ítems impares (1, 3, 5, 7, 9 -> índices pares): r - 1
    // Ítems pares (2, 4, 6, 8, 10 -> índices impares): 5 - r
    suma += i % 2 === 0 ? r - 1 : 5 - r;
  }
  return Number((suma * 2.5).toFixed(1));
}

function limpiarTextoOpcional(valor?: string | null): string | null {
  if (typeof valor !== 'string') return null;
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : null;
}

@Injectable()
export class EvaluacionesService {
  constructor(
    @InjectRepository(PruebaEntity)
    private readonly repo: Repository<PruebaEntity>,
  ) {}

  async crear(dto: CreatePruebaDto): Promise<Prueba> {
    const susPuntaje = calcularPuntajeSus(dto.susRespuestas);
    const nueva = this.repo.create({
      id: randomUUID(),
      nombreEvaluacion: dto.nombreEvaluacion,
      pantallaEvaluada: dto.pantallaEvaluada,
      evaluador: dto.evaluador,
      participanteCodigo: limpiarTextoOpcional(dto.participanteCodigo),
      objetivo: limpiarTextoOpcional(dto.objetivo),
      alcance: limpiarTextoOpcional(dto.alcance),
      criteriosExito: limpiarTextoOpcional(dto.criteriosExito),
      susRespuestasJson:
        dto.susRespuestas && dto.susRespuestas.length === 10
          ? JSON.stringify(dto.susRespuestas)
          : null,
      susPuntaje,
      fecha: new Date().toISOString(),
      tareas: dto.tareas.map((t, orden) => ({ id: randomUUID(), ...t, orden })),
      observaciones: dto.observaciones.map((o, orden) => ({
        id: randomUUID(),
        ...o,
        orden,
      })),
    });
    await this.repo.save(nueva);
    return this.aPrueba(nueva);
  }

  async actualizar(
    id: string,
    dto: CreatePruebaDto,
  ): Promise<Prueba | undefined> {
    const existente = await this.repo.findOne({ where: { id } });
    if (!existente) return undefined;

    const susPuntaje = calcularPuntajeSus(dto.susRespuestas);
    const susRespuestasJson =
      dto.susRespuestas && dto.susRespuestas.length === 10
        ? JSON.stringify(dto.susRespuestas)
        : null;

    await this.repo.manager.transaction(async (m) => {
      await m.delete(TareaEntity, { prueba: { id } });
      await m.delete(ObservacionEntity, { prueba: { id } });

      await m.update(
        PruebaEntity,
        { id },
        {
          nombreEvaluacion: dto.nombreEvaluacion,
          pantallaEvaluada: dto.pantallaEvaluada,
          evaluador: dto.evaluador,
          participanteCodigo: limpiarTextoOpcional(dto.participanteCodigo),
          objetivo: limpiarTextoOpcional(dto.objetivo),
          alcance: limpiarTextoOpcional(dto.alcance),
          criteriosExito: limpiarTextoOpcional(dto.criteriosExito),
          susRespuestasJson,
          susPuntaje,
        },
      );

      if (dto.tareas.length > 0) {
        await m.insert(
          TareaEntity,
          dto.tareas.map((t, orden) => ({
            id: randomUUID(),
            ...t,
            orden,
            prueba: { id },
          })),
        );
      }

      if (dto.observaciones.length > 0) {
        await m.insert(
          ObservacionEntity,
          dto.observaciones.map((o, orden) => ({
            id: randomUUID(),
            ...o,
            orden,
            prueba: { id },
          })),
        );
      }
    });

    return this.obtenerUna(id);
  }

  // Las mas recientes primero, igual que en la version en memoria.
  async listar(): Promise<Prueba[]> {
    const pruebas = await this.repo.find({
      relations: { tareas: true, observaciones: true },
      order: {
        fecha: 'DESC',
        tareas: { orden: 'ASC' },
        observaciones: { orden: 'ASC' },
      },
    });
    return pruebas.map((p) => this.aPrueba(p));
  }

  async obtenerUna(id: string): Promise<Prueba | undefined> {
    const prueba = await this.repo.findOne({
      where: { id },
      relations: { tareas: true, observaciones: true },
      order: { tareas: { orden: 'ASC' }, observaciones: { orden: 'ASC' } },
    });
    return prueba ? this.aPrueba(prueba) : undefined;
  }

  // Borra las tareas y observaciones de forma explicita: con `remove` y
  // cascade, TypeORM solo pone su pruebaId en NULL y quedan huerfanas.
  async eliminar(id: string): Promise<boolean> {
    if (!(await this.repo.existsBy({ id }))) return false;
    await this.repo.manager.transaction(async (m) => {
      await m.delete(TareaEntity, { prueba: { id } });
      await m.delete(ObservacionEntity, { prueba: { id } });
      await m.delete(PruebaEntity, { id });
    });
    return true;
  }

  // Devuelve exactamente la misma estructura que exponia la API antes de
  // tener base de datos (sin columnas internas como `orden`).
  private aPrueba(p: PruebaEntity): Prueba {
    let susRespuestas: number[] | null = null;
    if (p.susRespuestasJson) {
      try {
        const parsed = JSON.parse(p.susRespuestasJson);
        if (Array.isArray(parsed) && parsed.length === 10) {
          susRespuestas = parsed;
        }
      } catch {
        susRespuestas = null;
      }
    }

    return {
      id: p.id,
      nombreEvaluacion: p.nombreEvaluacion,
      pantallaEvaluada: p.pantallaEvaluada,
      evaluador: p.evaluador,
      participanteCodigo: p.participanteCodigo ?? null,
      objetivo: p.objetivo ?? null,
      alcance: p.alcance ?? null,
      criteriosExito: p.criteriosExito ?? null,
      susRespuestas,
      susPuntaje: p.susPuntaje ?? null,
      fecha: p.fecha,
      tareas: p.tareas.map((t) => ({
        id: t.id,
        descripcion: t.descripcion,
        tiempoSegundos: t.tiempoSegundos,
        exito: t.exito,
        errores: t.errores,
      })),
      observaciones: p.observaciones.map((o) => ({
        id: o.id,
        texto: o.texto,
        severidad: o.severidad,
      })),
    };
  }
}
