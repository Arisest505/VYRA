import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { AcquisitionSource, Prisma } from "@vyra/database";
import { EconomyService } from "../economy/economy.service";

export interface RewardInput {
  type: "POINTS" | "PACK" | "COSMETIC";
  amount?: number;
  refId?: string;
  source: string;
  sourceRef?: string;
}

@Injectable()
export class RewardService {
  constructor(private readonly economy: EconomyService) {}

  async grant(
    userId: string,
    reward: RewardInput,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const db = tx ?? prisma;

    switch (reward.type) {
      case "POINTS":
        await this.economy.credit(
          userId,
          reward.amount ?? 0,
          reward.source,
          reward.sourceRef,
          tx,
        );
        return;

      case "PACK": {
        const existing = await db.inventoryItem.findFirst({
          where: { userId, type: "PACK", refId: reward.refId },
        });
        if (existing) {
          await db.inventoryItem.update({
            where: { id: existing.id },
            data: { quantity: { increment: reward.amount ?? 1 } },
          });
        } else {
          await db.inventoryItem.create({
            data: {
              userId,
              type: "PACK",
              refId: reward.refId ?? "",
              quantity: reward.amount ?? 1,
              source: reward.source as AcquisitionSource,
            },
          });
        }
        return;
      }

      case "COSMETIC":
        await db.userCosmetic.upsert({
          where: { userId_cosmeticId: { userId, cosmeticId: reward.refId ?? "" } },
          update: {},
          create: { userId, cosmeticId: reward.refId ?? "" },
        });
        return;

      default:
        throw new Error(`Tipo de recompensa no soportado: ${reward.type}`);
    }
  }
}
