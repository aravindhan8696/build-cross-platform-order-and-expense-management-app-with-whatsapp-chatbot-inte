import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class RenewalsService {
  async create(dto: { customerPhone: string; plan: string; period?: string }) {
    const customer = await prisma.customer.upsert({
      where: { phone: dto.customerPhone },
      create: { phone: dto.customerPhone },
      update: {},
    });
    return prisma.planRenewal.create({
      data: {
        customerId: customer.id,
        plan: dto.plan,
        period: dto.period,
        status: 'PENDING' as any,
      },
    });
  }

  async get(id: string) {
    return prisma.planRenewal.findUnique({ where: { id } });
  }
}
