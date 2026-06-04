import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsInt, IsOptional, Min } from 'class-validator';

export class AcceptReportDto {
  @ApiProperty({ example: 20450 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  technicianEmployeeNumber!: number;

  @ApiPropertyOptional({ example: '2026-06-04T14:20:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  acceptedAt?: Date;
}
