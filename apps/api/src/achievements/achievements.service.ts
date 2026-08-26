import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { Prisma } from "@vyra/database";
import { RewardService } from "../rewards/rewards.service";

interface MetricState {
  totalCards: number;
  packsOpened: number;
  hasUltra: boolean;
}

function isMet(condition: { metric?: string; target?: number }, state: MetricState): boolean {
  const target = condition.target ?? 1;
  switch (condition.metric) {
    case "TOTAL_CARDS":
      return state.totalCards >= target;
    case "PACKS_OPENED":
      return state.packsOpened >= target;
    case "OWN_ULTRA":
      return state.hasUltra;
    default:
      return false;
  }
}

@Injectable()
export class AchievementsService {
  constructor(private readonly rewards: RewardService) {}

  async list(userId: string) {
    const achievements = await prisma.achievement.findMany({
      include: { users: { where: { userId } } },
      orderBy: { createdAt: "asc" },
    });
    return achievements.map((a) => ({
      id: a.id,
      code: a.code,
      name: a.name,
      description: a.description,
      iconUrl: a.iconUrl,
      rewardPoints: a.rewardPoints,
      earned: a.users.length > 0,
      earnedAt: a.users[0]?.earnedAt ?? null,
    }));
  }

  async check(userId: string): Promise<string[]> {
    const [totalCardsAgg, packsOpened, ultraCount, achievements] =
      await Promise.all([
        prisma.cardOwnership.aggregate({
          where: { userId },
          _sum: { quantity: true },
        }),
        prisma.packOpening.count({ where: { userId } }),
        prisma.cardOwnership.count({
          where: { userId, cardVariant: { card: { rarity: { code: "U" } } } },
        }),
        prisma.achievement.findMany(),
      ]);

    const state: MetricState = {
      totalCards: totalCardsAgg._sum.quantity ?? 0,
      packsOpened,
      hasUltra: ultraCount > 0,
    };

    const earned: string[] = [];
    for (const a of achievements) {
      const condition = (a.condition ?? {}) as { metric?: string; target?: number };
      if (!isMet(condition, state)) continue;

      const existing = await prisma.userAchievement.findUnique({
        where: { userId_achievementId: { userId, achievementId: a.id } },
      });
      if (existing) continue;

      await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        await tx.userAchievement.create({ data: { userId, achievementId: a.id } });
        if (a.rewardPoints && a.rewardPoints > 0) {
          await this.rewards.grant(
            userId,
            { type: "POINTS", amount: a.rewardPoints, source: "ACHIEVEMENT", sourceRef: a.id },
            tx,
          );
        }
      });
      earned.push(a.code);
    }

    return earned;
  }
}
