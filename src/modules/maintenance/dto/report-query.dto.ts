import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ReportStatus } from '../../../../generated/prisma/enums';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class ReportQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ReportStatus })
  @IsOptional()
  @IsEnum(ReportStatus)
  status?: ReportStatus;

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

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  leaderEmployeeNumber?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  technicianEmployeeNumber?: number;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  hasTechnician?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  hasFinished?: boolean;

  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  from?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  to?: Date;

  @ApiPropertyOptional({
    enum: ['startedAt', 'acceptedAt', 'finishedAt', 'status'],
  })
  @IsOptional()
  @IsIn(['startedAt', 'acceptedAt', 'finishedAt', 'status'])
  sortBy: 'startedAt' | 'acceptedAt' | 'finishedAt' | 'status' = 'startedAt';

  @ApiPropertyOptional({ enum: ['asc', 'desc'] })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortDir: 'asc' | 'desc' = 'desc';
}
