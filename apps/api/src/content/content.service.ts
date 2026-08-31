import { randomUUID } from "crypto";
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { prisma } from "@vyra/database";
import type {
  CardStatus,
  CollectionType,
  CosmeticType,
  EventType,
  LoreStatus,
  PackStatus,
  Prisma,
  PublishStatus,
  QuestionDifficulty,
  RewardType,
} from "@vyra/database";
import type {
  CreateCardDto,
  CreateBorderDto,
  CreateCollectionDto,
  CreateCoreDto,
  CreateCosmeticDto,
  CreateCreatureDto,
  CreateEventDto,
  CreateGenerationDto,
  CreateLoreDto,
  CreateNameDto,
  CreatePackDto,
  CreateQuestionDto,
  CreateRarityDto,
  CreateRewardDto,
  CreateVariantDto,
  UpdateBorderDto,
  UpdateCardDto,
  UpdateCollectionDto,
  UpdateCoreDto,
  UpdateCosmeticDto,
  UpdateCreatureDto,
  UpdateEventDto,
  UpdateGenerationDto,
  UpdateLoreDto,
  UpdateNameDto,
  UpdatePackDto,
  UpdateQuestionDto,
  UpdateRarityDto,
  UpdateRewardDto,
  UpdateVariantDto,
  UpsertCardVariantDto,
} from "./dto";

@Injectable()
export class ContentService {
  // ── Lookup entities: Core / Biome / Species ─────────────────
  listCores() {
    return prisma.core.findMany({ orderBy: { code: "asc" } });
  }

  async createCore(dto: CreateCoreDto) {
    const code = dto.code ?? this.generateCode("CORE");
    await this.ensureUnique("core", code);
    return prisma.core.create({ data: { code, name: dto.name, description: dto.description } });
  }

  async updateCore(id: string, dto: UpdateCoreDto) {
    await this.ensureExists("core", id);
    return prisma.core.update({ where: { id }, data: dto });
  }

  async deleteCore(id: string) {
    return this.safeDelete(() => prisma.core.delete({ where: { id } }));
  }

  listBiomes() {
    return prisma.biome.findMany({ orderBy: { name: "asc" } });
  }

  async createBiome(dto: CreateNameDto) {
    await this.ensureUnique("biome", dto.name);
    return prisma.biome.create({ data: { name: dto.name } });
  }

  async updateBiome(id: string, dto: UpdateNameDto) {
    await this.ensureExists("biome", id);
    return prisma.biome.update({ where: { id }, data: dto });
  }

  async deleteBiome(id: string) {
    return this.safeDelete(() => prisma.biome.delete({ where: { id } }));
  }

  listSpecies() {
    return prisma.species.findMany({ orderBy: { name: "asc" } });
  }

  async createSpecies(dto: CreateNameDto) {
    await this.ensureUnique("species", dto.name);
    return prisma.species.create({ data: { name: dto.name } });
  }

  async updateSpecies(id: string, dto: UpdateNameDto) {
    await this.ensureExists("species", id);
    return prisma.species.update({ where: { id }, data: dto });
  }

  async deleteSpecies(id: string) {
    return this.safeDelete(() => prisma.species.delete({ where: { id } }));
  }

  // ── Generations ──────────────────────────────────────────────
  listGenerations() {
    return prisma.generation.findMany({
      orderBy: { order: "asc" },
      include: { _count: { select: { collections: true, cards: true } } },
    });
  }

  async createGeneration(dto: CreateGenerationDto) {
    const code = dto.code ?? this.generateCode("GEN");
    await this.ensureUnique("generation", code);
    return prisma.generation.create({ data: { ...dto, code } });
  }

  async updateGeneration(id: string, dto: UpdateGenerationDto) {
    await this.ensureExists("generation", id);
    return prisma.generation.update({ where: { id }, data: dto });
  }

  async deleteGeneration(id: string) {
    return this.safeDelete(() => prisma.generation.delete({ where: { id } }));
  }

