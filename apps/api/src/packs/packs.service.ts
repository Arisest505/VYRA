import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { Prisma } from "@vyra/database";
import { IdempotencyService } from "../idempotency/idempotency.service";
import { AchievementsService } from "../achievements/achievements.service";
import { MissionsService } from "../missions/missions.service";
import { RewardService } from "../rewards/rewards.service";
import { ProgressionService } from "../progression/progression.service";
import { DropEngineService } from "./drop-engine.service";
import { TranslationService } from "../common/services/translation.service";

@Injectable()
export class PacksService {
  constructor(
    private readonly dropEngine: DropEngineService,
    private readonly idempotency: IdempotencyService,
    private readonly missions: MissionsService,
    private readonly rewards: RewardService,
    private readonly achievements: AchievementsService,
    private readonly progression: ProgressionService,
    private readonly translation: TranslationService,
  ) {}

  async listPacks(lang?: string) {
    const packs = await prisma.pack.findMany({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: "asc" },
      include: {
        generation: { select: { id: true, name: true } },
      },
    });
    if (lang === "en") {
      return Promise.all(
        packs.map(async (p) => ({
          ...p,
          name: (await this.translation.translate(p.name, "en")) ?? p.name,
          description: p.description ? ((await this.translation.translate(p.description, "en")) ?? p.description) : p.description,
          generation: p.generation ? { ...p.generation, name: (await this.translation.translate(p.generation.name, "en")) ?? p.generation.name } : p.generation,
        })),
      );
    }
    return packs;
  }

  async getPack(id: string) {
    const pack = await prisma.pack.findUnique({
      where: { id },
      include: { slots: { orderBy: { index: "asc" } } },
    });
    if (!pack) {
      throw new NotFoundException("Sobre no encontrado");
    }
    return pack;
  }

  async openPack(userId: string, packId: string, idempotencyKey: string) {
    const existing = await prisma.packOpening.findUnique({
      where: { idempotencyKey },
    });
    if (existing) {
      return {
        openingId: existing.id,
        seed: existing.seed,
        results: existing.result,
        replayed: true,
      };
    }

    const ownedBefore = await prisma.cardOwnership.findMany({
      where: { userId },
      select: { cardId: true },
    });
    const ownedSet = new Set(ownedBefore.map((o) => o.cardId));

    const outcome = await this.idempotency.execute(
      idempotencyKey,
      "PACK_OPEN",
      () =>
        prisma.$transaction(async (tx) => {
          const decremented = await tx.inventoryItem.updateMany({
            where: { userId, type: "PACK", refId: packId, quantity: { gt: 0 } },
            data: { quantity: { decrement: 1 } },
          });
          if (decremented.count === 0) {
            throw new BadRequestException("No tienes este sobre");
          }
          await tx.inventoryItem.deleteMany({
            where: { userId, type: "PACK", refId: packId, quantity: 0 },
          });

          const { seed, results } = await this.dropEngine.roll(packId);

          for (const r of results) {
            await tx.cardOwnership.upsert({
              where: {
                userId_cardId_variantId: {
                  userId,
                  cardId: r.cardId,
                  variantId: r.variantId,
                },
              },
              update: { quantity: { increment: 1 } },
              create: {
                userId,
                cardId: r.cardId,
                variantId: r.variantId,
                quantity: 1,
              },
            });
          }

          const opening = await tx.packOpening.create({
            data: {
              packId,
              userId,
              idempotencyKey,
              seed,
              result: results as unknown as Prisma.InputJsonValue,
            },
          });

          return { openingId: opening.id, seed, results };
        }),
    );

    if (outcome.wasAlreadyProcessed || !outcome.result) {
      const opening = await prisma.packOpening.findUnique({
        where: { idempotencyKey },
      });
      return opening
        ? {
            openingId: opening.id,
            seed: opening.seed,
            results: opening.result,
            replayed: true,
          }
        : { openingId: null, seed: null, results: [], replayed: true };
    }

    const results = outcome.result.results;
    const newCardIds = new Set(
      results.filter((r) => !ownedSet.has(r.cardId)).map((r) => r.cardId),
    );
    await this.missions.track(userId, "OPEN_PACKS", 1).catch(() => undefined);
    if (newCardIds.size > 0) {
      await this.missions
        .track(userId, "DISCOVER_CARDS", newCardIds.size)
        .catch(() => undefined);
    }
    await this.achievements.check(userId).catch(() => undefined);
    await this.progression
      .onCardsObtained(
        userId,
        results.map((r) => ({ rarityCode: r.rarity.code })),
      )
      .catch(() => undefined);

    return { ...outcome.result, replayed: false };
  }

  async claimDaily(userId: string) {
    const today = new Date().toISOString().slice(0, 10);

    const claim = await prisma.dailyClaim
      .create({
        data: { userId, type: "FREE_PACK", claimDate: today },
      })
      .catch(() => null);
    if (!claim) {
      throw new ConflictException("Ya reclamaste tu sobre diario hoy");
    }

    const pack = await prisma.pack.findFirst({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: "asc" },
    });
    if (!pack) {
      throw new NotFoundException("No hay sobres disponibles");
    }

    await this.rewards.grant(userId, {
      type: "PACK",
      refId: pack.id,
      amount: 1,
      source: "SYSTEM",
    });

    return { ok: true, pack: { id: pack.id, code: pack.code, name: pack.name } };
  }
}
