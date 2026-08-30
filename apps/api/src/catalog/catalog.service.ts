import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { Prisma } from "@vyra/database";
import type { ListCardsQueryDto } from "./dto/list-cards.dto";

@Injectable()
export class CatalogService {
  listRarities() {
    return prisma.rarity.findMany({ orderBy: { order: "asc" } });
  }

  listGenerations() {
    return prisma.generation.findMany({ orderBy: { order: "asc" } });
  }

  listCollections() {
    return prisma.collection.findMany({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { cards: true } } },
    });
  }

  async listCards(query: ListCardsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 24;

    const where: Prisma.CardWhereInput = {
      status: "ACTIVE",
      ...(query.collection ? { collection: { code: query.collection } } : {}),
      ...(query.generation ? { generation: { code: query.generation } } : {}),
      ...(query.rarity ? { rarity: { code: query.rarity } } : {}),
    };

    const rows = await prisma.card.findMany({
      where,
      include: {
        creature: true,
        rarity: true,
        collection: true,
        variants: {
          include: { variant: true },
          orderBy: { variant: { order: "asc" } },
        },
      },
      orderBy: [{ collectionId: "asc" }, { number: "asc" }],
    });

    const search = query.search?.trim().toLowerCase();
    const all: Record<string, unknown>[] = [];

    for (const c of rows) {
      const variants = c.variants.length > 0 ? c.variants : [null];
      for (const cv of variants) {
        const entry = {
          id: cv ? cv.id : c.id,
          code: cv ? `${c.code}-${cv.variant.code}` : c.code,
          cardCode: c.code,
          number: c.number,
          isSecret: c.isSecret,
          imageUrl: cv ? (cv.artUrl ?? c.imageUrl) : c.imageUrl,
          variant: cv
            ? { code: cv.variant.code, name: cv.variant.name }
            : { code: "NORMAL", name: "Normal" },
          creature: {
            id: c.creature.id,
            name: c.creature.name,
            species: c.creature.species,
            biome: c.creature.biome,
          },
          rarity: {
            code: c.rarity.code,
            name: c.rarity.name,
            color: c.rarity.color,
          },
          collection: { code: c.collection.code, name: c.collection.name },
        };

        if (search) {
          const haystack = `${c.creature.name} ${c.code} ${entry.variant?.name ?? ""}`.toLowerCase();
          if (!haystack.includes(search)) continue;
        }
        all.push(entry);
      }
    }

    const total = all.length;
    const start = (page - 1) * limit;
    const cards = all.slice(start, start + limit);

    return {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      cards,
    };
  }

  async getCard(code: string) {
    const card = await prisma.card.findUnique({
      where: { code },
      include: {
        creature: { include: { core: true } },
        rarity: true,
        collection: true,
        generation: true,
        variants: {
          include: { variant: true },
          orderBy: { variant: { order: "asc" } },
        },
      },
    });
    if (!card) {
      throw new NotFoundException("Carta no encontrada");
    }
    return card;
  }

  async getCreature(id: string) {
    const creature = await prisma.creature.findUnique({
      where: { id },
      include: {
        core: true,
        evolutions: { include: { evolvesTo: true } },
        cards: {
          include: { rarity: true, collection: true },
          orderBy: { number: "asc" },
        },
      },
    });
    if (!creature) {
      throw new NotFoundException("Criatura no encontrada");
    }
    return creature;
  }
}
