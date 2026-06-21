import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import ExcelJS from 'exceljs';
import { PrismaClient, OrderStatus } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class ExcelService {
  private exportDir = path.join(process.cwd(), 'services/server/exports');

  constructor() {
    if (!fs.existsSync(this.exportDir)) fs.mkdirSync(this.exportDir, { recursive: true });
  }

  async generateOpenOrdersReport(runAt: Date) {
    const orders = await prisma.order.findMany({ where: { status: OrderStatus.OPEN }, include: { customer: true } });
    const file = await this.writeOrders(orders, runAt, 'open');
    return file;
  }

  async generateClosedOrdersReport(since: Date, runAt: Date) {
    const orders = await prisma.order.findMany({
      where: { status: { in: [OrderStatus.CLOSED, OrderStatus.DELIVERED] }, closedAt: { gte: since } },
      include: { customer: true },
    });
    const file = await this.writeOrders(orders, runAt, 'closed');
    return file;
  }

  private async writeOrders(orders: any[], runAt: Date, suffix: string) {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Orders');
    ws.columns = [
      { header: 'ID', key: 'id', width: 20 },
      { header: 'Customer', key: 'customer', width: 30 },
      { header: 'Items', key: 'items', width: 40 },
      { header: 'Amount', key: 'amount', width: 10 },
      { header: 'AssignedTo', key: 'assignedTo', width: 20 },
      { header: 'ETA', key: 'eta', width: 20 },
      { header: 'Status', key: 'status', width: 10 },
      { header: 'Notes', key: 'notes', width: 30 },
      { header: 'CreatedAt', key: 'createdAt', width: 20 },
      { header: 'ClosedAt', key: 'closedAt', width: 20 },
    ];

    for (const o of orders) {
      ws.addRow({
        id: o.id,
        customer: o.customer?.name || o.customer?.phone,
        items: JSON.stringify(o.items),
        amount: o.totalAmount,
        assignedTo: o.assignedTo,
        eta: o.eta?.toISOString?.() ?? '',
        status: o.status,
        notes: o.notes,
        createdAt: o.createdAt?.toISOString?.() ?? '',
        closedAt: o.closedAt?.toISOString?.() ?? '',
      });
    }

    const dateStr = runAt.toISOString().slice(0, 10);
    const filePath = path.join(this.exportDir, `${dateStr}_${suffix}.xlsx`);
    await wb.xlsx.writeFile(filePath);
    const checksum = await this.sha256(filePath);
    const report = await prisma.exportReport.create({ data: { type: suffix === 'open' ? 'OPEN_ORDERS' : 'CLOSED_ORDERS', runAt, path: filePath, checksum } });
    return report;
  }

  private async sha256(filePath: string) {
    const buf = fs.readFileSync(filePath);
    const crypto = await import('crypto');
    return crypto.createHash('sha256').update(buf).digest('hex');
  }
}
