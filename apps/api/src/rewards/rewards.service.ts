import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { AcquisitionSource, Prisma } from "@vyra/database";
import { EconomyService } from "../economy/economy.service";

export interface RewardInput {
  type: "POINTS" | "PACK" | "COSMETIC" | "MONEY" | "CARD" | "";
  amount?: number;
  refId?: string;
  source: string;
  sourceRef?: string;
}

const ACQUISITION_SOURCES = [
  "PACK",
  "MISSION",
  "EVENT",
  "REWARD",
  "PURCHASE",
  "ADMIN",
  "PROMOTION",
  "COLLECTION",
  "SYSTEM",
] as const;

function toAcquisitionSource(source: string): AcquisitionSource {
  return (ACQUISITION_SOURCES as readonly string[]).includes(source)
    ? (source as AcquisitionSource)
    : "SYSTEM";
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
              source: toAcquisitionSource(reward.source),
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

      case "CARD": {
        const cv = await db.cardVariant.findUnique({ where: { id: reward.refId } });
        if (!cv) return;
        await db.cardOwnership.upsert({
          where: {
            userId_cardId_variantId: {
              userId,
              cardId: cv.cardId,
              variantId: cv.variantId,
            },
          },
          update: { quantity: { increment: reward.amount ?? 1 } },
          create: {
            userId,
            cardId: cv.cardId,
            variantId: cv.variantId,
            quantity: reward.amount ?? 1,
          },
        });
        return;
      }

      case "MONEY":
        // El depósito lo realiza el administrador de forma manual.
        return;

      default:
        throw new Error(`Tipo de recompensa no soportado: ${reward.type}`);
    }
  }

  async listPrizes() {
    return prisma.reward.findMany({
      where: { pricePoints: { not: null } },
      orderBy: { pricePoints: "asc" },
    });
  }

  async redeem(userId: string, rewardId: string, data?: Record<string, unknown>) {
    const reward = await prisma.reward.findUnique({ where: { id: rewardId } });
    if (!reward || reward.pricePoints == null) {
      throw new NotFoundException("Recompensa no encontrada");
    }

    if (reward.type === "MONEY" && !data) {
      throw new BadRequestException("Debes proporcionar tus datos para el depósito.");
    }

    if (reward.stock != null && (reward.remaining ?? 0) <= 0) {
      throw new BadRequestException("Esta recompensa está agotada.");
    }

    return prisma.$transaction(async (tx) => {
      await this.economy.debit(
        userId,
        reward.pricePoints as number,
        "REDEMPTION",
        rewardId,
        tx,
      );

      await tx.redemption.create({
        data: {
          userId,
          type: reward.type,
          pointsCost: reward.pricePoints as number,
          status: "REQUESTED",
          description: reward.description,
          rewardId,
          data: (data as Prisma.InputJsonValue) ?? undefined,
        },
      });

      return { ok: true, status: "REQUESTED" };
    });
  }

  async listRedemptions() {
    return prisma.redemption.findMany({
      orderBy: { requestedAt: "desc" },
      include: { user: { select: { username: true, email: true } } },
    });
  }

  async approveRedemption(redemptionId: string) {
    const redemption = await prisma.redemption.findUnique({
      where: { id: redemptionId },
    });
    if (!redemption) {
      throw new NotFoundException("Solicitud no encontrada");
    }
    if (redemption.status !== "REQUESTED") {
      throw new BadRequestException("La solicitud ya fue revisada");
    }

    const reward = redemption.rewardId
      ? await prisma.reward.findUnique({ where: { id: redemption.rewardId } })
      : null;

    return prisma.$transaction(async (tx) => {
      if (reward && reward.stock != null) {
        if ((reward.remaining ?? 0) <= 0) {
          throw new BadRequestException("Stock agotado para esta recompensa");
        }
        await tx.reward.update({
          where: { id: reward.id },
          data: { remaining: { decrement: 1 } },
        });
      }

      if (reward) {
        await this.grant(
          redemption.userId,
          {
            type: redemption.type as RewardInput["type"],
            amount: reward.amount ?? undefined,
            refId: reward.refId ?? undefined,
            source: "REWARD",
            sourceRef: reward.id,
          },
          tx,
        );
      }

      await tx.redemption.update({
        where: { id: redemptionId },
        data: { status: "APPROVED", reviewedAt: new Date(), fulfilledAt: new Date() },
      });

      return { ok: true };
    });
  }

  async rejectRedemption(redemptionId: string) {
    const redemption = await prisma.redemption.findUnique({
      where: { id: redemptionId },
    });
    if (!redemption) {
      throw new NotFoundException("Solicitud no encontrada");
    }
    if (redemption.status !== "REQUESTED") {
      throw new BadRequestException("La solicitud ya fue revisada");
    }

    return prisma.$transaction(async (tx) => {
      await this.economy.credit(
        redemption.userId,
        redemption.pointsCost,
        "REDEMPTION_REFUND",
        redemptionId,
        tx,
      );
      await tx.redemption.update({
        where: { id: redemptionId },
        data: { status: "REJECTED", reviewedAt: new Date() },
      });
      return { ok: true };
    });
  }
}
