import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateAreaDto } from './dto/create-area.dto';
import { CreateLineDto } from './dto/create-line.dto';
import { CreateMachineDto } from './dto/create-machine.dto';
import { CreateToolingDto } from './dto/create-tooling.dto';

@Injectable()
export class CatalogsService {
  constructor(private readonly prisma: PrismaService) {}

  createArea(dto: CreateAreaDto) {
    return this.prisma.area.create({ data: dto });
  }

  listAreas() {
    return this.prisma.area.findMany({
      where: { isActive: true },
      include: { lines: true },
      orderBy: { name: 'asc' },
    });
  }

  createLine(dto: CreateLineDto) {
    return this.prisma.line.create({ data: dto });
  }

  listLines(areaId?: number) {
    return this.prisma.line.findMany({
      where: { isActive: true, ...(areaId ? { areaId } : {}) },
      include: { area: true },
      orderBy: [{ areaId: 'asc' }, { name: 'asc' }],
    });
  }

  createMachine(dto: CreateMachineDto) {
    return this.prisma.machine.create({ data: dto });
  }

  listMachines(lineId?: number, areaId?: number) {
    return this.prisma.machine.findMany({
      where: {
        isActive: true,
        ...(lineId ? { lineId } : {}),
        ...(areaId ? { line: { areaId } } : {}),
      },
      include: { line: { include: { area: true } } },
      orderBy: [{ lineId: 'asc' }, { name: 'asc' }],
    });
  }

  createTooling(dto: CreateToolingDto) {
    return this.prisma.tooling.create({ data: dto });
  }

  listTooling(lineId?: number) {
    return this.prisma.tooling.findMany({
      where: { isActive: true, ...(lineId ? { lineId } : {}) },
      include: { line: { include: { area: true } } },
      orderBy: [{ lineId: 'asc' }, { name: 'asc' }],
    });
  }
}
