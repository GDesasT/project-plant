import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AcceptReportDto } from './dto/accept-report.dto';
import { CreateReportDto } from './dto/create-report.dto';
import { FinishReportDto } from './dto/finish-report.dto';
import { ReportQueryDto } from './dto/report-query.dto';
import { MaintenanceService } from './maintenance.service';

@ApiTags('maintenance')
@Controller('maintenance/reports')
export class MaintenanceController {
  constructor(private readonly maintenance: MaintenanceService) {}

  @Post()
  create(@Body() dto: CreateReportDto) {
    return this.maintenance.createReport(dto);
  }

  @Get()
  findMany(@Query() query: ReportQueryDto) {
    return this.maintenance.findMany(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.maintenance.findOne(id);
  }

  @Post(':id/accept')
  accept(@Param('id', ParseIntPipe) id: number, @Body() dto: AcceptReportDto) {
    return this.maintenance.acceptReport(id, dto);
  }

  @Post(':id/finish')
  finish(@Param('id', ParseIntPipe) id: number, @Body() dto: FinishReportDto) {
    return this.maintenance.finishReport(id, dto);
  }
}
