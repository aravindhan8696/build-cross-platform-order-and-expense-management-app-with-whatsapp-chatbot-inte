import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class ExpensesService {
  async list() {
    return prisma.expense.findMany({ orderBy: { when: 'desc' } });
  }

  async create(dto: { source: 'SMS' | 'MANUAL'; amount: number; merchant?: string; when?: string; rawText?: string }) {
    return prisma.expense.create({
      data: {
        source: dto.source as any,
        amount: dto.amount,
        merchant: dto.merchant,
        when: dto.when ? new Date(dto.when) : new Date(),
        rawText: dto.rawText,
      },
    });
  }

  async bulk(dto: { expenses: { source: 'SMS' | 'MANUAL'; amount: number; merchant?: string; when?: string; rawText?: string }[] }) {
    return prisma.$transaction(
      dto.expenses.map((e) =>
        prisma.expense.create({
          data: {
            source: e.source as any,
            amount: e.amount,
            merchant: e.merchant,
            when: e.when ? new Date(e.when) : new Date(),
            rawText: e.rawText,
          },
        }),
      ),
    );
  }
}