  // ── Collections ──────────────────────────────────────────────
  listCollections() {
    return prisma.collection.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        generation: { select: { name: true } },
        _count: { select: { cards: true } },
      },
    });
  }

  async createCollection(dto: CreateCollectionDto) {
    const code = dto.code ?? this.generateCode("COL");
    await this.ensureUnique("collection", code);
    return prisma.collection.create({
      data: {
        code,
        name: dto.name,
        type: (dto.type as CollectionType) ?? "STANDARD",
        generationId: dto.generationId ?? null,
        description: dto.description,
        bannerUrl: dto.bannerUrl,
        maxCards: dto.maxCards,
        status: (dto.status as PublishStatus) ?? "DRAFT",
      },
    });
  }

  async updateCollection(id: string, dto: UpdateCollectionDto) {
    await this.ensureExists("collection", id);
    return prisma.collection.update({
      where: { id },
      data: {
        name: dto.name,
        type: dto.type as CollectionType | undefined,
        generationId: dto.generationId ?? null,
        description: dto.description,
        bannerUrl: dto.bannerUrl,
        maxCards: dto.maxCards,
        status: dto.status as PublishStatus | undefined,
      },
    });
  }

  async deleteCollection(id: string) {
    return this.safeDelete(() => prisma.collection.delete({ where: { id } }));
  }

  // ── Rarities ─────────────────────────────────────────────────
  listRarities() {
    return prisma.rarity.findMany({
      orderBy: { order: "asc" },
      include: { _count: { select: { cards: true } } },
    });
  }

  async createRarity(dto: CreateRarityDto) {
    const code = dto.code ?? this.generateCode("RAR");
    await this.ensureUnique("rarity", code);
    return prisma.rarity.create({ data: { ...dto, code } });
  }

  async updateRarity(id: string, dto: UpdateRarityDto) {
    await this.ensureExists("rarity", id);
    return prisma.rarity.update({ where: { id }, data: dto });
  }

  async deleteRarity(id: string) {
    return this.safeDelete(() => prisma.rarity.delete({ where: { id } }));
  }

  // ── Creatures ────────────────────────────────────────────────
  listCreatures() {
    return prisma.creature.findMany({
      orderBy: { name: "asc" },
      include: {
        core: { select: { name: true } },
        _count: { select: { cards: true } },
      },
    });
  }

  async createCreature(dto: CreateCreatureDto) {
    return prisma.creature.create({
      data: {
        name: dto.name,
        species: dto.species,
        coreId: dto.coreId ?? null,
        biome: dto.biome,
        description: dto.description,
        imageUrl: dto.imageUrl,
      },
    });
  }

  async updateCreature(id: string, dto: UpdateCreatureDto) {
    await this.ensureExists("creature", id);
    return prisma.creature.update({
      where: { id },
      data: {
        name: dto.name,
        species: dto.species,
        coreId: dto.coreId ?? null,
        biome: dto.biome,
        description: dto.description,
        imageUrl: dto.imageUrl,
      },
    });
  }

  async deleteCreature(id: string) {
    return this.safeDelete(() => prisma.creature.delete({ where: { id } }));
  }

  // ── Cards ────────────────────────────────────────────────────
  listCards() {
    return prisma.card.findMany({
      orderBy: { code: "asc" },
      include: {
        creature: { select: { name: true } },
        rarity: { select: { code: true, name: true } },
        collection: { select: { name: true } },
        generation: { select: { name: true } },
        _count: { select: { variants: true } },
      },
    });
  }

  async createCard(dto: CreateCardDto) {
    const code = dto.code ?? this.generateCode("CART");
    await this.ensureUnique("card", code);
    return prisma.card.create({
      data: {
        code,
        creatureId: dto.creatureId,
        generationId: dto.generationId,
        collectionId: dto.collectionId,
        number: dto.number,
        rarityId: dto.rarityId,
        isSecret: dto.isSecret ?? false,
        pricePoints: dto.pricePoints,
        status: (dto.status as CardStatus) ?? "DRAFT",
        imageUrl: dto.imageUrl,
      },
    });
  }

  async updateCard(id: string, dto: UpdateCardDto) {
    await this.ensureExists("card", id);
    return prisma.card.update({
      where: { id },
      data: {
        creatureId: dto.creatureId,
        generationId: dto.generationId,
        collectionId: dto.collectionId,
        number: dto.number,
        rarityId: dto.rarityId,
        isSecret: dto.isSecret,
        pricePoints: dto.pricePoints,
        status: dto.status as CardStatus | undefined,
        imageUrl: dto.imageUrl,
      },
    });
  }

  async deleteCard(id: string) {
    return this.safeDelete(() => prisma.card.delete({ where: { id } }));
  }

  // ── Lore ─────────────────────────────────────────────────────
  listLore() {
    return prisma.loreChapter.findMany({
      orderBy: { order: "asc" },
      include: { _count: { select: { media: true } } },
    });
  }

  async createLore(dto: CreateLoreDto) {
    const code = dto.code ?? this.generateCode("LOR");
    await this.ensureUnique("loreChapter", code);
    return prisma.loreChapter.create({
      data: {
        code,
        title: dto.title,
        subtitle: dto.subtitle,
        content: dto.content,
        coverUrl: dto.coverUrl,
        order: dto.order ?? 1,
        status: (dto.status as LoreStatus) ?? "DRAFT",
        creatureId: dto.creatureId ?? null,
      },
    });
  }

  async updateLore(id: string, dto: UpdateLoreDto) {
    await this.ensureExists("loreChapter", id);
    return prisma.loreChapter.update({
      where: { id },
      data: {
        title: dto.title,
        subtitle: dto.subtitle,
        content: dto.content,
        coverUrl: dto.coverUrl,
        order: dto.order,
        status: dto.status as LoreStatus | undefined,
        creatureId: dto.creatureId ?? null,
      },
    });
  }

  async deleteLore(id: string) {
    return this.safeDelete(() => prisma.loreChapter.delete({ where: { id } }));
  }

  // ── Rewards ──────────────────────────────────────────────────
  listRewards() {
    return prisma.reward.findMany({ orderBy: { createdAt: "asc" } });
  }

  async createReward(dto: CreateRewardDto) {
    const code = dto.code ?? this.generateCode("RWD");
    await this.ensureUnique("reward", code);
    return prisma.reward.create({
      data: {
        code,
        name: dto.name,
        type: dto.type as RewardType,
        amount: dto.amount,
        pricePoints: dto.pricePoints,
        stock: dto.stock,
        remaining: dto.stock,
        refId: dto.refId,
        imageUrl: dto.imageUrl,
        description: dto.description,
      },
    });
  }

  async updateReward(id: string, dto: UpdateRewardDto) {
    await this.ensureExists("reward", id);
    return prisma.reward.update({
      where: { id },
      data: {
        name: dto.name,
        type: dto.type as RewardType | undefined,
        amount: dto.amount,
        pricePoints: dto.pricePoints,
        stock: dto.stock,
        remaining: dto.stock,
        refId: dto.refId,
        imageUrl: dto.imageUrl,
        description: dto.description,
      },
    });
  }

  async deleteReward(id: string) {
    return this.safeDelete(() => prisma.reward.delete({ where: { id } }));
  }

  // ── Events ───────────────────────────────────────────────────
  listEvents() {
    return prisma.event.findMany({
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { questions: true } } },
    });
  }

  async createEvent(dto: CreateEventDto) {
    const code = dto.code ?? this.generateCode("EVT");
    await this.ensureUnique("event", code);
    return prisma.event.create({
      data: {
        code,
        name: dto.name,
        type: (dto.type as EventType) ?? "SPECIAL",
        description: dto.description,
        bannerUrl: dto.bannerUrl,
        status: (dto.status as PublishStatus) ?? "DRAFT",
        rewards: dto.rewards ?? undefined,
        rules: (dto.rules as Prisma.InputJsonValue) ?? undefined,
      },
    });
  }

  async updateEvent(id: string, dto: UpdateEventDto) {
    await this.ensureExists("event", id);
    return prisma.event.update({
      where: { id },
      data: {
        name: dto.name,
        type: dto.type as EventType | undefined,
        description: dto.description,
        bannerUrl: dto.bannerUrl,
        status: dto.status as PublishStatus | undefined,
        rewards: dto.rewards,
        rules: (dto.rules as Prisma.InputJsonValue) ?? undefined,
      },
    });
  }

  async deleteEvent(id: string) {
    return this.safeDelete(() => prisma.event.delete({ where: { id } }));
  }

  // ── Questions ────────────────────────────────────────────────
  listQuestions() {
    return prisma.question.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        event: { select: { name: true } },
        _count: { select: { answers: true } },
      },
    });
  }

  async createQuestion(dto: CreateQuestionDto) {
    const code = dto.code ?? this.generateCode("QST");
    await this.ensureUnique("question", code);
    const type = dto.type ?? "CHOICE";
    const answers = (dto.answers ?? []).map((a, i) => ({
      text: a.text,
      isCorrect: type === "TEXT" ? i === 0 : (a.isCorrect ?? false),
      order: i,
    }));
    return prisma.question.create({
      data: {
        code,
        eventId: dto.eventId,
        prompt: dto.prompt,
        type,
        imageUrl: dto.imageUrl,
        difficulty: (dto.difficulty as QuestionDifficulty) ?? "MEDIUM",
        maxAttempts: dto.maxAttempts ?? 1,
        rewardPoints: dto.rewardPoints,
        answers: { create: answers },
      },
      include: { answers: true },
    });
  }

  async updateQuestion(id: string, dto: UpdateQuestionDto) {
    await this.ensureExists("question", id);
    return prisma.question.update({
      where: { id },
      data: {
        prompt: dto.prompt,
        type: dto.type,
        imageUrl: dto.imageUrl,
        difficulty: dto.difficulty as QuestionDifficulty | undefined,
        maxAttempts: dto.maxAttempts,
        rewardPoints: dto.rewardPoints,
      },
    });
  }

  async deleteQuestion(id: string) {
    return this.safeDelete(() => prisma.question.delete({ where: { id } }));
  }

  // ── Cosmetics ────────────────────────────────────────────────
  listCosmetics() {
    return prisma.cosmetic.findMany({ orderBy: [{ type: "asc" }, { createdAt: "asc" }] });
  }

  async createCosmetic(dto: CreateCosmeticDto) {
    const code = dto.code ?? this.generateCode("COS");
    await this.ensureUnique("cosmetic", code);
    return prisma.cosmetic.create({
      data: {
        code,
        name: dto.name,
        type: dto.type as CosmeticType,
        imageUrl: dto.imageUrl,
        animation: dto.animation,
        pricePoints: dto.pricePoints,
        available: dto.available ?? true,
      },
    });
  }

  async updateCosmetic(id: string, dto: UpdateCosmeticDto) {
    await this.ensureExists("cosmetic", id);
    return prisma.cosmetic.update({
      where: { id },
      data: {
        name: dto.name,
        type: dto.type as CosmeticType | undefined,
        imageUrl: dto.imageUrl,
        animation: dto.animation,
        pricePoints: dto.pricePoints,
        available: dto.available,
      },
    });
  }

  async deleteCosmetic(id: string) {
    return this.safeDelete(() => prisma.cosmetic.delete({ where: { id } }));
  }

  // ── Level Borders ────────────────────────────────────────────
  listBorders() {
    return prisma.levelBorder.findMany({ orderBy: { minLevel: "asc" } });
  }

  async createBorder(dto: CreateBorderDto) {
    return prisma.levelBorder.create({ data: dto });
  }

  async updateBorder(id: string, dto: UpdateBorderDto) {
    await this.ensureExists("levelBorder", id);
    return prisma.levelBorder.update({ where: { id }, data: dto });
  }

  async deleteBorder(id: string) {
    return this.safeDelete(() => prisma.levelBorder.delete({ where: { id } }));
  }

  // ── Packs ────────────────────────────────────────────────────
  listPacks() {
    return prisma.pack.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        generation: { select: { id: true, name: true } },
        collection: { select: { id: true, name: true } },
      },
    });
  }

  async createPack(dto: CreatePackDto) {
    const code = dto.code ?? this.generateCode("PCK");
    await this.ensureUnique("pack", code);
    return prisma.pack.create({
      data: {
        code,
        name: dto.name,
        description: dto.description,
        imageUrl: dto.imageUrl,
        priceAmount: dto.priceAmount ?? 0,
        priceCurrency: dto.priceCurrency ?? "USD",
        cardCount: dto.cardCount ?? 5,
        quantity: dto.quantity ?? 1,
        collectionId: dto.collectionId ?? null,
        generationId: dto.generationId ?? null,
        status: (dto.status as PackStatus) ?? "DRAFT",
      },
    });
  }

  async updatePack(id: string, dto: UpdatePackDto) {
    await this.ensureExists("pack", id);
    return prisma.pack.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        imageUrl: dto.imageUrl,
        priceAmount: dto.priceAmount,
        priceCurrency: dto.priceCurrency,
        cardCount: dto.cardCount,
        quantity: dto.quantity,
        collectionId: dto.collectionId ?? null,
        generationId: dto.generationId ?? null,
        status: dto.status as PackStatus | undefined,
      },
    });
  }

  async deletePack(id: string) {
    return this.safeDelete(() => prisma.pack.delete({ where: { id } }));
  }

  // ── Variants (tipos de arte) ─────────────────────────────────
  listVariants() {
    return prisma.variant.findMany({ orderBy: { order: "asc" } });
  }

  async createVariant(dto: CreateVariantDto) {
    await this.ensureUnique("variant", dto.code);
    return prisma.variant.create({
      data: { code: dto.code, name: dto.name, order: dto.order ?? 0, probability: dto.probability },
    });
  }

  async updateVariant(id: string, dto: UpdateVariantDto) {
    await this.ensureExists("variant", id);
    return prisma.variant.update({ where: { id }, data: dto });
  }

  async deleteVariant(id: string) {
    return this.safeDelete(() => prisma.variant.delete({ where: { id } }));
  }

  // ── Variantes de arte de una carta ───────────────────────────
  listCardVariants(cardId: string) {
    return prisma.cardVariant.findMany({
      where: { cardId },
      include: { variant: { select: { id: true, code: true, name: true, order: true } } },
      orderBy: { variant: { order: "asc" } },
    });
  }

  async upsertCardVariant(cardId: string, dto: UpsertCardVariantDto) {
    return prisma.cardVariant.upsert({
      where: { cardId_variantId: { cardId, variantId: dto.variantId } },
      update: { artUrl: dto.artUrl, animation: dto.animation, probability: dto.probability },
      create: {
        cardId,
        variantId: dto.variantId,
        artUrl: dto.artUrl,
        animation: dto.animation,
        probability: dto.probability,
      },
    });
  }

  async deleteCardVariant(id: string) {
    return this.safeDelete(() => prisma.cardVariant.delete({ where: { id } }));
  }

  async getCardVariant(id: string) {
    return prisma.cardVariant.findUnique({
      where: { id },
      include: { variant: { select: { code: true, name: true } }, card: { select: { id: true, code: true } } },
    });
  }

  // ── Misiones ───────────────────────────────────────────────────
  listMissions() {
    return prisma.mission.findMany({
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { progresses: true } } },
    });
  }

  async createMission(dto: import("./dto").CreateMissionDto) {
    const code = dto.code ?? this.generateCode("MSN");
    await this.ensureUnique("mission", code);
    return prisma.mission.create({
      data: {
        code,
        name: dto.name,
        description: dto.description,
        type: (dto.type as import("@vyra/database").MissionType) ?? "CUSTOM",
        objective: { target: dto.target ?? 1 },
        rewardPoints: dto.rewardPoints ?? 0,
        status: (dto.status as import("@vyra/database").PublishStatus) ?? "DRAFT",
      },
    });
  }

  async updateMission(id: string, dto: import("./dto").UpdateMissionDto) {
    await this.ensureExists("mission", id);
    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.type !== undefined) data.type = dto.type as import("@vyra/database").MissionType;
    if (dto.target !== undefined) data.objective = { target: dto.target };
    if (dto.rewardPoints !== undefined) data.rewardPoints = dto.rewardPoints;
    if (dto.status !== undefined) data.status = dto.status as import("@vyra/database").PublishStatus;
    return prisma.mission.update({ where: { id }, data });
  }

  async deleteMission(id: string) {
    return this.safeDelete(() => prisma.mission.delete({ where: { id } }));
  }

  // ── Helpers ──────────────────────────────────────────────────
  private generateCode(prefix: string): string {
    return `${prefix}-${randomUUID().slice(0, 8).toUpperCase()}`;
  }

  private async ensureExists(model: string, id: string): Promise<void> {
    const anyPrisma = prisma as unknown as Record<string, { findUnique: (a: object) => Promise<unknown> }>;
    const delegate = anyPrisma[model];
    if (delegate && !(await delegate.findUnique({ where: { id } }))) {
      throw new NotFoundException("Registro no encontrado");
    }
  }

  private async ensureUnique(model: string, code: string): Promise<void> {
    const anyPrisma = prisma as unknown as Record<string, { findUnique: (a: object) => Promise<unknown> }>;
    const delegate = anyPrisma[model];
    if (delegate && (await delegate.findUnique({ where: { code } }))) {
      throw new BadRequestException(`Ya existe un registro con el código "${code}"`);
    }
  }

  private async safeDelete(fn: () => Promise<unknown>): Promise<{ ok: boolean }> {
    try {
      await fn();
      return { ok: true };
    } catch {
      throw new BadRequestException(
        "No se puede eliminar: el registro tiene dependencias.",
      );
    }
  }
}
