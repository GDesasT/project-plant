import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UserQueryDto } from './dto/user-query.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  upsert(dto: CreateUserDto) {
    return this.prisma.user.upsert({
      where: { employeeNumber: dto.employeeNumber },
      create: dto,
      update: {
        name: dto.name,
        role: dto.role,
        shift: dto.shift,
        isActive: dto.isActive,
      },
    });
  }

  async findMany(query: UserQueryDto) {
    const where: Prisma.UserWhereInput = {
      ...(query.role ? { role: query.role } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              {
                employeeNumber: Number.isFinite(Number(query.q))
                  ? Number(query.q)
                  : undefined,
              },
            ].filter(Boolean) as Prisma.UserWhereInput[],
          }
        : {}),
    };
    const skip = (query.page - 1) * query.perPage;

    const [total, data] = await this.prisma.$transaction([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: { name: 'asc' },
        skip,
        take: query.perPage,
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page: query.page,
        perPage: query.perPage,
        lastPage: Math.max(1, Math.ceil(total / query.perPage)),
      },
    };
  }

  async findOne(employeeNumber: number) {
    const user = await this.prisma.user.findUnique({
      where: { employeeNumber },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    return user;
  }
}
