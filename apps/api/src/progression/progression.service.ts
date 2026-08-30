import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { Prisma } from "@vyra/database";

const RARITY_XP: Record<string, number> = {
  C: 10,
  PC: 25,
  R: 50,
  MR: 100,
  ER: 200,
  U: 400,
};

const COLLECTION_BONUS = 1000;

@Injectable()
export class ProgressionService {
  private xpForNext(level: number): number {
    return level * 100;
  }

  async grantXp(
    userId: string,
    amount: number,
    tx?: Prisma.TransactionClient,
  ): Promise<{ xp: number; level: number; leveledUp: boolean }> {
    const db = tx ?? prisma;
    const profile = await db.profile.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    let xp = profile.xp + amount;
    let level = profile.level;
    let leveledUp = false;
    while (xp >= this.xpForNext(level)) {
      xp -= this.xpForNext(level);
      level += 1;
      leveledUp = true;
    }

    const updated = await db.profile.update({
      where: { userId },
      data: { xp, level },
    });

    return { xp: updated.xp, level: updated.level, leveledUp };
  }

  async onCardsObtained(
    userId: string,
    cards: { rarityCode: string }[],
    tx?: Prisma.TransactionClient,
  ): Promise<{
    xpGained: number;
    bonusXp: number;
    xp: number;
    level: number;
    leveledUp: boolean;
  }> {
    const db = tx ?? prisma;

    let xpGained = 0;
    for (const card of cards) {
      xpGained += RARITY_XP[card.rarityCode] ?? 10;
    }

    const result = await this.grantXp(userId, xpGained, db);
    const bonusXp = await this.checkCollections(userId, db);

    return { xpGained, bonusXp, ...result };
  }

  async checkCollections(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const db = tx ?? prisma;

    const collections = await db.collection.findMany({
      where: { status: "ACTIVE" },
      include: {
        cards: {
          where: { status: "ACTIVE" },
          include: { variants: { select: { variantId: true } } },
        },
      },
    });
    const owned = await db.cardOwnership.findMany({
      where: { userId },
      select: { cardId: true, variantId: true },
    });
    const ownedSet = new Set(owned.map((o) => `${o.cardId}:${o.variantId}`));

    let bonus = 0;
    for (const col of collections) {
      if (col.cards.length === 0) continue;
      const complete = col.cards.every((c) => {
        const variantIds = c.variants.map((v) => v.variantId);
        if (variantIds.length === 0) return ownedSet.has(`${c.id}:`);
        return variantIds.every((vid) => ownedSet.has(`${c.id}:${vid}`));
      });
      if (!complete) continue;

      const already = await db.collectionCompletion.findUnique({
        where: { userId_collectionId: { userId, collectionId: col.id } },
      });
      if (already) continue;

      await db.collectionCompletion.create({
        data: { userId, collectionId: col.id },
      });
      await this.grantXp(userId, COLLECTION_BONUS, db);
      bonus += COLLECTION_BONUS;
    }

    return bonus;
  }

  async findCurrentBorder(level: number) {
    const borders = await prisma.levelBorder.findMany({
      orderBy: { minLevel: "asc" },
    });
    let match = null;
    for (const b of borders) {
      if (b.minLevel <= level && (b.maxLevel == null || b.maxLevel >= level)) {
        match = b;
      }
    }
    return match;
  }
}
