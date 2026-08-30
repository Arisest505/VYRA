import {
  ConflictException,
  Injectable,
} from "@nestjs/common";
import { prisma } from "@vyra/database";
import { RewardService } from "../rewards/rewards.service";

interface StreakMilestone {
  days: number;
  type: "POINTS" | "PACK";
  amount: number;
}

interface StreakRules {
  milestones?: {
    day?: number;
    type?: string;
    amount?: number;
    refId?: string;
  }[];
}

const DEFAULT_STREAK_MILESTONES: StreakMilestone[] = [
  { days: 3, type: "POINTS", amount: 50 },
  { days: 7, type: "PACK", amount: 1 },
  { days: 14, type: "POINTS", amount: 150 },
  { days: 30, type: "PACK", amount: 2 },
];

export interface StreakMilestoneStatus {
  days: number;
  type: string;
  amount: number;
  claimed: boolean;
  reachable: boolean;
}

export interface StreakStatus {
  streak: number;
  todayCheckedIn: boolean;
  pending: boolean;
  milestones: StreakMilestoneStatus[];
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function dateStr(date: Date): string {
  return date.toISOString().slice(0, 10);
}

@Injectable()
export class StreakService {
  constructor(private readonly rewards: RewardService) {}

  private async getMilestones(): Promise<StreakMilestone[]> {
    const event = await prisma.event.findFirst({
      where: { status: "ACTIVE", type: "STREAK" },
      orderBy: { createdAt: "desc" },
    });
    const rules = (event?.rules ?? null) as StreakRules | null;
    const list = rules?.milestones;
    if (!Array.isArray(list) || list.length === 0) {
      return DEFAULT_STREAK_MILESTONES;
    }

    return list
      .filter((m) => m && Number(m.day) > 0)
      .map((m) => ({
        days: Number(m.day),
        type: (m.type === "PACK" ? "PACK" : "POINTS") as "POINTS" | "PACK",
        amount: Number(m.amount) || 1,
      }))
      .sort((a, b) => a.days - b.days);
  }

  async getStatus(userId: string): Promise<StreakStatus> {
    const [logins, claimedRows, milestonesConfig] = await Promise.all([
      prisma.dailyClaim.findMany({
        where: { userId, type: "LOGIN" },
        select: { claimDate: true },
      }),
      prisma.dailyClaim.findMany({
        where: { userId, type: "STREAK_MILESTONE" },
        select: { claimDate: true },
      }),
      this.getMilestones(),
    ]);

    const days = new Set(logins.map((c) => c.claimDate));
    const today = todayStr();
    const todayCheckedIn = days.has(today);

    let streak = 0;
    let cursor = new Date();
    if (!todayCheckedIn) {
      cursor = new Date(Date.now() - 86_400_000);
    }
    while (days.has(dateStr(cursor))) {
      streak += 1;
      cursor = new Date(cursor.getTime() - 86_400_000);
    }

    const claimed = new Set(claimedRows.map((c) => c.claimDate));
    const milestones: StreakMilestoneStatus[] = milestonesConfig.map((m) => ({
      days: m.days,
      type: m.type,
      amount: m.amount,
      claimed: claimed.has(String(m.days)),
      reachable: streak >= m.days,
    }));

    const pending =
      !todayCheckedIn ||
      milestones.some((m) => m.reachable && !m.claimed);

    return { streak, todayCheckedIn, pending, milestones };
  }

  async checkIn(userId: string) {
    const today = todayStr();
    const claim = await prisma.dailyClaim
      .create({ data: { userId, type: "LOGIN", claimDate: today } })
      .catch(() => null);
    if (!claim) {
      throw new ConflictException("Ya registraste tu entrada de hoy");
    }

    const status = await this.getStatus(userId);
    const granted: {
      days: number;
      type: string;
      amount: number;
      pack?: { id: string; name: string } | null;
    }[] = [];

    for (const m of status.milestones) {
      if (!m.reachable || m.claimed) continue;

      await prisma.dailyClaim
        .create({
          data: { userId, type: "STREAK_MILESTONE", claimDate: String(m.days) },
        })
        .catch(() => null);

      let pack: { id: string; name: string } | null = null;
      if (m.type === "PACK") {
        const firstPack = await prisma.pack.findFirst({
          where: { status: "ACTIVE" },
          orderBy: { createdAt: "asc" },
        });
        if (firstPack) {
          await this.rewards.grant(userId, {
            type: "PACK",
            refId: firstPack.id,
            amount: m.amount,
            source: "STREAK",
          });
          pack = { id: firstPack.id, name: firstPack.name };
        }
      } else {
        await this.rewards.grant(userId, {
          type: "POINTS",
          amount: m.amount,
          source: "STREAK",
          sourceRef: String(m.days),
        });
      }

      granted.push({ days: m.days, type: m.type, amount: m.amount, pack });
    }

    const finalStatus = await this.getStatus(userId);
    return { ...finalStatus, granted };
  }
}
