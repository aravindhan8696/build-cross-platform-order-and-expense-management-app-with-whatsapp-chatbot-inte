import { OrderStatus } from '@prisma/client';

export const openOrderFilter = { status: OrderStatus.OPEN };
export const closedOrderFilter = { status: { in: [OrderStatus.CLOSED, OrderStatus.DELIVERED] } };
