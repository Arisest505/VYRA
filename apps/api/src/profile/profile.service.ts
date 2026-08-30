import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";
import { ProgressionService } from "../progression/progression.service";

@Injectable()
export class ProfileService {
  constructor(private readonly progression: ProgressionService) {}

  async getProfile(userId: string) {
    const [user, profile, equipment, cards, collections] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.profile.findUnique({ where: { userId } }),
      prisma.userEquipment.findUnique({ where: { userId } }),
      prisma.cardOwnership.findMany({
        where: { userId },
        select: { cardId: true, variantId: true, quantity: true },
      }),
      prisma.collection.findMany({
        where: { status: "ACTIVE" },
        include: {
          cards: { include: { variants: { select: { variantId: true } } } },
        },
      }),
    ]);

    const uniqueCards = cards.length;
    const totalCards = cards.reduce((s, c) => s + c.quantity, 0);
    const ownedSet = new Set(cards.map((c) => `${c.cardId}:${c.variantId}`));

    let collectionsCompleted = 0;
    for (const col of collections) {
      let total = 0;
      let owned = 0;
      for (const card of col.cards) {
        const variantIds = card.variants.map((v) => v.variantId);
        if (variantIds.length === 0) {
          total += 1;
          if (ownedSet.has(`${card.id}:`)) owned += 1;
        } else {
          for (const vid of variantIds) {
            total += 1;
            if (ownedSet.has(`${card.id}:${vid}`)) owned += 1;
          }
        }
      }
      if (total > 0 && owned === total) collectionsCompleted += 1;
    }

    const equipmentIds = [
      equipment?.avatarCosmeticId,
      equipment?.frameCosmeticId,
      equipment?.backgroundCosmeticId,
      equipment?.iconCosmeticId,
      equipment?.badgeCosmeticId,
      equipment?.titleCosmeticId,
    ].filter((id): id is string => Boolean(id));

    const equippedCosmetics = equipmentIds.length
      ? await prisma.cosmetic.findMany({ where: { id: { in: equipmentIds } } })
      : [];
    const cosmeticById = new Map(equippedCosmetics.map((c) => [c.id, c]));

    const resolve = (id?: string | null) => (id ? cosmeticById.get(id) ?? null : null);

    const level = profile?.level ?? 1;
    const border = await this.progression.findCurrentBorder(level);

    return {
      username: user?.username ?? null,
      name: user?.name ?? null,
      image: user?.image ?? null,
      level,
      xp: profile?.xp ?? 0,
      points: profile?.points ?? 0,
      bio: profile?.bio ?? null,
      title: profile?.title ?? null,
      vyraColor: border?.color ?? "#0d9488",
      levelBorder: border
        ? { id: border.id, name: border.name, imageUrl: border.imageUrl, color: border.color }
        : null,
      stats: {
        uniqueCards,
        totalCards,
        collectionsCompleted,
        collectionsTotal: collections.length,
      },
      equipment: {
        avatar: resolve(equipment?.avatarCosmeticId),
        frame: resolve(equipment?.frameCosmeticId),
        background: resolve(equipment?.backgroundCosmeticId),
        icon: resolve(equipment?.iconCosmeticId),
        badge: resolve(equipment?.badgeCosmeticId),
        title: resolve(equipment?.titleCosmeticId),
      },
    };
  }
}
