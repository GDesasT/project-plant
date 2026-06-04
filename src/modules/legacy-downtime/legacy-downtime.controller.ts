import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LegacyDowntimeService } from './legacy-downtime.service';

type AnyQuery = Record<string, any>;

@ApiTags('downtime-legacy-compatible')
@Controller()
export class LegacyDowntimeController {
  constructor(private readonly legacy: LegacyDowntimeService) {}

  @Get('user')
  users() {
    return this.legacy.users();
  }

  @Post('user')
  createUser(@Body() body: AnyQuery) {
    return this.legacy.createUser(body);
  }

  @Get('user/:id')
  showUser(@Param('id', ParseIntPipe) id: number) {
    return this.legacy.showUser(id);
  }

  @Put('user/:id')
  updateUser(@Param('id', ParseIntPipe) id: number, @Body() body: AnyQuery) {
    return this.legacy.updateUser(id, body);
  }

  @Delete('user/:id')
  deleteUser(@Param('id', ParseIntPipe) id: number) {
    return this.legacy.deleteUser(id);
  }

  @Get('areas')
  areas() {
    return this.legacy.areas();
  }

  @Post('areas')
  createArea(@Body() body: AnyQuery) {
    return this.legacy.createArea(body);
  }

  @Get('areas/:area')
  showArea(@Param('area', ParseIntPipe) area: number) {
    return this.legacy.showArea(area);
  }

  @Put('areas/:area')
  updateArea(
    @Param('area', ParseIntPipe) area: number,
    @Body() body: AnyQuery,
  ) {
    return this.legacy.updateArea(area, body);
  }

  @Delete('areas/:area')
  deleteArea(@Param('area', ParseIntPipe) area: number) {
    return this.legacy.deleteArea(area);
  }

  @Get('lineas')
  lines() {
    return this.legacy.lines();
  }

  @Post('lineas')
  createLine(@Body() body: AnyQuery) {
    return this.legacy.createLine(body);
  }

  @Get('lineas/:linea')
  showLine(@Param('linea', ParseIntPipe) linea: number) {
    return this.legacy.showLine(linea);
  }

  @Put('lineas/:linea')
  updateLine(
    @Param('linea', ParseIntPipe) linea: number,
    @Body() body: AnyQuery,
  ) {
    return this.legacy.updateLine(linea, body);
  }

  @Delete('lineas/:linea')
  deleteLine(@Param('linea', ParseIntPipe) linea: number) {
    return this.legacy.deleteLine(linea);
  }

  @Get('areas/:area/lineas')
  linesByArea(@Param('area', ParseIntPipe) area: number) {
    return this.legacy.lines(area);
  }

  @Get('maquinas')
  machines() {
    return this.legacy.machines();
  }

  @Post('maquinas')
  createMachine(@Body() body: AnyQuery) {
    return this.legacy.createMachine(body);
  }

  @Get('maquinas-with-relations')
  machinesWithRelations() {
    return this.legacy.machines();
  }

  @Get('maquinas/search/:name')
  searchMachines(@Param('name') name: string) {
    return this.legacy.machines({ q: name });
  }

  @Get('maquinas/:id/relations')
  showMachineRelations(@Param('id', ParseIntPipe) id: number) {
    return this.legacy.showMachine(id);
  }

  @Get('maquinas/:maquina')
  showMachine(@Param('maquina', ParseIntPipe) maquina: number) {
    return this.legacy.showMachine(maquina);
  }

  @Put('maquinas/:maquina')
  updateMachine(
    @Param('maquina', ParseIntPipe) maquina: number,
    @Body() body: AnyQuery,
  ) {
    return this.legacy.updateMachine(maquina, body);
  }

  @Delete('maquinas/:maquina')
  deleteMachine(@Param('maquina', ParseIntPipe) maquina: number) {
    return this.legacy.deleteMachine(maquina);
  }

  @Get('lineas/:linea/maquinas')
  machinesByLine(@Param('linea', ParseIntPipe) linea: number) {
    return this.legacy.machines({ lineId: linea });
  }

  @Get('areas/:area/maquinas')
  machinesByArea(@Param('area', ParseIntPipe) area: number) {
    return this.legacy.machines({ areaId: area });
  }

  @Get('herramentales')
  tooling() {
    return this.legacy.tooling();
  }

  @Post('herramentales')
  createTooling(@Body() body: AnyQuery) {
    return this.legacy.createTooling(body);
  }

