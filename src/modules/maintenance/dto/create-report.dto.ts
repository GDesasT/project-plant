import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateReportDto {
  @ApiProperty({ example: 10203 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  leaderEmployeeNumber!: number;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  areaId!: number;

  @ApiProperty({ example: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  machineId!: number;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  toolingId?: number;

  @ApiProperty({ example: 'Fuga hidraulica' })
  @IsString()
  @MaxLength(180)
  failure!: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  scrap = 0;

  @ApiPropertyOptional({ example: 'Produccion' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  department?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  shift?: string;

  @ApiPropertyOptional({ example: 'La maquina se detuvo durante ciclo.' })
  @IsOptional()
  @IsString()
  failureDescription?: string;

  @ApiPropertyOptional({ example: '2026-06-04T14:00:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startedAt?: Date;
}
