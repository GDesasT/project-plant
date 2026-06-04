import { Injectable } from '@nestjs/common';
import { ReportStatus } from '../../../generated/prisma/client';
import {
  reportMetrics,
  secondsToHours,
  secondsToMinutes,
} from '../../common/utils/time-metrics';
import { PrismaService } from '../../database/prisma.service';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';

type AnalyticsReport = {
  startedAt: Date;
  acceptedAt?: Date | null;
  finishedAt?: Date | null;
  area: { name: string };
  machine: { name: string; line: { name: string } };
};

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(query: AnalyticsQueryDto) {
    const reports = await this.prisma.maintenanceReport.findMany({
      where: {
        ...(query.areaId ? { areaId: query.areaId } : {}),
        ...(query.machineId ? { machineId: query.machineId } : {}),
        ...(query.lineId ? { machine: { lineId: query.lineId } } : {}),
        ...(query.from || query.to
          ? {
              startedAt: {
                ...(query.from ? { gte: query.from } : {}),
                ...(query.to ? { lte: query.to } : {}),
              },
            }
          : {}),
      },
      include: {
        area: true,
        machine: { include: { line: true } },
      },
    });

    const total = reports.length;
    const downtimeSeconds = reports.reduce(
      (sum, report) => sum + (reportMetrics(report).totalSeconds ?? 0),
      0,
    );
    const reactionSamples = reports
      .map((report) => reportMetrics(report).reactionSeconds)
      .filter((seconds): seconds is number => seconds !== null);
    const reactionAvgSeconds = reactionSamples.length
      ? reactionSamples.reduce((sum, seconds) => sum + seconds, 0) /
        reactionSamples.length
      : 0;
    const mttrSeconds = total ? downtimeSeconds / total : 0;

    return {
      app: 'project-plant-api',
      module: 'maintenance',
      timestamp: new Date().toISOString(),
      period: {
        from: query.from ?? null,
        to: query.to ?? null,
      },
      kpis: {
        totalReports: total,
        open: reports.filter((r) => r.status === ReportStatus.ABIERTO).length,
        inMaintenance: reports.filter(
          (r) => r.status === ReportStatus.EN_MANTENIMIENTO,
        ).length,
        finished: reports.filter((r) => r.status === ReportStatus.OK).length,
        downtimeTotalHours: secondsToHours(downtimeSeconds),
        mttrHours: secondsToHours(mttrSeconds),
        mttrMinutes: secondsToMinutes(mttrSeconds),
        reactionAvgMinutes: secondsToMinutes(reactionAvgSeconds),
      },
      byStatus: Object.values(ReportStatus).map((status) => {
        const count = reports.filter(
          (report) => report.status === status,
        ).length;
        return {
          status,
          count,
          percentage: total ? Number(((count / total) * 100).toFixed(1)) : 0,
        };
      }),
      topMachines: this.topBy(reports, (report) => report.machine.name),
      topLines: this.topBy(reports, (report) => report.machine.line.name),
      topAreas: this.topBy(reports, (report) => report.area.name),
    };
  }

  private topBy(
    rows: AnalyticsReport[],
    keyFn: (row: AnalyticsReport) => string,
  ) {
    const map = new Map<string, { count: number; downtimeSeconds: number }>();

    rows.forEach((row) => {
      const key = keyFn(row);
      const current = map.get(key) ?? { count: 0, downtimeSeconds: 0 };
      current.count += 1;
      current.downtimeSeconds += reportMetrics(row).totalSeconds ?? 0;
      map.set(key, current);
    });

    return [...map.entries()]
      .map(([name, value]) => ({
        name,
        count: value.count,
        downtimeHours: secondsToHours(value.downtimeSeconds),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }
}
