import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { Role, UserStatus } from "@vyra/database";

const ROLES: Role[] = [
  "USER",
  "ADMIN",
  "SUPER_ADMIN",
  "MODERATOR",
  "EDITOR",
  "SUPPORT",
  "FINANCE",
];

const STATUSES: UserStatus[] = ["ACTIVE", "SUSPENDED", "BANNED", "DELETED"];

const USER_SELECT = {
  id: true,
  email: true,
  username: true,
  role: true,
  status: true,
  createdAt: true,
} as const;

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
      select: USER_SELECT,
    });
  }

  async updateUser(id: string, body: { role?: string; status?: string }) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException("Usuario no encontrado");
    }

    const data: { role?: Role; status?: UserStatus } = {};

    if (body.role !== undefined) {
      if (!ROLES.includes(body.role as Role)) {
        throw new BadRequestException("Rol inválido");
      }
      data.role = body.role as Role;
    }

    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status as UserStatus)) {
        throw new BadRequestException("Estado inválido");
      }
      data.status = body.status as UserStatus;
    }

    return prisma.user.update({
      where: { id },
      data,
      select: USER_SELECT,
    });
  }

  async deleteUser(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException("Usuario no encontrado");
    }

    await prisma.user.update({
      where: { id },
      data: { status: "DELETED", deletedAt: new Date() },
    });

    return { ok: true };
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

  async listLogs() {
    return prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        admin: { select: { username: true, email: true } },
      },
    });
  }

  async databaseOverview() {
    const [
      users,
      cards,
      creatures,
      collections,
      generations,
      rarities,
      loreChapters,
      rewards,
      packs,
      events,
      missions,
      achievements,
      cosmetics,
      orders,
      notifications,
      messages,
      auditLogs,
      packOpenings,
      pointsLedger,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.card.count(),
      prisma.creature.count(),
      prisma.collection.count(),
      prisma.generation.count(),
      prisma.rarity.count(),
      prisma.loreChapter.count(),
      prisma.reward.count(),
      prisma.pack.count(),
      prisma.event.count(),
      prisma.mission.count(),
      prisma.achievement.count(),
      prisma.cosmetic.count(),
      prisma.order.count(),
      prisma.notification.count(),
      prisma.message.count(),
      prisma.auditLog.count(),
      prisma.packOpening.count(),
      prisma.pointsLedger.count(),
    ]);

    return {
      users,
      cards,
      creatures,
      collections,
      generations,
      rarities,
      loreChapters,
      rewards,
      packs,
      events,
      missions,
      achievements,
      cosmetics,
      orders,
      notifications,
      messages,
      auditLogs,
      packOpenings,
      pointsLedger,
    };
  }

  async stats() {
    const [rarities, usersByRole, ordersByStatus, points, revenue, packOpenings] =
      await Promise.all([
        prisma.rarity.findMany({
          orderBy: { order: "asc" },
          include: { _count: { select: { cards: true } } },
        }),
        prisma.user.groupBy({ by: ["role"], _count: true }),
        prisma.order.groupBy({ by: ["status"], _count: true }),
        prisma.profile.aggregate({ _sum: { points: true } }),
        prisma.order.aggregate({
          where: { status: "PAID" },
          _sum: { totalAmount: true },
        }),
        prisma.packOpening.count(),
      ]);

    return {
      rarities: rarities.map((r) => ({
        label: r.name,
        value: r._count.cards,
        color: r.color,
      })),
      usersByRole: usersByRole.map((u) => ({
        label: u.role,
        value: u._count,
      })),
      ordersByStatus: ordersByStatus.map((o) => ({
        label: o.status,
        value: o._count,
      })),
      totalPoints: points._sum.points ?? 0,
      revenue: revenue._sum.totalAmount ?? 0,
      packOpenings,
    };
  }

  async listMessages() {
    return prisma.message.findMany({ orderBy: { createdAt: "desc" } });
  }

  async createMessage(dto: { title: string; body: string }) {
    return prisma.message.create({
      data: { title: dto.title, body: dto.body },
    });
  }

  async setMessageArchived(id: string, archived: boolean) {
    const message = await prisma.message.findUnique({ where: { id } });
    if (!message) {
      throw new NotFoundException("Mensaje no encontrado");
    }
    return prisma.message.update({
      where: { id },
      data: { archived },
    });
  }

  async deleteMessage(id: string) {
    const message = await prisma.message.findUnique({ where: { id } });
    if (!message) {
      throw new NotFoundException("Mensaje no encontrado");
    }
    await prisma.message.delete({ where: { id } });
    return { ok: true };
  }

  async listSettings() {
    return prisma.systemSetting.findMany({ orderBy: { key: "asc" } });
  }

  async createSetting(dto: { key: string; value: string; description?: string }) {
    const existing = await prisma.systemSetting.findUnique({
      where: { key: dto.key },
    });
    if (existing) {
      throw new BadRequestException(`Ya existe la configuración "${dto.key}"`);
    }
    return prisma.systemSetting.create({
      data: {
        key: dto.key,
        value: dto.value,
        description: dto.description,
      },
    });
  }

  async updateSetting(id: string, dto: { value?: string; description?: string }) {
    return prisma.systemSetting.update({ where: { id }, data: dto });
  }

  async deleteSetting(id: string) {
    return prisma.systemSetting.delete({ where: { id } });
  }
}
