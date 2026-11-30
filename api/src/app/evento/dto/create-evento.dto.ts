import { CreateEventoPayload } from '@cfp-platform/shared-types';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateEventoDto implements CreateEventoPayload {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  nome!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  endereco!: string;

  @IsInt()
  @Min(1)
  capacidade!: number;

  @IsDateString({ strict: true })
  data!: string;
}
