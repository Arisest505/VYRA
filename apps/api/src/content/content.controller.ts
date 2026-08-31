import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { ContentService } from "./content.service";
import {
  CreateCardDto,
  CreateBorderDto,
  CreateCollectionDto,
  CreateCoreDto,
  CreateCosmeticDto,
  CreateCreatureDto,
  CreateEventDto,
  CreateGenerationDto,
  CreateLoreDto,
  CreateMissionDto,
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
  UpdateMissionDto,
  UpdateNameDto,
  UpdatePackDto,
  UpdateQuestionDto,
  UpdateRarityDto,
  UpdateRewardDto,
  UpdateVariantDto,
  UpsertCardVariantDto,
} from "./dto";

@Controller("content")
@Roles("ADMIN", "SUPER_ADMIN", "EDITOR", "MODERATOR")
export class ContentController {
  constructor(private readonly content: ContentService) {}

  // ── Cores ────────────────────────────────────────────────────
  @Get("cores")
  listCores() {
    return this.content.listCores();
  }

  @Post("cores")
  createCore(@Body() dto: CreateCoreDto) {
    return this.content.createCore(dto);
  }

  @Patch("cores/:id")
  updateCore(@Param("id") id: string, @Body() dto: UpdateCoreDto) {
    return this.content.updateCore(id, dto);
  }

  @Delete("cores/:id")
  deleteCore(@Param("id") id: string) {
    return this.content.deleteCore(id);
  }

  // ── Biomes ───────────────────────────────────────────────────
  @Get("biomes")
  listBiomes() {
    return this.content.listBiomes();
  }

  @Post("biomes")
  createBiome(@Body() dto: CreateNameDto) {
    return this.content.createBiome(dto);
  }

  @Patch("biomes/:id")
  updateBiome(@Param("id") id: string, @Body() dto: UpdateNameDto) {
    return this.content.updateBiome(id, dto);
  }

  @Delete("biomes/:id")
  deleteBiome(@Param("id") id: string) {
    return this.content.deleteBiome(id);
  }

  // ── Species ──────────────────────────────────────────────────
  @Get("species")
  listSpecies() {
    return this.content.listSpecies();
  }

  @Post("species")
  createSpecies(@Body() dto: CreateNameDto) {
    return this.content.createSpecies(dto);
  }

  @Patch("species/:id")
  updateSpecies(@Param("id") id: string, @Body() dto: UpdateNameDto) {
    return this.content.updateSpecies(id, dto);
  }

  @Delete("species/:id")
  deleteSpecies(@Param("id") id: string) {
    return this.content.deleteSpecies(id);
  }

  // ── Generations ──────────────────────────────────────────────
  @Get("generations")
  listGenerations() {
    return this.content.listGenerations();
  }

  @Post("generations")
  createGeneration(@Body() dto: CreateGenerationDto) {
    return this.content.createGeneration(dto);
  }

  @Patch("generations/:id")
  updateGeneration(@Param("id") id: string, @Body() dto: UpdateGenerationDto) {
    return this.content.updateGeneration(id, dto);
  }

  @Delete("generations/:id")
  deleteGeneration(@Param("id") id: string) {
    return this.content.deleteGeneration(id);
  }

  // ── Collections ──────────────────────────────────────────────
  @Get("collections")
  listCollections() {
    return this.content.listCollections();
  }

  @Post("collections")
  createCollection(@Body() dto: CreateCollectionDto) {
    return this.content.createCollection(dto);
  }

  @Patch("collections/:id")
  updateCollection(@Param("id") id: string, @Body() dto: UpdateCollectionDto) {
    return this.content.updateCollection(id, dto);
  }

  @Delete("collections/:id")
  deleteCollection(@Param("id") id: string) {
    return this.content.deleteCollection(id);
  }

  // ── Rarities ─────────────────────────────────────────────────
  @Get("rarities")
  listRarities() {
    return this.content.listRarities();
  }

  @Post("rarities")
  createRarity(@Body() dto: CreateRarityDto) {
    return this.content.createRarity(dto);
  }

  @Patch("rarities/:id")
  updateRarity(@Param("id") id: string, @Body() dto: UpdateRarityDto) {
    return this.content.updateRarity(id, dto);
  }

  @Delete("rarities/:id")
  deleteRarity(@Param("id") id: string) {
    return this.content.deleteRarity(id);
  }

  // ── Creatures ────────────────────────────────────────────────
  @Get("creatures")
  listCreatures() {
    return this.content.listCreatures();
  }

  @Post("creatures")
  createCreature(@Body() dto: CreateCreatureDto) {
    return this.content.createCreature(dto);
  }

  @Patch("creatures/:id")
  updateCreature(@Param("id") id: string, @Body() dto: UpdateCreatureDto) {
    return this.content.updateCreature(id, dto);
  }

  @Delete("creatures/:id")
  deleteCreature(@Param("id") id: string) {
    return this.content.deleteCreature(id);
  }

  // ── Cards ────────────────────────────────────────────────────
  @Get("cards")
  listCards() {
    return this.content.listCards();
  }

  @Post("cards")
  createCard(@Body() dto: CreateCardDto) {
    return this.content.createCard(dto);
  }

  @Patch("cards/:id")
  updateCard(@Param("id") id: string, @Body() dto: UpdateCardDto) {
    return this.content.updateCard(id, dto);
  }

  @Delete("cards/:id")
  deleteCard(@Param("id") id: string) {
    return this.content.deleteCard(id);
  }

  // ── Lore ─────────────────────────────────────────────────────
  @Get("lore")
  listLore() {
    return this.content.listLore();
  }

