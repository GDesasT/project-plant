/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-redundant-type-constituents */
import { ReportStatus, UserRole } from '../../../generated/prisma/enums';

export const toLegacyRole = (role?: UserRole | string | null) => {
  if (!role) return role;
  const value = String(role).toLowerCase();
  if (value === 'leader' || value === 'lider') return 'lider';
  if (value === 'technician' || value === 'tecnico') return 'tecnico';
  if (value === 'admin') return 'admin';
  return 'user';
};

export const toPrismaRole = (role?: string | null) => {
  const value = String(role ?? '').toLowerCase();
  if (['lider', 'líder', 'leader'].includes(value)) return UserRole.LEADER;
  if (['tecnico', 'técnico', 'technician'].includes(value)) {
    return UserRole.TECHNICIAN;
  }
  if (value === 'admin') return UserRole.ADMIN;
  return UserRole.USER;
};

export const toLegacyStatus = (status?: ReportStatus | string | null) => {
  if (!status) return status;
  const value = String(status);
  if (value === ReportStatus.ABIERTO || value === 'ABIERTO') return 'abierto';
  if (value === ReportStatus.EN_MANTENIMIENTO || value === 'EN_MANTENIMIENTO') {
    return 'en_mantenimiento';
  }
  if (value === ReportStatus.OK || value === 'OK') return 'OK';
  if (value === ReportStatus.CANCELADO || value === 'CANCELADO')
    return 'cancelado';
  return value;
};

export const toPrismaStatus = (status?: string | null) => {
  const value = String(status ?? '')
    .trim()
    .toLowerCase();
  if (['ok', 'o.k.', 'okay', 'finalizado', 'cerrado'].includes(value)) {
    return ReportStatus.OK;
  }
  if (['mtto', 'mantenimiento', 'en_mantenimiento'].includes(value)) {
    return ReportStatus.EN_MANTENIMIENTO;
  }
  if (['abierto', 'open'].includes(value)) return ReportStatus.ABIERTO;
  if (['cancelado', 'cancelled'].includes(value)) return ReportStatus.CANCELADO;
  return undefined;
};

export const legacyUser = (user: any) =>
  user
    ? {
        employee_number: user.employeeNumber,
        name: user.name,
        role: toLegacyRole(user.role),
        turno: user.shift,
        created_at: user.createdAt,
        updated_at: user.updatedAt,
      }
    : null;

export const legacyArea = (area: any) =>
  area
    ? {
        id: area.id,
        name: area.name,
        created_at: area.createdAt,
        updated_at: area.updatedAt,
      }
    : null;

export const legacyLine = (line: any) =>
  line
    ? {
        id: line.id,
        name: line.name,
        area_id: line.areaId,
        created_at: line.createdAt,
        updated_at: line.updatedAt,
        ...(line.area ? { area: legacyArea(line.area) } : {}),
      }
    : null;

export const legacyMachine = (machine: any) =>
  machine
    ? {
        id: machine.id,
        name: machine.name,
        linea_id: machine.lineId,
        created_at: machine.createdAt,
        updated_at: machine.updatedAt,
        ...(machine.line ? { linea: legacyLine(machine.line) } : {}),
      }
    : null;

export const legacyTooling = (tooling: any) =>
  tooling
    ? {
        id: tooling.id,
        name: tooling.name,
        linea_id: tooling.lineId,
        created_at: tooling.createdAt,
        updated_at: tooling.updatedAt,
        ...(tooling.line ? { linea: legacyLine(tooling.line) } : {}),
      }
    : null;

const secondsBetween = (from?: Date | null, to?: Date | null) => {
  if (!from) return null;
  return Math.abs(
    Math.floor(((to ?? new Date()).getTime() - from.getTime()) / 1000),
  );
};

export const legacyReport = (report: any) => {
  const machine = report.machine;
  const line = machine?.line;
  const area = report.area ?? line?.area;
  const base = {
    id: report.id,
    area_id: report.areaId,
    maquina_id: report.machineId,
    herramental_id: report.toolingId,
    employee_number: report.leaderEmployeeNumber,
    tecnico_employee_number: report.technicianEmployeeNumber,
    lider_nombre: report.leaderName,
    tecnico_nombre: report.technicianName,
    status: toLegacyStatus(report.status),
    falla: report.failure,
    scrap: report.scrap,
    turno: report.shift,
    descripcion_falla: report.failureDescription,
    descripcion_resultado: report.resultDescription,
    refaccion_utilizada: report.sparePartUsed,
    departamento: report.department,
    inicio: report.startedAt,
    aceptado_en: report.acceptedAt,
    fin: report.finishedAt,
    created_at: report.createdAt,
    updated_at: report.updatedAt,
    user: legacyUser(report.leader),
    tecnico: legacyUser(report.technician),
    area: legacyArea(area),
    maquina: legacyMachine(machine),
    herramental: legacyTooling(report.tooling),
    maquina_nombre: machine?.name ?? null,
    linea_nombre: line?.name ?? null,
    area_nombre: area?.name ?? null,
    herramental_nombre: report.tooling?.name ?? null,
    tiempo_reaccion_segundos: secondsBetween(
      report.startedAt,
      report.acceptedAt,
    ),
    tiempo_mantenimiento_segundos: report.acceptedAt
      ? secondsBetween(report.acceptedAt, report.finishedAt)
      : null,
    tiempo_total_segundos: secondsBetween(report.startedAt, report.finishedAt),
  };
  return base;
};

export const legacyPrettyReport = (report: any) => {
  const normal = legacyReport(report);
  return {
    id: normal.id,
    status: normal.status,
    leader: normal.user,
    technician: normal.tecnico,
    location: {
      area: normal.area,
      linea: normal.maquina?.linea ?? null,
      maquina: normal.maquina
        ? { id: normal.maquina.id, name: normal.maquina.name }
        : null,
    },
    refs: {
      area_id: normal.area_id,
      linea_id: normal.maquina?.linea_id ?? null,
      maquina_id: normal.maquina_id,
      employee_number: normal.employee_number,
      tecnico_employee_number: normal.tecnico_employee_number,
      herramental_id: normal.herramental_id,
    },
    details: {
      turno: normal.turno,
      falla: normal.falla,
      scrap: normal.scrap,
      departamento: normal.departamento,
      descripcion_falla: normal.descripcion_falla,
      descripcion_resultado: normal.descripcion_resultado,
      refaccion_utilizada: normal.refaccion_utilizada,
      herramental: normal.herramental
        ? { id: normal.herramental.id, name: normal.herramental.name }
        : null,
    },
    timestamps: {
      inicio: normal.inicio,
      aceptado_en: normal.aceptado_en,
      fin: normal.fin,
      created_at: normal.created_at,
      updated_at: normal.updated_at,
    },
    metrics: {
      reaction_seconds: normal.tiempo_reaccion_segundos,
      maintenance_seconds: normal.tiempo_mantenimiento_segundos,
      total_seconds: normal.tiempo_total_segundos,
    },
    display: {
      lider_nombre: normal.lider_nombre,
      tecnico_nombre: normal.tecnico_nombre,
      area_nombre: normal.area_nombre,
      linea_nombre: normal.linea_nombre,
      maquina_nombre: normal.maquina_nombre,
      herramental_nombre: normal.herramental_nombre,
    },
  };
};
