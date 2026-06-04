import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import { CatalogsService } from './catalogs.service';
import { CreateAreaDto } from './dto/create-area.dto';
import { CreateLineDto } from './dto/create-line.dto';
import { CreateMachineDto } from './dto/create-machine.dto';
import { CreateToolingDto } from './dto/create-tooling.dto';

class CatalogFilterDto {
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
}

@ApiTags('catalogs')
@Controller('catalogs')
export class CatalogsController {
  constructor(private readonly catalogs: CatalogsService) {}

  @Post('areas')
  createArea(@Body() dto: CreateAreaDto) {
    return this.catalogs.createArea(dto);
  }

  @Get('areas')
  listAreas() {
    return this.catalogs.listAreas();
  }

  @Post('lines')
  createLine(@Body() dto: CreateLineDto) {
    return this.catalogs.createLine(dto);
  }

  @Get('lines')
  listLines(@Query() query: CatalogFilterDto) {
    return this.catalogs.listLines(query.areaId);
  }

  @Post('machines')
  createMachine(@Body() dto: CreateMachineDto) {
    return this.catalogs.createMachine(dto);
  }

  @Get('machines')
  listMachines(@Query() query: CatalogFilterDto) {
    return this.catalogs.listMachines(query.lineId, query.areaId);
  }

  @Post('tooling')
  createTooling(@Body() dto: CreateToolingDto) {
    return this.catalogs.createTooling(dto);
  }

  @Get('tooling')
  listTooling(@Query() query: CatalogFilterDto) {
    return this.catalogs.listTooling(query.lineId);
  }
}
