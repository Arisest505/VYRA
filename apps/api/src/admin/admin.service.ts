import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";

@Injectable()
export class AdminService {
  async dashboard() {
    const [users, orders, paidOrders, packOpenings, cards, revenue] =
      await Promise.all([
        prisma.user.count(),
        prisma.order.count(),
        prisma.order.count({ where: { status: "PAID" } }),
        prisma.packOpening.count(),
        prisma.card.count(),
        prisma.order.aggregate({
          where: { status: "PAID" },
          _sum: { totalAmount: true },
        }),
      ]);

    return {
      users,
      orders,
      paidOrders,
      revenue: revenue._sum.totalAmount ?? 0,
      packOpenings,
      cards,
    };
  }

  async listUsers() {
    return prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });
  }

  async listOrders() {
    return prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        user: { select: { username: true, email: true } },
      },
    });
  }
}
