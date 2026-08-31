import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { Prisma } from "@vyra/database";
import { TranslationService } from "../common/services/translation.service";
import type { ListCardsQueryDto } from "./dto/list-cards.dto";

@Injectable()
export class CatalogService {
  constructor(private readonly translation: TranslationService) {}

  listRarities() {
    return prisma.rarity.findMany({ orderBy: { order: "asc" } });
  }

  async listGenerations(lang?: string) {
    const gens = await prisma.generation.findMany({ orderBy: { order: "asc" } });
    if (lang === "en") {
      return Promise.all(
        gens.map(async (g) => ({
          ...g,
          name: (await this.translation.translate(g.name, "en")) ?? g.name,
          description: g.description ? ((await this.translation.translate(g.description, "en")) ?? g.description) : g.description,
        })),
      );
    }
    return gens;
  }

  async listCollections(lang?: string) {
    const cols = await prisma.collection.findMany({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { cards: true } } },
    });
    if (lang === "en") {
      return Promise.all(
        cols.map(async (c) => ({
          ...c,
          name: (await this.translation.translate(c.name, "en")) ?? c.name,
          description: c.description ? ((await this.translation.translate(c.description, "en")) ?? c.description) : c.description,
        })),
      );
    }
    return cols;
  }

  async listCards(query: ListCardsQueryDto, lang?: string) {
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

    if (lang === "en") {
      for (const e of all as Array<Record<string, unknown>>) {
        const ce = (e as { creature: { biome: string | null }; collection: { name: string } });
        if (ce.creature?.biome) {
          ce.creature.biome = (await this.translation.translate(ce.creature.biome, "en")) ?? ce.creature.biome;
        }
        if (ce.collection?.name) {
          ce.collection.name = (await this.translation.translate(ce.collection.name, "en")) ?? ce.collection.name;
        }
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

  async getCard(code: string, lang?: string) {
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
    if (lang === "en") {
      if (card.creature.biome) card.creature.biome = (await this.translation.translate(card.creature.biome, "en")) ?? card.creature.biome;
      if (card.creature.description) card.creature.description = (await this.translation.translate(card.creature.description, "en")) ?? card.creature.description;
      if (card.creature.behavior) card.creature.behavior = (await this.translation.translate(card.creature.behavior, "en")) ?? card.creature.behavior;
      if (card.creature.loreSummary) card.creature.loreSummary = (await this.translation.translate(card.creature.loreSummary, "en")) ?? card.creature.loreSummary;
      if (card.collection.name) card.collection.name = (await this.translation.translate(card.collection.name, "en")) ?? card.collection.name;
      if (card.collection.description) card.collection.description = (await this.translation.translate(card.collection.description, "en")) ?? card.collection.description;
      if (card.generation.name) card.generation.name = (await this.translation.translate(card.generation.name, "en")) ?? card.generation.name;
      if (card.generation.description) card.generation.description = (await this.translation.translate(card.generation.description, "en")) ?? card.generation.description;
    }
    return card;
  }

  async getCreature(id: string, lang?: string) {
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
    if (lang === "en") {
      if (creature.biome) creature.biome = (await this.translation.translate(creature.biome, "en")) ?? creature.biome;
      if (creature.description) creature.description = (await this.translation.translate(creature.description, "en")) ?? creature.description;
      if (creature.behavior) creature.behavior = (await this.translation.translate(creature.behavior, "en")) ?? creature.behavior;
      if (creature.loreSummary) creature.loreSummary = (await this.translation.translate(creature.loreSummary, "en")) ?? creature.loreSummary;
      if (creature.species) creature.species = (await this.translation.translate(creature.species, "en")) ?? creature.species;
    }
    return creature;
  }
}
