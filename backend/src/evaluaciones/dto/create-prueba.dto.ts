import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

// Todos los mensajes van en espanol y nombran el campo, porque el
// formulario los muestra tal cual (hallazgo H4-1 del diagnostico).

export class CreateTareaDto {
  @IsString({ message: 'La descripción de la tarea debe ser un texto' })
  @IsNotEmpty({ message: 'La descripción de la tarea es obligatoria' })
  descripcion: string;

  @IsNumber({}, { message: 'El tiempo de la tarea debe ser un número' })
  @IsPositive({ message: 'El tiempo debe ser mayor a 0 segundos' })
  tiempoSegundos: number;

  @IsBoolean({ message: 'Indica si la tarea se completó o no' })
  exito: boolean;

  @IsInt({ message: 'Los errores deben ser un número entero' })
  @Min(0, { message: 'Los errores no pueden ser negativos' })
  errores: number;
}

export class CreateObservacionDto {
  @IsString({ message: 'La observación debe ser un texto' })
  @IsNotEmpty({ message: 'La observación no puede estar vacía' })
  texto: string;

  @IsIn(['baja', 'media', 'alta'], {
    message: 'La severidad debe ser baja, media o alta',
  })
  severidad: 'baja' | 'media' | 'alta';
}

export class CreatePruebaDto {
  @IsString({ message: 'El nombre de la evaluación debe ser un texto' })
  @IsNotEmpty({ message: 'El nombre de la evaluación es obligatorio' })
  nombreEvaluacion: string;

  @IsString({ message: 'La pantalla evaluada debe ser un texto' })
  @IsNotEmpty({ message: 'Indica qué pantalla se evaluó' })
  pantallaEvaluada: string;

  @IsString({ message: 'El evaluador debe ser un texto' })
  @IsNotEmpty({ message: 'El evaluador es obligatorio' })
  evaluador: string;

  @IsOptional()
  @IsString({ message: 'El código del participante debe ser un texto' })
  participanteCodigo?: string | null;

  @IsOptional()
  @IsString({ message: 'El objetivo debe ser un texto' })
  objetivo?: string | null;

  @IsOptional()
  @IsString({ message: 'El alcance debe ser un texto' })
  alcance?: string | null;

  @IsOptional()
  @IsString({ message: 'Los criterios de éxito deben ser un texto' })
  criteriosExito?: string | null;

  @IsOptional()
  @IsArray({ message: 'Las respuestas SUS deben enviarse como una lista de 10 valores' })
  @ArrayMinSize(10, { message: 'El cuestionario SUS requiere exactamente 10 respuestas' })
  @ArrayMaxSize(10, { message: 'El cuestionario SUS requiere exactamente 10 respuestas' })
  @IsInt({ each: true, message: 'Cada respuesta SUS debe ser un número entero entre 1 y 5' })
  @Min(1, { each: true, message: 'Cada respuesta SUS debe ser mínimo 1' })
  @Max(5, { each: true, message: 'Cada respuesta SUS debe ser máximo 5' })
  susRespuestas?: number[] | null;

  @IsArray({ message: 'Las tareas deben enviarse como una lista' })
  @ArrayMinSize(1, { message: 'Agrega al menos una tarea evaluada' })
  @ValidateNested({ each: true })
  @Type(() => CreateTareaDto)
  tareas: CreateTareaDto[];

  @IsArray({ message: 'Las observaciones deben enviarse como una lista' })
  @ValidateNested({ each: true })
  @Type(() => CreateObservacionDto)
  observaciones: CreateObservacionDto[];
}
