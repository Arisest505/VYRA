import { Injectable } from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { prisma } from "@vyra/database";
import type { Prisma } from "@vyra/database";

type CardWithVariants = Prisma.CardGetPayload<{
  include: {
    rarity: true;
    creature: true;
    variants: { include: { variant: true } };
  };
}>;

export interface DropResult {
  cardId: string;
  variantId: string;
  code: string;
  name: string;
  imageUrl: string | null;
  rarity: { code: string; name: string; color: string | null };
  variant: { code: string; name: string };
}

@Injectable()
export class DropEngineService {
  private randomFloat(): number {
    return randomBytes(4).readUInt32LE(0) / 0x100000000;
  }

  private weighted<T>(items: T[], weight: (t: T) => number): T | null {
    if (items.length === 0) return null;
    const total = items.reduce((s, t) => s + Math.max(0, weight(t)), 0);
    if (total <= 0) return items[0] ?? null;
    let r = this.randomFloat() * total;
    for (const item of items) {
      r -= Math.max(0, weight(item));
      if (r <= 0) return item;
    }
    return items[items.length - 1] ?? null;
  }

  async roll(packId: string): Promise<{ seed: string; results: DropResult[] }> {
    const pack = await prisma.pack.findUnique({
      where: { id: packId },
      include: { slots: { orderBy: { index: "asc" } } },
    });
    if (!pack) {
      throw new Error("Sobre no encontrado");
    }
    if (!pack.collectionId) {
      throw new Error("El sobre no tiene una colección asociada");
    }

    const rarities = await prisma.rarity.findMany({ orderBy: { order: "asc" } });
    const cards: CardWithVariants[] = await prisma.card.findMany({
      where: { collectionId: pack.collectionId, status: "ACTIVE" },
      include: {
        rarity: true,
        creature: true,
        variants: { include: { variant: true }, where: { available: true } },
      },
    });

    const seed = randomBytes(16).toString("hex");
    const results: DropResult[] = [];

    for (const slot of pack.slots) {
      const minOrder = slot.minRarityId
        ? rarities.find((r) => r.id === slot.minRarityId)?.order ?? 0
        : 0;
      const maxOrder = slot.maxRarityId
        ? rarities.find((r) => r.id === slot.maxRarityId)?.order ??
          Number.MAX_SAFE_INTEGER
        : Number.MAX_SAFE_INTEGER;

      const candidates = rarities.filter(
        (r) => r.order >= minOrder && r.order <= maxOrder,
      );
      const rarity = this.weighted(
        candidates,
        (r) => Number(r.probability) || 1,
      );
      if (!rarity) continue;

      const pool = cards.filter((c) => c.rarityId === rarity.id);
      const card =
        pool.length > 0
          ? pool[Math.floor(this.randomFloat() * pool.length)]
          : cards[Math.floor(this.randomFloat() * cards.length)];
      if (!card) continue;

      const allowed = card.variants.filter(
        (v) => slot.variantIds.length === 0 || slot.variantIds.includes(v.variant.code),
      );
      const cv =
        allowed.length > 0
          ? this.weighted(
              allowed,
              (v) => Number(v.probability) || Number(v.variant.probability) || 1,
            )
          : card.variants[0];
      if (!cv) continue;

      results.push({
        cardId: card.id,
        variantId: cv.variantId,
        code: card.code,
        name: card.creature.name,
        imageUrl: card.imageUrl,
        rarity: {
          code: card.rarity.code,
          name: card.rarity.name,
          color: card.rarity.color,
        },
        variant: { code: cv.variant.code, name: cv.variant.name },
      });
    }

    return { seed, results };
  }
}
