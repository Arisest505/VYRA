import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";
import { StreakService } from "../streak/streak.service";

export type NotificationKind =
  | "MESSAGE"
  | "EVENT"
  | "MISSION"
  | "DAILY_PACK"
  | "STREAK";

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  href: string | null;
  createdAt?: string;
}

@Injectable()
export class NotificationsService {
  constructor(private readonly streak: StreakService) {}

  async list(userId: string): Promise<NotificationItem[]> {
    const today = new Date().toISOString().slice(0, 10);

    const [messages, events, missions, dailyClaim, streakStatus] =
      await Promise.all([
        prisma.message.findMany({
          where: { archived: false },
          orderBy: { createdAt: "desc" },
        }),
        prisma.event.findMany({
          where: { status: "ACTIVE", type: { not: "STREAK" } },
          include: { participations: { where: { userId } } },
          orderBy: { createdAt: "asc" },
        }),
        prisma.mission.findMany({
          where: { status: "ACTIVE" },
          include: { progresses: { where: { userId } } },
          orderBy: { createdAt: "asc" },
        }),
        prisma.dailyClaim.findFirst({
          where: { userId, type: "FREE_PACK", claimDate: today },
        }),
        this.streak.getStatus(userId),
      ]);

    const items: NotificationItem[] = [];

    for (const m of messages) {
      items.push({
        id: `message-${m.id}`,
        kind: "MESSAGE",
        title: m.title,
        body: m.body,
        href: null,
        createdAt: m.createdAt.toISOString(),
      });
    }

    for (const e of events) {
      if (e.participations[0]?.completed) continue;
      items.push({
        id: `event-${e.id}`,
        kind: "EVENT",
        title: `Evento activo: ${e.name}`,
        body: e.description ?? "Participa y gana recompensas",
        href: "/events",
      });
    }

    for (const m of missions) {
      if (m.progresses[0]?.completed) continue;
      items.push({
        id: `mission-${m.id}`,
        kind: "MISSION",
        title: `Misión: ${m.name}`,
        body: m.description ?? `+${m.rewardPoints ?? 0} puntos de recompensa`,
        href: "/missions",
      });
    }

    if (!dailyClaim) {
      items.push({
        id: "daily-pack",
        kind: "DAILY_PACK",
        title: "Sobre diario disponible",
        body: "Reclama tu sobre gratuito de hoy",
        href: "/packs",
      });
    }

    if (streakStatus.pending) {
      const body = !streakStatus.todayCheckedIn
        ? `Racha de ${streakStatus.streak} días. Entra hoy para no perderla.`
        : "Tienes una recompensa de racha pendiente";
      items.push({
        id: "streak",
        kind: "STREAK",
        title: `Racha diaria: ${streakStatus.streak} días`,
        body,
        href: "/events",
      });
    }

    return items;
  }
}
