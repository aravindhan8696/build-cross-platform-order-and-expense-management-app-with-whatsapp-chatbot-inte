import { Injectable } from '@nestjs/common';
import { PaymentStatus, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class PaymentsService {
  async list() {
    return prisma.payment.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async submit(dto: { reference: string; amount?: number }) {
    return prisma.payment.upsert({
      where: { reference: dto.reference },
      create: {
        reference: dto.reference,
        amount: dto.amount ?? 0,
        status: PaymentStatus.PENDING,
      },
      update: {
        amount: dto.amount ?? 0,
        status: PaymentStatus.PENDING,
      },
    });
  }

  async byRef(ref: string) {
    return prisma.payment.findUnique({ where: { reference: ref } });
  }

  async verify(id: string, dto: { status: 'VERIFIED' | 'REJECTED' }) {
    return prisma.payment.update({
      where: { id },
      data: { status: dto.status as any },
    });
  }
}