  @Post("lore")
  createLore(@Body() dto: CreateLoreDto) {
    return this.content.createLore(dto);
  }

  @Patch("lore/:id")
  updateLore(@Param("id") id: string, @Body() dto: UpdateLoreDto) {
    return this.content.updateLore(id, dto);
  }

  @Delete("lore/:id")
  deleteLore(@Param("id") id: string) {
    return this.content.deleteLore(id);
  }

  // ── Rewards ──────────────────────────────────────────────────
  @Get("rewards")
  listRewards() {
    return this.content.listRewards();
  }

  @Post("rewards")
  createReward(@Body() dto: CreateRewardDto) {
    return this.content.createReward(dto);
  }

  @Patch("rewards/:id")
  updateReward(@Param("id") id: string, @Body() dto: UpdateRewardDto) {
    return this.content.updateReward(id, dto);
  }

  @Delete("rewards/:id")
  deleteReward(@Param("id") id: string) {
    return this.content.deleteReward(id);
  }

  // ── Events ───────────────────────────────────────────────────
  @Get("events")
  listEvents() {
    return this.content.listEvents();
  }

  @Post("events")
  createEvent(@Body() dto: CreateEventDto) {
    return this.content.createEvent(dto);
  }

  @Patch("events/:id")
  updateEvent(@Param("id") id: string, @Body() dto: UpdateEventDto) {
    return this.content.updateEvent(id, dto);
  }

  @Delete("events/:id")
  deleteEvent(@Param("id") id: string) {
    return this.content.deleteEvent(id);
  }

  // ── Questions ────────────────────────────────────────────────
  @Get("questions")
  listQuestions() {
    return this.content.listQuestions();
  }

  @Post("questions")
  createQuestion(@Body() dto: CreateQuestionDto) {
    return this.content.createQuestion(dto);
  }

  @Patch("questions/:id")
  updateQuestion(@Param("id") id: string, @Body() dto: UpdateQuestionDto) {
    return this.content.updateQuestion(id, dto);
  }

  @Delete("questions/:id")
  deleteQuestion(@Param("id") id: string) {
    return this.content.deleteQuestion(id);
  }

  // ── Cosmetics ────────────────────────────────────────────────
  @Get("cosmetics")
  listCosmetics() {
    return this.content.listCosmetics();
  }

  @Post("cosmetics")
  createCosmetic(@Body() dto: CreateCosmeticDto) {
    return this.content.createCosmetic(dto);
  }

  @Patch("cosmetics/:id")
  updateCosmetic(@Param("id") id: string, @Body() dto: UpdateCosmeticDto) {
    return this.content.updateCosmetic(id, dto);
  }

  @Delete("cosmetics/:id")
  deleteCosmetic(@Param("id") id: string) {
    return this.content.deleteCosmetic(id);
  }

  // ── Level Borders ────────────────────────────────────────────
  @Get("borders")
  listBorders() {
    return this.content.listBorders();
  }

  @Post("borders")
  createBorder(@Body() dto: CreateBorderDto) {
    return this.content.createBorder(dto);
  }

  @Patch("borders/:id")
  updateBorder(@Param("id") id: string, @Body() dto: UpdateBorderDto) {
    return this.content.updateBorder(id, dto);
  }

  @Delete("borders/:id")
  deleteBorder(@Param("id") id: string) {
    return this.content.deleteBorder(id);
  }

  // ── Packs ────────────────────────────────────────────────────
  @Get("packs")
  listPacks() {
    return this.content.listPacks();
  }

  @Post("packs")
  createPack(@Body() dto: CreatePackDto) {
    return this.content.createPack(dto);
  }

  @Patch("packs/:id")
  updatePack(@Param("id") id: string, @Body() dto: UpdatePackDto) {
    return this.content.updatePack(id, dto);
  }

  @Delete("packs/:id")
  deletePack(@Param("id") id: string) {
    return this.content.deletePack(id);
  }

  // ── Misiones ───────────────────────────────────────────────────
  @Get("missions")
  listMissions() {
    return this.content.listMissions();
  }

  @Post("missions")
  createMission(@Body() dto: CreateMissionDto) {
    return this.content.createMission(dto);
  }

  @Patch("missions/:id")
  updateMission(@Param("id") id: string, @Body() dto: UpdateMissionDto) {
    return this.content.updateMission(id, dto);
  }

  @Delete("missions/:id")
  deleteMission(@Param("id") id: string) {
    return this.content.deleteMission(id);
  }

  // ── Variants (tipos de arte) ─────────────────────────────────
  @Get("variants")
  listVariants() {
    return this.content.listVariants();
  }

  @Post("variants")
  createVariant(@Body() dto: CreateVariantDto) {
    return this.content.createVariant(dto);
  }

  @Patch("variants/:id")
  updateVariant(@Param("id") id: string, @Body() dto: UpdateVariantDto) {
    return this.content.updateVariant(id, dto);
  }

  @Delete("variants/:id")
  deleteVariant(@Param("id") id: string) {
    return this.content.deleteVariant(id);
  }

  // ── Variantes de arte de una carta ───────────────────────────
  @Get("cards/:id/variants")
  listCardVariants(@Param("id") id: string) {
    return this.content.listCardVariants(id);
  }

  @Post("cards/:id/variants")
  upsertCardVariant(@Param("id") id: string, @Body() dto: UpsertCardVariantDto) {
    return this.content.upsertCardVariant(id, dto);
  }

  @Delete("cardvariants/:id")
  deleteCardVariant(@Param("id") id: string) {
    return this.content.deleteCardVariant(id);
  }

  @Get("cardvariants/:id")
  getCardVariant(@Param("id") id: string) {
    return this.content.getCardVariant(id);
  }
}
