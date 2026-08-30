import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";

interface OwnedCard {
  code: string;
  cardCode: string;
  name: string;
  imageUrl: string | null;
  variantCode: string;
  variantName: string;
  rarityCode: string;
  rarityName: string;
  rarityColor: string | null;
  rarityOrder: number;
  quantity: number;
  isSecret: boolean;
}

@Injectable()
export class RankingsService {
  async getRankings() {
    const borders = await prisma.levelBorder.findMany({
      orderBy: { minLevel: "asc" },
    });

    const points = await prisma.profile.findMany({
      orderBy: { points: "desc" },
      take: 20,
      include: { user: { select: { id: true, username: true, image: true } } },
    });

    const ownership = await prisma.cardOwnership.findMany({
      select: { userId: true, cardId: true },
    });
    const uniqueByUser = new Map<string, Set<string>>();
    for (const o of ownership) {
      const set = uniqueByUser.get(o.userId) ?? new Set<string>();
      set.add(o.cardId);
      uniqueByUser.set(o.userId, set);
    }
    const uniqueList = [...uniqueByUser.entries()]
      .map(([userId, set]) => ({ userId, count: set.size }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);

    const userIds = [
      ...new Set([
        ...points.map((p) => p.userId),
        ...uniqueList.map((e) => e.userId),
      ]),
    ];

    const [profiles, equipment, cardRows] = await Promise.all([
      prisma.profile.findMany({
        where: { userId: { in: userIds } },
        include: { user: { select: { id: true, username: true, image: true } } },
      }),
      prisma.userEquipment.findMany({ where: { userId: { in: userIds } } }),
      prisma.cardOwnership.findMany({
        where: { userId: { in: userIds } },
        include: {
          cardVariant: {
            include: {
              card: { include: { creature: true, rarity: true } },
              variant: { select: { code: true, name: true } },
            },
          },
        },
      }),
    ]);

    const profileById = new Map(profiles.map((p) => [p.userId, p]));
    const equipById = new Map(equipment.map((e) => [e.userId, e]));

    const cosmeticIds = [
      ...new Set(
        equipment
          .flatMap((e) => [
            e.avatarCosmeticId,
            e.frameCosmeticId,
            e.backgroundCosmeticId,
            e.titleCosmeticId,
          ])
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const cosmetics = cosmeticIds.length
      ? await prisma.cosmetic.findMany({ where: { id: { in: cosmeticIds } } })
      : [];
    const cosmeticById = new Map(cosmetics.map((c) => [c.id, c]));

    const borderFor = (level: number) => {
      let match = null;
      for (const b of borders) {
        if (b.minLevel <= level && (b.maxLevel == null || b.maxLevel >= level)) {
          match = b;
        }
      }
      return match;
    };
    const resolve = (id?: string | null) => (id ? cosmeticById.get(id) ?? null : null);

    const buildProfile = (userId: string) => {
      const p = profileById.get(userId);
      if (!p) return null;
      const eq = equipById.get(userId);
      const border = borderFor(p.level);
      return {
        userId,
        username: p.user.username ?? "?",
        image: p.user.image,
        level: p.level,
        points: p.points,
        vyraColor: border?.color ?? "#0d9488",
        levelBorder: border
          ? {
              id: border.id,
              name: border.name,
              color: border.color,
            }
          : null,
        equipment: {
          avatar: resolve(eq?.avatarCosmeticId),
          frame: resolve(eq?.frameCosmeticId),
          background: resolve(eq?.backgroundCosmeticId),
          title: resolve(eq?.titleCosmeticId),
        },
      };
    };

    const cardsByUser = new Map<string, Map<string, OwnedCard>>();
    for (const o of cardRows) {
      const card = o.cardVariant.card;
      const variant = o.cardVariant.variant;
      const userMap = cardsByUser.get(o.userId) ?? new Map<string, OwnedCard>();
      const key = `${card.id}:${o.variantId}`;
      const existing = userMap.get(key);
      if (existing) {
        existing.quantity += o.quantity;
      } else {
        userMap.set(key, {
          code: `${card.code}-${variant.code}`,
          cardCode: card.code,
          name: card.creature.name,
          imageUrl: o.cardVariant.artUrl ?? card.imageUrl,
          variantCode: variant.code,
          variantName: variant.name,
          rarityCode: card.rarity.code,
          rarityName: card.rarity.name,
          rarityColor: card.rarity.color,
          rarityOrder: card.rarity.order,
          quantity: o.quantity,
          isSecret: card.isSecret,
        });
      }
      cardsByUser.set(o.userId, userMap);
    }
    const cardsArray = new Map<string, OwnedCard[]>();
    for (const [userId, userMap] of cardsByUser) {
      cardsArray.set(
        userId,
        [...userMap.values()].sort((a, b) => b.rarityOrder - a.rarityOrder),
      );
    }

    return [
      {
        code: "POINTS",
        name: "Puntos",
        entries: points.map((p, i) => ({
          rank: i + 1,
          value: p.points,
          profile: buildProfile(p.userId),
        })),
      },
      {
        code: "UNIQUE_CARDS",
        name: "Cartas únicas",
        entries: uniqueList.map((e, i) => ({
          rank: i + 1,
          value: e.count,
          profile: buildProfile(e.userId),
          cards: cardsArray.get(e.userId) ?? [],
        })),
      },
    ];
  }
}
