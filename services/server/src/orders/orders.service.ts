import { Injectable } from '@nestjs/common';
import { PrismaClient, OrderStatus } from '@prisma/client';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { CloseOrderDto } from './dto/close-order.dto';

const prisma = new PrismaClient();

@Injectable()
export class OrdersService {
  async findAll() {
    return prisma.order.findMany({ include: { customer: true } });
  }

  async findOne(id: string) {
    return prisma.order.findUnique({ where: { id }, include: { customer: true } });
  }

  async create(dto: CreateOrderDto) {
    const customer = await prisma.customer.upsert({
      where: { phone: dto.customerPhone },
      create: { phone: dto.customerPhone, name: dto.customerName || undefined },
      update: { name: dto.customerName || undefined },
    });

    return prisma.order.create({
      data: {
        customerId: customer.id,
        items: dto.items,
        totalAmount: dto.totalAmount,
        assignedTo: dto.assignedTo,
        eta: dto.eta ? new Date(dto.eta) : undefined,
        notes: dto.notes,
      },
    });
  }

  async update(id: string, dto: UpdateOrderDto) {
    return prisma.order.update({
      where: { id },
      data: {
        items: dto.items,
        totalAmount: dto.totalAmount,
        assignedTo: dto.assignedTo,
        eta: dto.eta ? new Date(dto.eta) : undefined,
        notes: dto.notes,
        status: dto.status as any,
      },
    });
  }

  async close(id: string, dto: CloseOrderDto) {
    return prisma.order.update({
      where: { id },
      data: {
        status: OrderStatus.CLOSED,
        closedAt: dto.closedAt ? new Date(dto.closedAt) : new Date(),
        notes: dto.notes,
      },
    });
  }
}
