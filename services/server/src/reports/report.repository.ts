import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class ReportRepository {
  async lastRun(type: 'OPEN_ORDERS' | 'CLOSED_ORDERS') {
    return prisma.exportReport.findFirst({ where: { type }, orderBy: { runAt: 'desc' } });
  }
  async list() {
    return prisma.exportReport.findMany({ orderBy: { runAt: 'desc' } });
  }
  async get(id: string) {
    return prisma.exportReport.findUnique({ where: { id } });
  }
}
