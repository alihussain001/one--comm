import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class OrderService {
  constructor(private readonly prismaService: PrismaService) {}

  async findMyOrders(userId: number, page: number, limit: number) {
    const skip = (page - 1) * limit;

    // Ownership is always scoped by the authenticated user's internal id.
    const where = { userId };

    const [orders, total] = await Promise.all([
      this.prismaService.order.findMany({
        where,
        // Newest first. `id` breaks ties (e.g. rows backfilled by a migration).
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip,
        take: limit,
        select: {
          id: true,
          orderNumber: true,
          paymentMethod: true,
          status: true,
          totalAmount: true,
          addressId: true,
          createdAt: true,
          updatedAt: true,
          orderItems: {
            select: {
              id: true,
              productId: true,
              productName: true,
              quantity: true,
              unitPrice: true,
            },
          },
        },
      }),
      this.prismaService.order.count({ where }),
    ]);

    return {
      data: orders,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findMyOrderById(userId: number, orderId: number) {
    // Scope by both id and userId so another user's order is never returned.
    const order = await this.prismaService.order.findFirst({
      where: { id: orderId, userId },
      include: {
        orderItems: true,
        address: true,
      },
    });

    // Same 404 whether the order does not exist or belongs to someone else,
    // so the response never reveals that an order id exists.
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async cancelMyOrder(userId: number, orderId: number) {
    return this.prismaService.$transaction(async (tx) => {
      // Conditional transition: only cancels when the order is both owned by
      // this user and still PENDING. Guards against double-cancel races.
      const result = await tx.order.updateMany({
        where: { id: orderId, userId, status: 'PENDING' },
        data: { status: 'CANCELLED' },
      });

      if (result.count === 0) {
        const owned = await tx.order.findFirst({
          where: { id: orderId, userId },
          select: { id: true },
        });

        // Missing and not-yours stay indistinguishable, so we never reveal
        // whether another customer's order id exists.
        if (!owned) {
          throw new NotFoundException('Order not found');
        }

        // It exists and belongs to the user, so it must not be PENDING.
        throw new ConflictException('Only pending orders can be cancelled');
      }

      // Compensating operation: return the reserved stock for every item.
      const items = await tx.orderItem.findMany({
        where: { orderId },
        select: { productId: true, quantity: true },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }

      return tx.order.findUnique({
        where: { id: orderId },
        include: { orderItems: true, address: true },
      });
    });
  }
}