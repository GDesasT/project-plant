/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-base-to-string */
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  StreamableFile,
} from '@nestjs/common';
import ExcelJS from 'exceljs';
import { ReportStatus } from '../../../generated/prisma/enums';
import { Prisma } from '../../../generated/prisma/client';
import {
  legacyArea,
  legacyLine,
  legacyMachine,
  legacyPrettyReport,
  legacyReport,
  legacyTooling,
  legacyUser,
  toPrismaRole,
  toPrismaStatus,
} from '../../common/legacy/downtime-legacy';
import { PrismaService } from '../../database/prisma.service';

const reportInclude = {
  leader: true,
  technician: true,
  area: true,
  machine: { include: { line: { include: { area: true } } } },
  tooling: true,
} satisfies Prisma.MaintenanceReportInclude;

type AnyQuery = Record<string, any>;
@Injectable()
export class LegacyDowntimeService {
  private readonly appName = 'mantenimiento-tiempos';

  constructor(private readonly prisma: PrismaService) {}

  async users() {
    const users = await this.prisma.user.findMany({
      orderBy: { employeeNumber: 'asc' },
    });
    return users.map(legacyUser);
  }

  async createUser(body: AnyQuery) {
    const role = String(body.role ?? '').toLowerCase();
    if (!['tecnico', 'técnico', 'lider', 'líder'].includes(role)) {
      throw new BadRequestException({
        role: ['El rol debe ser uno de los siguientes: tecnico, lider.'],
      });
    }
    const user = await this.prisma.user.create({
      data: {
        employeeNumber: Number(body.employee_number),
        name: String(body.name),
        role: toPrismaRole(body.role),
        shift: body.turno ?? null,
      },
    });
    return {
      message: 'Usuario creado correctamente.',
      usuario: legacyUser(user),
    };
  }

