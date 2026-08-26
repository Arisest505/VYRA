import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";

@Injectable()
export class ProfileService {
  async getProfile(userId: string) {
    const [user, profile, equipment, cards, collections] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.profile.findUnique({ where: { userId } }),
      prisma.userEquipment.findUnique({ where: { userId } }),
      prisma.cardOwnership.findMany({
        where: { userId },
        select: { cardId: true, quantity: true },
      }),
      prisma.collection.findMany({
        where: { status: "ACTIVE" },
        include: { cards: { select: { id: true } } },
      }),
    ]);

    const uniqueCards = new Set(cards.map((c) => c.cardId)).size;
    const totalCards = cards.reduce((s, c) => s + c.quantity, 0);
    const ownedSet = new Set(cards.map((c) => c.cardId));

    let collectionsCompleted = 0;
    for (const col of collections) {
      const total = col.cards.length;
      const owned = col.cards.filter((card) => ownedSet.has(card.id)).length;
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

    return {
      username: user?.username ?? null,
      name: user?.name ?? null,
      image: user?.image ?? null,
      level: profile?.level ?? 1,
      points: profile?.points ?? 0,
      bio: profile?.bio ?? null,
      title: profile?.title ?? null,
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
