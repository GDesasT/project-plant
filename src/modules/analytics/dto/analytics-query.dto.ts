import { Type } from 'class-transformer';
import { IsDate, IsInt, IsOptional, Min } from 'class-validator';

export class AnalyticsQueryDto {
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  from?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  to?: Date;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  areaId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  lineId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  machineId?: number;
}
