import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { ListOwnedCardsDto } from "./dto/list-owned-cards.dto";

@Injectable()
export class CollectionService {
  async getSummary(userId: string) {
    const [owned, profile, user] = await Promise.all([
      prisma.cardOwnership.findMany({
        where: { userId },
        select: { cardId: true, quantity: true },
      }),
      prisma.profile.findUnique({ where: { userId } }),
      prisma.user.findUnique({ where: { id: userId } }),
    ]);

    const uniqueCards = new Set(owned.map((o) => o.cardId)).size;
    const totalCards = owned.reduce((sum, o) => sum + o.quantity, 0);

    return {
      username: user?.username ?? null,
      level: profile?.level ?? 1,
      points: profile?.points ?? 0,
      uniqueCards,
      totalCards,
    };
  }

  async getProgress(userId: string) {
    const [collections, owned] = await Promise.all([
      prisma.collection.findMany({
        where: { status: "ACTIVE" },
        include: { cards: { select: { id: true } } },
      }),
      prisma.cardOwnership.findMany({
        where: { userId },
        select: { cardId: true },
      }),
    ]);

    const ownedSet = new Set(owned.map((o) => o.cardId));

    const collectionsProgress = collections.map((c) => {
      const total = c.cards.length;
      const ownedCount = c.cards.filter((card) => ownedSet.has(card.id)).length;
      return {
        code: c.code,
        name: c.name,
        owned: ownedCount,
        total,
        percentage: total > 0 ? Math.round((ownedCount / total) * 100) : 0,
        completed: total > 0 && ownedCount === total,
      };
    });

    const globalTotal = collections.reduce((s, c) => s + c.cards.length, 0);
    const globalOwned = collections.reduce(
      (s, c) => s + c.cards.filter((card) => ownedSet.has(card.id)).length,
      0,
    );

    return {
      global: {
        owned: globalOwned,
        total: globalTotal,
        percentage:
          globalTotal > 0 ? Math.round((globalOwned / globalTotal) * 100) : 0,
      },
      collections: collectionsProgress,
    };
  }

  async listOwnedCards(userId: string, query: ListOwnedCardsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 24;

    const where = {
      userId,
      ...(query.rarity
        ? { cardVariant: { card: { rarity: { code: query.rarity } } } }
        : {}),
    };

    const [total, rows] = await Promise.all([
      prisma.cardOwnership.count({ where }),
      prisma.cardOwnership.findMany({
        where,
        include: {
          cardVariant: {
            include: {
              card: { include: { creature: true, rarity: true, collection: true } },
              variant: true,
            },
          },
        },
        orderBy: { cardId: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const cards = rows.map((r) => ({
      cardCode: r.cardVariant.card.code,
      name: r.cardVariant.card.creature.name,
      rarity: {
        code: r.cardVariant.card.rarity.code,
        name: r.cardVariant.card.rarity.name,
        color: r.cardVariant.card.rarity.color,
      },
      variant: {
        code: r.cardVariant.variant.code,
        name: r.cardVariant.variant.name,
      },
      collection: {
        code: r.cardVariant.card.collection.code,
        name: r.cardVariant.card.collection.name,
      },
      quantity: r.quantity,
    }));

    return { total, page, limit, totalPages: Math.ceil(total / limit), cards };
  }
}