  async showUser(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { employeeNumber: id },
    });
    if (!user)
      throw new NotFoundException({ message: 'Usuario no encontrado.' });
    return legacyUser(user);
  }

  async updateUser(id: number, body: AnyQuery) {
    await this.showUser(id);
    const user = await this.prisma.user.update({
      where: { employeeNumber: id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name) } : {}),
        ...(body.role !== undefined ? { role: toPrismaRole(body.role) } : {}),
        ...(body.turno !== undefined ? { shift: body.turno } : {}),
      },
    });
    return {
      message: 'Usuario actualizado correctamente.',
      usuario: legacyUser(user),
    };
  }

  async deleteUser(id: number) {
    await this.showUser(id);
    await this.prisma.user.delete({ where: { employeeNumber: id } });
    return { message: 'Usuario eliminado correctamente.' };
  }

  async areas() {
    const areas = await this.prisma.area.findMany({ orderBy: { id: 'asc' } });
    return areas.map(legacyArea);
  }

  async createArea(body: AnyQuery) {
    const area = await this.prisma.area.create({
      data: { name: String(body.name) },
    });
    return legacyArea(area);
  }

  async showArea(id: number) {
    const area = await this.prisma.area.findUnique({ where: { id } });
    if (!area) throw new NotFoundException({ message: 'Área no encontrada.' });
    return legacyArea(area);
  }

  async updateArea(id: number, body: AnyQuery) {
    await this.showArea(id);
    const area = await this.prisma.area.update({
      where: { id },
      data: { name: String(body.name) },
    });
    return legacyArea(area);
  }

  async deleteArea(id: number) {
    await this.showArea(id);
    await this.prisma.area.delete({ where: { id } });
    return { message: 'Área eliminada correctamente.' };
  }

  async lines(areaId?: number) {
    const lines = await this.prisma.line.findMany({
      where: areaId ? { areaId } : {},
      orderBy: { id: 'asc' },
    });
    return lines.map(legacyLine);
  }

  async createLine(body: AnyQuery) {
    const line = await this.prisma.line.create({
      data: { name: String(body.name), areaId: Number(body.area_id) },
    });
    return { message: 'Linea creado correctamente.', linea: legacyLine(line) };
  }

  async showLine(id: number) {
    const line = await this.prisma.line.findUnique({ where: { id } });
    if (!line) throw new NotFoundException({ message: 'Linea no encontrado.' });
    return legacyLine(line);
  }

  async updateLine(id: number, body: AnyQuery) {
    await this.showLine(id);
    const line = await this.prisma.line.update({
      where: { id },
      data: { name: String(body.name), areaId: Number(body.area_id) },
    });
    return legacyLine(line);
  }

  async deleteLine(id: number) {
    await this.showLine(id);
    await this.prisma.line.delete({ where: { id } });
    return { message: 'Línea eliminada correctamente.' };
  }

  async machines(filter?: { lineId?: number; areaId?: number; q?: string }) {
    const machines = await this.prisma.machine.findMany({
      where: {
        ...(filter?.lineId ? { lineId: filter.lineId } : {}),
        ...(filter?.areaId ? { line: { areaId: filter.areaId } } : {}),
        ...(filter?.q
          ? { name: { contains: filter.q, mode: 'insensitive' } }
          : {}),
      },
      include: { line: { include: { area: true } } },
      orderBy: { id: 'asc' },
    });
    return machines.map(legacyMachine);
  }

  async createMachine(body: AnyQuery) {
    const machine = await this.prisma.machine.create({
      data: { name: String(body.name), lineId: Number(body.linea_id) },
    });
    return {
      message: 'Máquina creada correctamente.',
      maquina: legacyMachine(machine),
    };
  }

  async showMachine(id: number) {
    const machine = await this.prisma.machine.findUnique({
      where: { id },
      include: { line: { include: { area: true } } },
    });
    if (!machine)
      throw new NotFoundException({ message: 'Máquina no encontrada.' });
    return legacyMachine(machine);
  }

  async updateMachine(id: number, body: AnyQuery) {
    await this.showMachine(id);
    const machine = await this.prisma.machine.update({
      where: { id },
      data: { name: String(body.name), lineId: Number(body.linea_id) },
    });
    return legacyMachine(machine);
  }

  async deleteMachine(id: number) {
    await this.showMachine(id);
    await this.prisma.machine.delete({ where: { id } });
    return { message: 'Máquina eliminada correctamente.' };
  }

  async tooling(lineId?: number) {
    const rows = await this.prisma.tooling.findMany({
      where: lineId ? { lineId } : {},
      orderBy: { id: 'asc' },
    });
    return rows.map(legacyTooling);
  }

  async createTooling(body: AnyQuery) {
    const tooling = await this.prisma.tooling.create({
      data: { name: String(body.name), lineId: Number(body.linea_id) },
    });
    return {
      message: 'Herramental creado correctamente.',
      herramental: legacyTooling(tooling),
    };
  }

  async showTooling(id: number) {
    const tooling = await this.prisma.tooling.findUnique({ where: { id } });
    if (!tooling)
      throw new NotFoundException({ message: 'Herramental no encontrado.' });
    return legacyTooling(tooling);
  }

  async updateTooling(id: number, body: AnyQuery) {
    await this.showTooling(id);
    const tooling = await this.prisma.tooling.update({
      where: { id },
      data: { name: String(body.name), lineId: Number(body.linea_id) },
    });
    return {
      message: 'Herramental actualizado correctamente.',
      herramental: legacyTooling(tooling),
    };
  }

  async deleteTooling(id: number) {
    await this.showTooling(id);
    await this.prisma.tooling.delete({ where: { id } });
    return { message: 'Herramental eliminado correctamente.' };
  }

  async reports(query: AnyQuery, areaId?: number) {
    const page = Math.max(1, Number(query.page ?? 1));
    const perPage = Math.min(Number(query.per_page ?? 50), 200);
    const where = this.reportWhere(query, areaId);
    const orderBy = this.reportOrder(query);
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.maintenanceReport.count({ where }),
      this.prisma.maintenanceReport.findMany({
        where,
        include: reportInclude,
        orderBy,
        skip: (page - 1) * perPage,
        take: perPage,
      }),
    ]);
    const data = rows.map((row) =>
      query.pretty === 'true' || query.view === 'pretty'
        ? legacyPrettyReport(row)
        : legacyReport(row),
    );
    return this.paginate(data, total, page, perPage);
  }

  async pendingByArea(areaId: number, query: AnyQuery) {
    return this.reports({ ...query, has_fin: 'false' }, areaId);
  }

  async createReport(body: AnyQuery, areaId?: number, query?: AnyQuery) {
    const employeeNumber = Number(body.employee_number);
    const machineId = Number(body.maquina_id);
    const [creator, machine] = await Promise.all([
      this.prisma.user.findUnique({ where: { employeeNumber } }),
      this.prisma.machine.findUnique({
        where: { id: machineId },
        include: { line: { include: { area: true } } },
      }),
    ]);
    if (!creator)
      throw new BadRequestException('employee_number does not exist.');
    if (!machine) throw new BadRequestException('maquina_id does not exist.');
    if (areaId && machine.line.areaId !== areaId) {
      throw new BadRequestException({
        message: 'La máquina no pertenece a esta área.',
      });
    }
    if (
      !['lider', 'leader'].includes(
        String(legacyUser(creator)?.role).toLowerCase(),
      )
    ) {
      throw new ForbiddenException({
        message: 'Solo los líderes pueden crear reportes.',
      });
    }
    const fifteenAgo = new Date(Date.now() - 15 * 60 * 1000);
    const active = await this.prisma.maintenanceReport.findFirst({
      where: {
        machineId,
        startedAt: { gte: fifteenAgo },
        status: { in: [ReportStatus.ABIERTO, ReportStatus.EN_MANTENIMIENTO] },
      },
    });
    if (active) {
      throw new BadRequestException({
        message:
          'Ya existe un reporte activo para esta máquina en los últimos 15 minutos.',
      });
    }
    const report = await this.prisma.maintenanceReport.create({
      data: {
        leaderEmployeeNumber: employeeNumber,
        leaderName: creator.name,
        areaId: machine.line.areaId,
        machineId,
        status: ReportStatus.ABIERTO,
        failure: body.falla ?? 'por definir',
        department: body.departamento ?? null,
        shift: String(body.turno),
        failureDescription: String(body.descripcion_falla),
        toolingId: body.herramental_id ? Number(body.herramental_id) : null,
        resultDescription: body.descripcion_resultado ?? '',
        sparePartUsed: body.refaccion_utilizada ?? null,
        startedAt: new Date(),
        acceptedAt: null,
        finishedAt: null,
        technicianEmployeeNumber: null,
        technicianName: null,
        scrap:
          body.scrap === undefined || body.scrap === null
            ? 0
            : Number(body.scrap),
      },
      include: reportInclude,
    });
    return query?.pretty === 'true' || query?.view === 'pretty'
      ? legacyPrettyReport(report)
      : legacyReport(report);
  }

  async acceptReport(id: number, body: AnyQuery, query?: AnyQuery) {
    const report = await this.prisma.maintenanceReport.findUnique({
      where: { id },
    });
    if (!report)
      throw new NotFoundException({ message: 'Reporte no encontrado.' });
    const technician = await this.prisma.user.findUnique({
      where: { employeeNumber: Number(body.tecnico_employee_number) },
    });
    if (!technician)
      throw new BadRequestException('tecnico_employee_number does not exist.');
    if (
      !['tecnico', 'technician'].includes(
        String(legacyUser(technician)?.role).toLowerCase(),
      )
    ) {
      throw new ForbiddenException({
        message: 'Solo los técnicos pueden aceptar reportes.',
      });
    }
    if (report.acceptedAt) {
      throw new ConflictException({
        message: 'El reporte ya fue aceptado por un técnico.',
      });
    }
    if (report.status === ReportStatus.OK) {
      throw new ConflictException({ message: 'El reporte ya fue finalizado.' });
    }
    const updated = await this.prisma.maintenanceReport.update({
      where: { id },
      data: {
        technicianEmployeeNumber: technician.employeeNumber,
        technicianName: technician.name,
        acceptedAt: new Date(),
        status: ReportStatus.EN_MANTENIMIENTO,
        oneHourAlertSent: false,
      },
      include: reportInclude,
    });
    return query?.pretty === 'true' || query?.view === 'pretty'
      ? legacyPrettyReport(updated)
      : legacyReport(updated);
  }

  async finishReport(id: number, body: AnyQuery, query?: AnyQuery) {
    const report = await this.prisma.maintenanceReport.findUnique({
      where: { id },
    });
    if (!report)
      throw new NotFoundException({ message: 'Reporte no encontrado.' });
    if (report.status === ReportStatus.OK) {
      throw new ConflictException({
        message: 'El reporte ya está finalizado.',
      });
    }
    const updated = await this.prisma.maintenanceReport.update({
      where: { id },
      data: {
        resultDescription: String(body.descripcion_resultado),
        sparePartUsed: body.refaccion_utilizada ?? null,
        department: String(body.departamento),
        scrap: body.scrap === undefined ? report.scrap : Number(body.scrap),
        status: ReportStatus.OK,
        finishedAt: new Date(),
      },
      include: reportInclude,
    });
    return query?.pretty === 'true' || query?.view === 'pretty'
      ? legacyPrettyReport(updated)
      : legacyReport(updated);
  }

  async lookup(query: AnyQuery) {
    const out: AnyQuery = {};
    if (query.maquina_id) {
      const machine = await this.prisma.machine.findUnique({
        where: { id: Number(query.maquina_id) },
        include: { line: { include: { area: true } } },
      });
      if (machine) {
        out.maquina = { id: machine.id, name: machine.name };
        out.linea = { id: machine.line?.id, name: machine.line?.name };
        out.area = {
          id: machine.line?.area?.id,
          name: machine.line?.area?.name,
        };
      }
    }
    if (query.linea_id) {
      const line = await this.prisma.line.findUnique({
        where: { id: Number(query.linea_id) },
        include: { area: true, machines: true },
      });
      if (line) {
        out.linea = { id: line.id, name: line.name };
        out.area = { id: line.area?.id, name: line.area?.name };
        out.maquinas = line.machines.map((m) => ({ id: m.id, name: m.name }));
      }
    }
    if (query.employee_number) {
      const user = await this.prisma.user.findUnique({
        where: { employeeNumber: Number(query.employee_number) },
      });
      if (user)
        out.lider = { employee_number: user.employeeNumber, name: user.name };
    }
    if (query.tecnico_employee_number) {
      const user = await this.prisma.user.findUnique({
        where: { employeeNumber: Number(query.tecnico_employee_number) },
      });
      if (user)
        out.tecnico = { employee_number: user.employeeNumber, name: user.name };
    }
    return out;
  }

  async exportReports(query: AnyQuery, areaId?: number) {
    const rows = await this.prisma.maintenanceReport.findMany({
      where: this.reportWhere(query, areaId),
      include: reportInclude,
      orderBy: this.reportOrder(query),
    });
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Reportes');
    sheet.columns = [
      { header: 'ID', key: 'id' },
      { header: 'Area', key: 'area_nombre' },
      { header: 'Linea', key: 'linea_nombre' },
      { header: 'Maquina', key: 'maquina_nombre' },
      { header: 'Herramental', key: 'herramental_nombre' },
      { header: 'Status', key: 'status' },
      { header: 'Turno', key: 'turno' },
      { header: 'Lider', key: 'lider_nombre' },
      { header: 'Tecnico', key: 'tecnico_nombre' },
      { header: 'Falla', key: 'descripcion_falla' },
      { header: 'Resultado', key: 'descripcion_resultado' },
      { header: 'Departamento', key: 'departamento' },
      { header: 'Scrap', key: 'scrap' },
      { header: 'Inicio', key: 'inicio' },
      { header: 'Aceptado', key: 'aceptado_en' },
      { header: 'Fin', key: 'fin' },
    ];
    rows.map(legacyReport).forEach((row) => sheet.addRow(row));
    const buffer = await workbook.xlsx.writeBuffer();
    return new StreamableFile(Buffer.from(buffer), {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      disposition: 'attachment; filename="historial_reportes.xlsx"',
    });
  }

  async stats(query: AnyQuery, kind: string) {
    const [desde, hasta] = this.period(query);
    const rows = await this.statsRows(query, desde, hasta);
    const reports = rows.map(legacyReport);
    const response = (data: AnyQuery) => ({
      app: this.appName,
      timestamp: new Date().toISOString(),
      periodo: {
        desde: this.dateOnly(desde),
        hasta: this.dateOnly(hasta),
      },
      data,
    });
    const total = reports.length;
    const downtime = reports.reduce(
      (sum, r) => sum + (r.tiempo_total_segundos ?? 0),
      0,
    );
    const mttr = total ? downtime / total : 0;
    const mtbf = this.mtbfSeconds(reports);
    const abiertos = reports.filter((r) => r.status === 'abierto').length;
    const enMantenimiento = reports.filter(
      (r) => r.status === 'en_mantenimiento',
    ).length;
    const finalizados = reports.filter((r) => r.status === 'OK').length;

    if (kind === 'health') {
      const dayAgo = new Date(Date.now() - 24 * 3600 * 1000);
      const [r24h, totalReports, totalMachines, totalAreas] = await Promise.all(
        [
          this.prisma.maintenanceReport.count({
            where: { startedAt: { gte: dayAgo } },
          }),
          this.prisma.maintenanceReport.count(),
          this.prisma.machine.count(),
          this.prisma.area.count(),
        ],
      );
      return {
        app: this.appName,
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        database: 'connected',
        actividad: {
          reportes_ultimas_24h: r24h,
          total_reportes: totalReports,
          total_maquinas: totalMachines,
          total_areas: totalAreas,
        },
      };
    }
    if (kind === 'mttr') {
      return response({
        mttr: {
          segundos: this.round(mttr),
          minutos: this.round(mttr / 60),
          horas: this.round(mttr / 3600),
        },
        contexto: {
          total_reportes: total,
          downtime_total_segundos: this.round(downtime),
          downtime_total_horas: this.round(downtime / 3600),
        },
      });
    }
    if (kind === 'mtbf') {
      return response({
        mtbf: {
          segundos: this.round(mtbf),
          minutos: this.round(mtbf / 60),
          horas: this.round(mtbf / 3600),
        },
        contexto: { total_reportes: total },
      });
    }
    if (kind === 'tiempo-total') {
      return response({
        tiempo_total: {
          segundos: this.round(downtime),
          minutos: this.round(downtime / 60),
          horas: this.round(downtime / 3600),
        },
        contexto: {
          total_reportes: total,
          promedio_por_reporte_minutos: this.round(
            (total ? downtime / total : 0) / 60,
          ),
          promedio_por_reporte_horas: this.round(
            (total ? downtime / total : 0) / 3600,
          ),
        },
      });
    }
    if (kind === 'reportes-abiertos') {
      return response({
        reportes_abiertos: {
          total_activos: abiertos + enMantenimiento,
          abiertos,
          en_mantenimiento: enMantenimiento,
        },
        contexto: {
          total_reportes_filtrados: total,
          porcentaje_activos: total
            ? this.round(((abiertos + enMantenimiento) / total) * 100)
            : 0,
        },
      });
    }
    if (kind === 'graficas') {
      return response({
        top_lineas: this.top(reports, 'linea_nombre', 'nombre', 'downtime'),
        top_maquinas: this.top(reports, 'maquina_nombre', 'nombre', 'downtime'),
        top_departamentos: this.top(reports, 'departamento', 'nombre', 'count'),
        por_turno: this.byTurno(reports),
        mttr_por_maquina: this.mttrByMachine(reports),
        mtbf_por_maquina: this.mtbfByMachine(reports),
        serie_diaria: this.dailySeries(reports, desde, hasta),
        reportes_por_dia: this.reportsByDay(reports),
      });
    }
    if (kind === 'tiempo-real') {
      const active = await this.prisma.maintenanceReport.findMany({
        where: {
          status: { in: [ReportStatus.ABIERTO, ReportStatus.EN_MANTENIMIENTO] },
        },
        include: reportInclude,
        orderBy: { startedAt: 'asc' },
      });
      const mapped = active.map(legacyReport).map((r) => ({
        id: r.id,
        status: r.status,
        falla: r.falla,
        departamento: r.departamento,
        turno: r.turno,
        maquina: r.maquina_nombre,
        linea: r.linea_nombre,
        area: r.area_nombre,
        inicio: r.inicio,
        aceptado_en: r.aceptado_en,
        tiempo_transcurrido_minutos: this.round(
          (r.tiempo_total_segundos ?? 0) / 60,
          1,
        ),
        lider: r.lider_nombre,
        tecnico: r.tecnico_nombre,
      }));
      return {
        app: this.appName,
        timestamp: new Date().toISOString(),
        data: {
          resumen: {
            total_activos: mapped.length,
            abiertos: mapped.filter((r) => r.status === 'abierto').length,
            en_mantenimiento: mapped.filter(
              (r) => r.status === 'en_mantenimiento',
            ).length,
          },
          reportes: mapped,
        },
      };
    }
    if (kind === 'areas') {
      return response({ por_area: this.groupArea(reports) });
    }
    if (kind === 'herramentales' || kind === 'scrap') {
      return response(
        this.toolingStats(reports.filter((r) => r.herramental_id)),
      );
    }
    if (kind === 'tecnicos') {
      return response({ por_tecnico: this.groupTechnicians(reports) });
    }
    if (kind === 'catalogos') {
      const [areas, lineas, maquinas, departments] = await Promise.all([
        this.prisma.area.findMany({
          orderBy: { name: 'asc' },
          select: { id: true, name: true },
        }),
        this.prisma.line.findMany({
          orderBy: { name: 'asc' },
          select: {
            id: true,
            name: true,
            areaId: true,
            area: { select: { id: true, name: true } },
          },
        }),
        this.prisma.machine.findMany({
          orderBy: { name: 'asc' },
          select: {
            id: true,
            name: true,
            lineId: true,
            line: { select: { id: true, name: true, areaId: true } },
          },
        }),
        this.prisma.maintenanceReport.findMany({
          where: { department: { not: null } },
          distinct: ['department'],
          select: { department: true },
          orderBy: { department: 'asc' },
        }),
      ]);
      return {
        app: this.appName,
        data: {
          areas,
          lineas: lineas.map((l) => ({
            id: l.id,
            name: l.name,
            area_id: l.areaId,
            area: l.area,
          })),
          maquinas: maquinas.map((m) => ({
            id: m.id,
            name: m.name,
            linea_id: m.lineId,
            linea: m.line,
          })),
          departamentos: departments.map((d) => d.department).filter(Boolean),
          turnos: ['1', '2', '3'],
        },
      };
    }
    if (kind === 'tendencias') {
      return response({
        agrupacion: query.agrupacion ?? 'semanal',
        tendencia: this.trends(reports, query.agrupacion ?? 'semanal'),
      });
    }
    return response({
      kpis: {
        total_reportes: total,
        abiertos,
        en_mantenimiento: enMantenimiento,
        finalizados,
        mttr_horas: this.round(mttr / 3600),
        mttr_minutos: this.round(mttr / 60),
        mtbf_horas: this.round(mtbf / 3600),
        downtime_total_horas: this.round(downtime / 3600),
        reaccion_promedio_minutos: this.round(
          (this.avg(
            reports
              .map((r) => r.tiempo_reaccion_segundos)
              .filter(Boolean) as number[],
          ) ?? 0) / 60,
        ),
      },
      distribucion_status: [
        {
          status: 'abierto',
          count: abiertos,
          porcentaje: total ? this.round((abiertos / total) * 100, 1) : 0,
        },
        {
          status: 'en_mantenimiento',
          count: enMantenimiento,
          porcentaje: total
            ? this.round((enMantenimiento / total) * 100, 1)
            : 0,
        },
        {
          status: 'OK',
          count: finalizados,
          porcentaje: total ? this.round((finalizados / total) * 100, 1) : 0,
        },
      ],
      distribucion_turno: this.distribucionTurno(reports),
    });
  }

  async toolingStatsEndpoint(query: AnyQuery) {
    const [desde, hasta] = this.period({
      desde: query.desde,
      hasta: query.hasta,
    });
    const rows = await this.prisma.maintenanceReport.findMany({
      where: {
        toolingId: { not: null },
        startedAt: { gte: desde, lte: hasta },
      },
      include: reportInclude,
    });
    const reports = rows.map(legacyReport);
    const data = this.toolingStats(reports);
    return {
      periodo: { desde: this.dateOnly(desde), hasta: this.dateOnly(hasta) },
      resumen: data.resumen,
      por_maquina: data.por_maquina,
      top_10_herramentales: data.top_herramentales,
      estadisticas_herramentales: data.top_herramentales.map((h: any) => ({
        herramental_nombre: h.herramental,
        total_fallos: h.total_fallos,
        tiempo_total_minutos: h.downtime_total_minutos,
        tiempo_promedio_minutos: h.downtime_promedio_minutos,
      })),
    };
  }

  private reportWhere(
    query: AnyQuery,
    areaId?: number,
  ): Prisma.MaintenanceReportWhereInput {
    const statusList = this.csv(query.status)
      .map(toPrismaStatus)
      .filter(Boolean) as ReportStatus[];
    return {
      ...(areaId ? { areaId } : {}),
      ...(query.id ? { id: { in: this.csv(query.id).map(Number) } } : {}),
      ...(statusList.length ? { status: { in: statusList } } : {}),
      ...(query.turno ? { shift: { in: this.csv(query.turno) } } : {}),
      ...(query.area_id
        ? { areaId: { in: this.csv(query.area_id).map(Number) } }
        : {}),
      ...(query.maquina_id
        ? { machineId: { in: this.csv(query.maquina_id).map(Number) } }
        : {}),
      ...(query.linea_id
        ? { machine: { lineId: { in: this.csv(query.linea_id).map(Number) } } }
        : {}),
      ...(query.employee_number
        ? {
            leaderEmployeeNumber: {
              in: this.csv(query.employee_number).map(Number),
            },
          }
        : {}),
      ...(query.tecnico_employee_number
        ? {
            technicianEmployeeNumber: {
              in: this.csv(query.tecnico_employee_number).map(Number),
            },
          }
        : {}),
      ...(query.has_tecnico === 'true'
        ? { technicianEmployeeNumber: { not: null } }
        : {}),
      ...(query.has_tecnico === 'false'
        ? { technicianEmployeeNumber: null }
        : {}),
      ...(query.has_fin === 'true' ? { finishedAt: { not: null } } : {}),
      ...(query.has_fin === 'false'
        ? { finishedAt: null, status: { not: ReportStatus.OK } }
        : {}),
      ...(query.scrap !== undefined ? { scrap: Number(query.scrap) } : {}),
      ...this.dateWhere(query),
      ...(query.q
        ? {
            OR: [
              { failure: { contains: String(query.q), mode: 'insensitive' } },
              {
                failureDescription: {
                  contains: String(query.q),
                  mode: 'insensitive',
                },
              },
              {
                resultDescription: {
                  contains: String(query.q),
                  mode: 'insensitive',
                },
              },
              {
                sparePartUsed: {
                  contains: String(query.q),
                  mode: 'insensitive',
                },
              },
              {
                leaderName: { contains: String(query.q), mode: 'insensitive' },
              },
              {
                technicianName: {
                  contains: String(query.q),
                  mode: 'insensitive',
                },
              },
              {
                machine: {
                  name: { contains: String(query.q), mode: 'insensitive' },
                },
              },
              {
                machine: {
                  line: {
                    name: { contains: String(query.q), mode: 'insensitive' },
                  },
                },
              },
              {
                area: {
                  name: { contains: String(query.q), mode: 'insensitive' },
                },
              },
            ],
          }
        : {}),
    };
  }

  private dateWhere(query: AnyQuery): Prisma.MaintenanceReportWhereInput {
    if (query.day) {
      const start = this.startOfDay(new Date(String(query.day)));
      return { startedAt: { gte: start, lte: this.endOfDay(start) } };
    }
    if (query.from || query.to) {
      const start = query.from
        ? this.startOfDay(new Date(String(query.from)))
        : undefined;
      const end = query.to
        ? this.endOfDay(new Date(String(query.to)))
        : start
          ? this.endOfDay(start)
          : undefined;
      return {
        startedAt: {
          ...(start ? { gte: start } : {}),
          ...(end ? { lte: end } : {}),
        },
      };
    }
    const today = this.startOfDay(new Date());
    return { startedAt: { gte: today, lte: this.endOfDay(today) } };
  }

  private reportOrder(
    query: AnyQuery,
  ): Prisma.MaintenanceReportOrderByWithRelationInput {
    const map: Record<
      string,
      keyof Prisma.MaintenanceReportOrderByWithRelationInput
    > = {
      inicio: 'startedAt',
      aceptado_en: 'acceptedAt',
      fin: 'finishedAt',
      status: 'status',
      maquina_id: 'machineId',
      area_id: 'areaId',
      created_at: 'createdAt',
      updated_at: 'updatedAt',
    };
    return {
      [map[String(query.sort_by ?? 'inicio')] ?? 'startedAt']:
        query.sort_dir === 'asc' ? 'asc' : 'desc',
    };
  }

  private paginate(
    data: unknown[],
    total: number,
    page: number,
    perPage: number,
  ) {
    return {
      current_page: page,
      data,
      first_page_url: null,
      from: total ? (page - 1) * perPage + 1 : null,
      last_page: Math.max(1, Math.ceil(total / perPage)),
      last_page_url: null,
      links: [],
      next_page_url: null,
      path: null,
      per_page: perPage,
      prev_page_url: null,
      to: total ? (page - 1) * perPage + data.length : null,
      total,
    };
  }

  private period(query: AnyQuery): [Date, Date] {
    if (query.day) {
      const start = this.startOfDay(new Date(String(query.day)));
      return [start, this.endOfDay(start)];
    }
    if (query.month) {
      const start = this.startOfDay(new Date(`${query.month}-01`));
      return [start, this.endOfMonth(start)];
    }
    const from = query.desde ?? query.inicio ?? query.from ?? query.to;
    const to = query.hasta ?? query.fin ?? query.to;
    if (from) {
      const start = this.startOfDay(new Date(String(from)));
      return [
        start,
        to ? this.endOfDay(new Date(String(to))) : this.endOfDay(start),
      ];
    }
    const end = this.endOfDay(new Date());
    const start = this.startOfDay(new Date());
    start.setMonth(start.getMonth() - 1);
    return [start, end];
  }

  private async statsRows(query: AnyQuery, desde: Date, hasta: Date) {
    return this.prisma.maintenanceReport.findMany({
      where: {
        startedAt: { gte: desde, lte: hasta },
        ...(query.area_id
          ? { areaId: { in: this.csv(query.area_id).map(Number) } }
          : {}),
        ...(query.linea_id
          ? {
              machine: { lineId: { in: this.csv(query.linea_id).map(Number) } },
            }
          : {}),
        ...(query.turno ? { shift: { in: this.csv(query.turno) } } : {}),
        ...(query.departamento
          ? { department: { in: this.csv(query.departamento) } }
          : {}),
      },
      include: reportInclude,
    });
  }

  private csv(value: unknown) {
    if (Array.isArray(value)) return value.map(String);
    return String(value ?? '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  }

  private startOfDay(date: Date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private endOfDay(date: Date) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  private endOfMonth(date: Date) {
    const d = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    return this.endOfDay(d);
  }

  private dateOnly(date: Date) {
    return date.toISOString().slice(0, 10);
  }

  private round(value: number, decimals = 2) {
    return Number(value.toFixed(decimals));
  }

  private avg(values: number[]) {
    return values.length
      ? values.reduce((a, b) => a + b, 0) / values.length
      : 0;
  }

  private mtbfSeconds(reports: any[]) {
    const grouped = this.groupBy(reports, (r) => r.maquina_id);
    const gaps: number[] = [];
    for (const rows of grouped.values()) {
      const sorted = rows.sort(
        (a, b) => new Date(a.inicio).getTime() - new Date(b.inicio).getTime(),
      );
      for (let i = 0; i < sorted.length - 1; i += 1) {
        if (sorted[i].fin && sorted[i + 1].inicio) {
          const gap =
            (new Date(sorted[i + 1].inicio).getTime() -
              new Date(sorted[i].fin).getTime()) /
            1000;
          if (gap > 0) gaps.push(gap);
        }
      }
    }
    return this.avg(gaps);
  }

  private groupBy<T>(
    rows: T[],
    key: (row: T) => string | number | null | undefined,
  ) {
    const map = new Map<string, T[]>();
    rows.forEach((row) => {
      const k = String(key(row) ?? 'N/A');
      map.set(k, [...(map.get(k) ?? []), row]);
    });
    return map;
  }

  private top(
    reports: any[],
    field: string,
    label: string,
    mode: 'downtime' | 'count',
  ) {
    return [...this.groupBy(reports, (r) => r[field] ?? 'Sin dato').entries()]
      .map(([name, rows]) => ({
        [label]: name,
        ...(mode === 'count'
          ? { count: rows.length }
          : {
              total_reportes: rows.length,
              downtime_horas: this.round(
                rows.reduce((s, r) => s + (r.tiempo_total_segundos ?? 0), 0) /
                  3600,
              ),
            }),
      }))
      .sort(
        (a: any, b: any) =>
          (b.downtime_horas ?? b.count) - (a.downtime_horas ?? a.count),
      )
      .slice(0, 10);
  }

  private byTurno(reports: any[]) {
    return [...this.groupBy(reports, (r) => this.turnoLabel(r.turno)).entries()]
      .map(([turno, rows]) => ({
        turno,
        total_reportes: rows.length,
        downtime_horas: this.round(
          rows.reduce((s, r) => s + (r.tiempo_total_segundos ?? 0), 0) / 3600,
        ),
      }))
      .sort((a, b) => a.turno.localeCompare(b.turno));
  }

  private distribucionTurno(reports: any[]) {
    return [...this.groupBy(reports, (r) => this.turnoLabel(r.turno)).entries()]
      .map(([turno, rows]) => ({ turno, count: rows.length }))
      .sort((a, b) => a.turno.localeCompare(b.turno));
  }

  private turnoLabel(turno: unknown) {
    if (String(turno) === '1') return 'A';
    if (String(turno) === '2') return 'B';
    if (String(turno) === '3') return 'C';
    return turno ? String(turno) : 'N/A';
  }

  private mttrByMachine(reports: any[]) {
    return [
      ...this.groupBy(
        reports,
        (r) => r.maquina_nombre ?? 'Sin máquina',
      ).entries(),
    ]
      .map(([nombre, rows]) => {
        const downtime = rows.reduce(
          (s, r) => s + (r.tiempo_total_segundos ?? 0),
          0,
        );
        const mttr = rows.length ? downtime / rows.length : 0;
        return {
          nombre,
          mttr_horas: this.round(mttr / 3600),
          mttr_minutos: this.round(mttr / 60),
          total: rows.length,
        };
      })
      .sort((a, b) => b.mttr_horas - a.mttr_horas)
      .slice(0, 10);
  }

  private mtbfByMachine(reports: any[]) {
    return [...this.groupBy(reports, (r) => r.maquina_id).entries()]
      .map(([, rows]) => ({
        nombre: rows[0]?.maquina_nombre ?? 'Sin máquina',
        mtbf_horas: this.round(this.mtbfSeconds(rows) / 3600),
      }))
      .filter((r) => r.mtbf_horas > 0)
      .sort((a, b) => b.mtbf_horas - a.mtbf_horas)
      .slice(0, 10);
  }

  private dailySeries(reports: any[], desde: Date, hasta: Date) {
    const out: Array<{
      fecha: string;
      total_reportes: number;
      mttr_horas: number;
      downtime_horas: number;
    }> = [];
    const cursor = this.startOfDay(desde);
    while (cursor <= hasta) {
      const day = this.dateOnly(cursor);
      const rows = reports.filter(
        (r) => r.inicio && this.dateOnly(new Date(r.inicio)) === day,
      );
      const downtime = rows.reduce(
        (s, r) => s + (r.tiempo_total_segundos ?? 0),
        0,
      );
      out.push({
        fecha: day,
        total_reportes: rows.length,
        mttr_horas: this.round(
          (rows.length ? downtime / rows.length : 0) / 3600,
        ),
        downtime_horas: this.round(downtime / 3600),
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    return out;
  }

  private reportsByDay(reports: any[]) {
    return [
      ...this.groupBy(reports, (r) =>
        r.inicio ? this.dateOnly(new Date(r.inicio)) : 'unknown',
      ).entries(),
    ]
      .filter(([day]) => day !== 'unknown')
      .map(([fecha, rows]) => ({
        fecha,
        total: rows.length,
        abiertos: rows.filter((r) => r.status === 'abierto').length,
        en_mantenimiento: rows.filter((r) => r.status === 'en_mantenimiento')
          .length,
        finalizados: rows.filter((r) => r.status === 'OK').length,
      }))
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
  }

  private groupArea(reports: any[]) {
    return [
      ...this.groupBy(reports, (r) => r.area_nombre ?? 'Sin área').entries(),
    ]
      .map(([area, rows]) => {
        const downtime = rows.reduce(
          (s, r) => s + (r.tiempo_total_segundos ?? 0),
          0,
        );
        return {
          area,
          total_reportes: rows.length,
          abiertos: rows.filter((r) => r.status === 'abierto').length,
          en_mantenimiento: rows.filter((r) => r.status === 'en_mantenimiento')
            .length,
          finalizados: rows.filter((r) => r.status === 'OK').length,
          downtime_horas: this.round(downtime / 3600),
          mttr_horas: this.round(
            (rows.length ? downtime / rows.length : 0) / 3600,
          ),
        };
      })
      .sort((a, b) => b.total_reportes - a.total_reportes);
  }

  private toolingStats(reports: any[]) {
    const times = reports
      .map((r) => (r.fin ? (r.tiempo_total_segundos ?? 0) / 60 : 0))
      .filter((v) => v > 0);
    const topHerramentales = [
      ...this.groupBy(reports, (r) => r.herramental_id).entries(),
    ]
      .map(([, rows]) => {
        const downtime = rows.reduce(
          (s, r) => s + (r.fin ? (r.tiempo_total_segundos ?? 0) / 60 : 0),
          0,
        );
        return {
          herramental: rows[0]?.herramental_nombre ?? 'Desconocido',
          total_fallos: rows.length,
          downtime_total_minutos: this.round(downtime),
          downtime_promedio_minutos: this.round(
            rows.length ? downtime / rows.length : 0,
          ),
        };
      })
      .sort((a, b) => b.total_fallos - a.total_fallos)
      .slice(0, 10);
    const porMaquina = [...this.groupBy(reports, (r) => r.maquina_id).entries()]
      .map(([, rows]) => ({
        maquina: rows[0]?.maquina_nombre ?? 'Desconocida',
        linea: rows[0]?.linea_nombre,
        area: rows[0]?.area_nombre,
        total_fallas: rows.length,
        downtime_minutos: this.round(
          rows.reduce(
            (s, r) => s + (r.fin ? (r.tiempo_total_segundos ?? 0) / 60 : 0),
            0,
          ),
        ),
      }))
      .sort((a, b) => b.total_fallas - a.total_fallas);
    return {
      resumen: {
        total_fallas: reports.length,
        mttr_minutos: this.round(this.avg(times)),
        downtime_total_minutos: this.round(times.reduce((a, b) => a + b, 0)),
        downtime_total_horas: this.round(times.reduce((a, b) => a + b, 0) / 60),
      },
      top_herramentales: topHerramentales,
      por_maquina: porMaquina,
    };
  }

  private groupTechnicians(reports: any[]) {
    return [
      ...this.groupBy(
        reports.filter((r) => r.tecnico_nombre),
        (r) => r.tecnico_nombre,
      ).entries(),
    ]
      .map(([tecnico, rows]) => {
        const downtime = rows.reduce(
          (s, r) => s + (r.tiempo_total_segundos ?? 0),
          0,
        );
        return {
          tecnico,
          total_asignados: rows.length,
          finalizados: rows.filter((r) => r.status === 'OK').length,
          en_proceso: rows.filter((r) => r.status === 'en_mantenimiento')
            .length,
          mttr_promedio_horas: this.round(
            (rows.length ? downtime / rows.length : 0) / 3600,
          ),
          mttr_promedio_minutos: this.round(
            (rows.length ? downtime / rows.length : 0) / 60,
          ),
          downtime_total_horas: this.round(downtime / 3600),
        };
      })
      .sort((a, b) => b.total_asignados - a.total_asignados);
  }

  private trends(reports: any[], agrupacion: string) {
    const keyFn = (r: any) => {
      const d = new Date(r.inicio);
      if (agrupacion === 'mensual')
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const start = new Date(d.getFullYear(), 0, 1);
      const week = Math.ceil(
        ((d.getTime() - start.getTime()) / 86400000 + start.getDay() + 1) / 7,
      );
      return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
    };
    return [...this.groupBy(reports, keyFn).entries()]
      .map(([periodo, rows]) => {
        const downtime = rows.reduce(
          (s, r) => s + (r.tiempo_total_segundos ?? 0),
          0,
        );
        return {
          periodo,
          total_reportes: rows.length,
          mttr_horas: this.round(
            (rows.length ? downtime / rows.length : 0) / 3600,
          ),
          downtime_horas: this.round(downtime / 3600),
          finalizados: rows.filter((r) => r.status === 'OK').length,
          abiertos: rows.filter((r) => r.status === 'abierto').length,
        };
      })
      .sort((a, b) => a.periodo.localeCompare(b.periodo));
  }
}
