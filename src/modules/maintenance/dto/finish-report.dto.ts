import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString, MaxLength } from 'class-validator';

export class FinishReportDto {
  @ApiPropertyOptional({ example: 'Se reemplazo sensor y se libero maquina.' })
  @IsOptional()
  @IsString()
  resultDescription?: string;

  @ApiPropertyOptional({ example: 'Sensor inductivo M12' })
  @IsOptional()
  @IsString()
  @MaxLength(180)
  sparePartUsed?: string;

  @ApiPropertyOptional({ example: '2026-06-04T15:10:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  finishedAt?: Date;
}
