import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";

@Injectable()
export class InventoryService {
  async getInventory(userId: string) {
    const [items, cosmetics, cards] = await Promise.all([
      prisma.inventoryItem.findMany({
        where: { userId },
        orderBy: { acquiredAt: "desc" },
      }),
      prisma.userCosmetic.findMany({
        where: { userId },
        include: { cosmetic: true },
        orderBy: { acquiredAt: "desc" },
      }),
      prisma.cardOwnership.findMany({
        where: { userId },
        select: { cardId: true, quantity: true },
      }),
    ]);

    const packIds = items
      .filter((i) => i.type === "PACK")
      .map((i) => i.refId);
    const packs = packIds.length
      ? await prisma.pack.findMany({
          where: { id: { in: packIds } },
          select: { id: true, code: true, name: true },
        })
      : [];
    const packById = new Map(packs.map((p) => [p.id, p]));

    const resolvedItems = items.map((i) => {
      const pack = i.type === "PACK" ? packById.get(i.refId) : undefined;
      return {
        id: i.id,
        type: i.type,
        refId: i.refId,
        name: pack?.name ?? null,
        code: pack?.code ?? null,
        quantity: i.quantity,
        source: i.source,
        acquiredAt: i.acquiredAt,
      };
    });

    const uniqueCards = new Set(cards.map((c) => c.cardId)).size;
    const totalCards = cards.reduce((sum, c) => sum + c.quantity, 0);

    return {
      packs: resolvedItems.filter((i) => i.type === "PACK"),
      items: resolvedItems.filter((i) => i.type !== "PACK"),
      cosmetics: cosmetics.map((c) => ({
        id: c.cosmetic.id,
        code: c.cosmetic.code,
        name: c.cosmetic.name,
        type: c.cosmetic.type,
        imageUrl: c.cosmetic.imageUrl,
        acquiredAt: c.acquiredAt,
      })),
      cards: { uniqueCards, totalCards },
    };
  }
}