  @Get('herramentales/:herramental')
  showTooling(@Param('herramental', ParseIntPipe) herramental: number) {
    return this.legacy.showTooling(herramental);
  }

  @Put('herramentales/:herramental')
  updateTooling(
    @Param('herramental', ParseIntPipe) herramental: number,
    @Body() body: AnyQuery,
  ) {
    return this.legacy.updateTooling(herramental, body);
  }

  @Delete('herramentales/:herramental')
  deleteTooling(@Param('herramental', ParseIntPipe) herramental: number) {
    return this.legacy.deleteTooling(herramental);
  }

  @Get('lineas/:linea/herramentales')
  toolingByLine(@Param('linea', ParseIntPipe) linea: number) {
    return this.legacy.tooling(linea);
  }

  @Get('reportes/lookup')
  lookup(@Query() query: AnyQuery) {
    return this.legacy.lookup(query);
  }

  @Get('reportes/exportarexcel')
  exportReports(@Query() query: AnyQuery) {
    return this.legacy.exportReports(query);
  }

  @Get('reportes')
  reports(@Query() query: AnyQuery) {
    return this.legacy.reports(query);
  }

  @Post('reportes')
  createReport(@Body() body: AnyQuery, @Query() query: AnyQuery) {
    return this.legacy.createReport(body, undefined, query);
  }

  @Post('reportes/:reporte/aceptar')
  acceptReport(
    @Param('reporte', ParseIntPipe) reporte: number,
    @Body() body: AnyQuery,
    @Query() query: AnyQuery,
  ) {
    return this.legacy.acceptReport(reporte, body, query);
  }

  @Post('reportes/:reporte/finalizar')
  finishReport(
    @Param('reporte', ParseIntPipe) reporte: number,
    @Body() body: AnyQuery,
    @Query() query: AnyQuery,
  ) {
    return this.legacy.finishReport(reporte, body, query);
  }

  @Get('areas/:area/reportes/exportarexcel')
  exportReportsByArea(
    @Param('area', ParseIntPipe) area: number,
    @Query() query: AnyQuery,
  ) {
    return this.legacy.exportReports(query, area);
  }

  @Get('areas/:area/reportes/pendientes')
  pendingReportsByArea(
    @Param('area', ParseIntPipe) area: number,
    @Query() query: AnyQuery,
  ) {
    return this.legacy.pendingByArea(area, query);
  }

  @Get('areas/:area/reportes')
  reportsByArea(
    @Param('area', ParseIntPipe) area: number,
    @Query() query: AnyQuery,
  ) {
    return this.legacy.reports(query, area);
  }

  @Post('areas/:area/reportes')
  createReportByArea(
    @Param('area', ParseIntPipe) area: number,
    @Body() body: AnyQuery,
    @Query() query: AnyQuery,
  ) {
    return this.legacy.createReport(body, area, query);
  }

  @Get('herramentales-estadisticas')
  toolingStats(@Query() query: AnyQuery) {
    return this.legacy.toolingStatsEndpoint(query);
  }

  @Get('estadisticas/health')
  statsHealth(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'health');
  }

  @Get('estadisticas/resumen')
  statsSummary(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'resumen');
  }

  @Get('estadisticas/mttr')
  statsMttr(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'mttr');
  }

  @Get('estadisticas/mtbf')
  statsMtbf(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'mtbf');
  }

  @Get('estadisticas/tiempo-total')
  statsTotalTime(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'tiempo-total');
  }

  @Get('estadisticas/reportes-abiertos')
  statsOpenReports(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'reportes-abiertos');
  }

  @Get('estadisticas/graficas')
  statsCharts(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'graficas');
  }

  @Get('estadisticas/scrap')
  statsScrap(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'scrap');
  }

  @Get('estadisticas/tendencias')
  statsTrends(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'tendencias');
  }

  @Get('estadisticas/tiempo-real')
  statsRealtime(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'tiempo-real');
  }

  @Get('estadisticas/areas')
  statsAreas(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'areas');
  }

  @Get('estadisticas/herramentales')
  statsTooling(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'herramentales');
  }

  @Get('estadisticas/tecnicos')
  statsTechnicians(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'tecnicos');
  }

  @Get('estadisticas/catalogos')
  statsCatalogs(@Query() query: AnyQuery) {
    return this.legacy.stats(query, 'catalogos');
  }
}
