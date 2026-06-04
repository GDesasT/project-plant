import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ReportStatus } from '../../../generated/prisma/client';
import { reportMetrics } from '../../common/utils/time-metrics';
import { PrismaService } from '../../database/prisma.service';
import { AcceptReportDto } from './dto/accept-report.dto';
import { CreateReportDto } from './dto/create-report.dto';
import { FinishReportDto } from './dto/finish-report.dto';
import { ReportQueryDto } from './dto/report-query.dto';

const includeReportRelations = {
  leader: true,
  technician: true,
  area: true,
  machine: { include: { line: { include: { area: true } } } },
  tooling: true,
} satisfies Prisma.MaintenanceReportInclude;

@Injectable()
export class MaintenanceService {
  constructor(private readonly prisma: PrismaService) {}

  async createReport(dto: CreateReportDto) {
    const [leader, machine] = await Promise.all([
      this.prisma.user.findUnique({
        where: { employeeNumber: dto.leaderEmployeeNumber },
      }),
      this.prisma.machine.findUnique({
        where: { id: dto.machineId },
        include: { line: true },
      }),
    ]);

    if (!leader) {
      throw new BadRequestException('Leader employee does not exist.');
    }

    if (!machine || machine.line.areaId !== dto.areaId) {
      throw new BadRequestException(
        'Machine does not belong to the selected area.',
      );
    }

    const report = await this.prisma.maintenanceReport.create({
      data: {
        ...dto,
        startedAt: dto.startedAt ?? new Date(),
        leaderName: leader.name,
        status: ReportStatus.ABIERTO,
      },
      include: includeReportRelations,
    });

    return this.present(report);
  }

  async findMany(query: ReportQueryDto) {
    const where = this.buildWhere(query);
    const skip = (query.page - 1) * query.perPage;

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.maintenanceReport.count({ where }),
      this.prisma.maintenanceReport.findMany({
        where,
        include: includeReportRelations,
        orderBy: { [query.sortBy]: query.sortDir },
        skip,
        take: query.perPage,
      }),
    ]);

    return {
      data: rows.map((row) => this.present(row)),
      meta: {
        total,
        page: query.page,
        perPage: query.perPage,
        lastPage: Math.max(1, Math.ceil(total / query.perPage)),
      },
    };
  }

  async findOne(id: number) {
    const report = await this.prisma.maintenanceReport.findUnique({
      where: { id },
      include: includeReportRelations,
    });

    if (!report) {
      throw new NotFoundException('Report not found.');
    }

    return this.present(report);
  }

  async acceptReport(id: number, dto: AcceptReportDto) {
    const [report, technician] = await Promise.all([
      this.prisma.maintenanceReport.findUnique({ where: { id } }),
      this.prisma.user.findUnique({
        where: { employeeNumber: dto.technicianEmployeeNumber },
      }),
    ]);

    if (!report) {
      throw new NotFoundException('Report not found.');
    }

    if (!technician) {
      throw new BadRequestException('Technician employee does not exist.');
    }

    if (report.status === ReportStatus.OK) {
      throw new BadRequestException(
        'Finished reports cannot be accepted again.',
      );
    }

    const updated = await this.prisma.maintenanceReport.update({
      where: { id },
      data: {
        technicianEmployeeNumber: dto.technicianEmployeeNumber,
        technicianName: technician.name,
        acceptedAt: dto.acceptedAt ?? new Date(),
        status: ReportStatus.EN_MANTENIMIENTO,
      },
      include: includeReportRelations,
    });

    return this.present(updated);
  }

  async finishReport(id: number, dto: FinishReportDto) {
    const report = await this.prisma.maintenanceReport.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException('Report not found.');
    }

    if (!report.acceptedAt) {
      throw new BadRequestException(
        'Report must be accepted before finishing.',
      );
    }

    const updated = await this.prisma.maintenanceReport.update({
      where: { id },
      data: {
        resultDescription: dto.resultDescription,
        sparePartUsed: dto.sparePartUsed,
        finishedAt: dto.finishedAt ?? new Date(),
        status: ReportStatus.OK,
      },
      include: includeReportRelations,
    });

    return this.present(updated);
  }

  buildWhere(query: ReportQueryDto): Prisma.MaintenanceReportWhereInput {
    return {
      ...(query.status ? { status: query.status } : {}),
      ...(query.areaId ? { areaId: query.areaId } : {}),
      ...(query.machineId ? { machineId: query.machineId } : {}),
      ...(query.lineId ? { machine: { lineId: query.lineId } } : {}),
      ...(query.leaderEmployeeNumber
        ? { leaderEmployeeNumber: query.leaderEmployeeNumber }
        : {}),
      ...(query.technicianEmployeeNumber
        ? { technicianEmployeeNumber: query.technicianEmployeeNumber }
        : {}),
      ...(query.hasTechnician === true
        ? { technicianEmployeeNumber: { not: null } }
        : {}),
      ...(query.hasTechnician === false
        ? { technicianEmployeeNumber: null }
        : {}),
      ...(query.hasFinished === true ? { finishedAt: { not: null } } : {}),
      ...(query.hasFinished === false ? { finishedAt: null } : {}),
      ...(query.from || query.to
        ? {
            startedAt: {
              ...(query.from ? { gte: query.from } : {}),
              ...(query.to ? { lte: query.to } : {}),
            },
          }
        : {}),
      ...(query.q
        ? {
            OR: [
              { failure: { contains: query.q, mode: 'insensitive' } },
              {
                failureDescription: { contains: query.q, mode: 'insensitive' },
              },
              { resultDescription: { contains: query.q, mode: 'insensitive' } },
              { sparePartUsed: { contains: query.q, mode: 'insensitive' } },
              { leaderName: { contains: query.q, mode: 'insensitive' } },
              { technicianName: { contains: query.q, mode: 'insensitive' } },
              { machine: { name: { contains: query.q, mode: 'insensitive' } } },
              { area: { name: { contains: query.q, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };
  }

  present(
    report: Prisma.MaintenanceReportGetPayload<{
      include: typeof includeReportRelations;
    }>,
  ) {
    const line = report.machine.line;
    const metrics = reportMetrics(report);

    return {
      id: report.id,
      status: report.status,
      leader: report.leader,
      technician: report.technician,
      location: {
        area: report.area,
        line,
        machine: report.machine,
        tooling: report.tooling,
      },
      refs: {
        areaId: report.areaId,
        lineId: line.id,
        machineId: report.machineId,
        toolingId: report.toolingId,
        leaderEmployeeNumber: report.leaderEmployeeNumber,
        technicianEmployeeNumber: report.technicianEmployeeNumber,
      },
      details: {
        failure: report.failure,
        scrap: report.scrap,
        department: report.department,
        shift: report.shift,
        failureDescription: report.failureDescription,
        resultDescription: report.resultDescription,
        sparePartUsed: report.sparePartUsed,
      },
      timestamps: {
        startedAt: report.startedAt,
        acceptedAt: report.acceptedAt,
        finishedAt: report.finishedAt,
        createdAt: report.createdAt,
        updatedAt: report.updatedAt,
      },
      metrics,
      display: {
        leaderName: report.leaderName,
        technicianName: report.technicianName,
        areaName: report.area.name,
        lineName: line.name,
        machineName: report.machine.name,
        toolingName: report.tooling?.name ?? null,
      },
    };
  }
}
