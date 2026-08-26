import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { MissionType } from "@vyra/database";
import { RewardService } from "../rewards/rewards.service";

function targetOf(objective: unknown): number {
  const value = (objective as { target?: number } | null)?.target;
  return typeof value === "number" ? value : 1;
}

@Injectable()
export class MissionsService {
  constructor(private readonly rewards: RewardService) {}

  async list(userId: string) {
    const missions = await prisma.mission.findMany({
      where: { status: "ACTIVE" },
      include: { progresses: { where: { userId } } },
      orderBy: { createdAt: "asc" },
    });

    return missions.map((m) => {
      const progress = m.progresses[0];
      return {
        id: m.id,
        code: m.code,
        name: m.name,
        description: m.description,
        type: m.type,
        rewardPoints: m.rewardPoints,
        target: targetOf(m.objective),
        progress: progress?.progress ?? 0,
        completed: progress?.completed ?? false,
        claimed: progress?.claimed ?? false,
      };
    });
  }

  async track(userId: string, type: MissionType, delta = 1): Promise<void> {
    const missions = await prisma.mission.findMany({
      where: { status: "ACTIVE", type },
    });

    for (const m of missions) {
      const target = targetOf(m.objective);
      const existing = await prisma.missionProgress.findUnique({
        where: { missionId_userId: { missionId: m.id, userId } },
      });
      const current = existing?.progress ?? 0;
      const next = Math.min(target, current + delta);
      const completed = next >= target;
      const completedAt = completed && !existing?.completed ? new Date() : existing?.completedAt;

      await prisma.missionProgress.upsert({
        where: { missionId_userId: { missionId: m.id, userId } },
        update: { progress: next, completed, completedAt },
        create: {
          missionId: m.id,
          userId,
          progress: next,
          completed,
          completedAt,
        },
      });
    }
  }

  async claim(userId: string, missionId: string) {
    const mission = await prisma.mission.findUnique({ where: { id: missionId } });
    if (!mission) {
      throw new NotFoundException("Misión no encontrada");
    }
    const rewardPoints = mission.rewardPoints ?? 0;

    return prisma.$transaction(async (tx) => {
      const updated = await tx.missionProgress.updateMany({
        where: { missionId, userId, completed: true, claimed: false },
        data: { claimed: true },
      });
      if (updated.count === 0) {
        const progress = await tx.missionProgress.findUnique({
          where: { missionId_userId: { missionId, userId } },
        });
        if (progress?.claimed) {
          throw new ConflictException("Recompensa ya reclamada");
        }
        throw new BadRequestException("Misión no completada");
      }

      if (rewardPoints > 0) {
        await this.rewards.grant(
          userId,
          { type: "POINTS", amount: rewardPoints, source: "MISSION", sourceRef: missionId },
          tx,
        );
      }
      return { points: rewardPoints };
    });
  }
}
