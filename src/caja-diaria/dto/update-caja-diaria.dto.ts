import { PartialType } from '@nestjs/mapped-types';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { CreateCajaDiariaDto } from './create-caja-diaria.dto';

// Permite actualizar parcialmente la información de la caja diaria
export class UpdateCajaDiariaDto extends PartialType(
  CreateCajaDiariaDto,
) {
  @IsString()
  @IsOptional()
  estado?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  saldoFinal?: number;
}
