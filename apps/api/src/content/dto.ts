import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";

// ── Simple lookup entities (name-only) ────────────────────────
export class CreateNameDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class UpdateNameDto {
  @IsOptional()
  @IsString()
  name?: string;
}

export class CreateCoreDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateCoreDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

// ── Generations ────────────────────────────────────────────────
export class CreateGenerationDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;
}

export class UpdateGenerationDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;
}

// ── Collections ────────────────────────────────────────────────
export class CreateCollectionDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  generationId?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  bannerUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  maxCards?: number;

  @IsOptional()
  @IsString()
  status?: string;
}

export class UpdateCollectionDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  generationId?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  bannerUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  maxCards?: number;

  @IsOptional()
  @IsString()
  status?: string;
}

// ── Rarities ───────────────────────────────────────────────────
export class CreateRarityDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @Type(() => Number)
  @IsInt()
  order: number;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  probability?: number;
}

export class UpdateRarityDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  probability?: number;
}

// ── Creatures ──────────────────────────────────────────────────
export class CreateCreatureDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  species?: string;

  @IsOptional()
  @IsString()
  coreId?: string;

  @IsOptional()
  @IsString()
  biome?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

export class UpdateCreatureDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  species?: string;

  @IsOptional()
  @IsString()
  coreId?: string;

  @IsOptional()
  @IsString()
  biome?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

// ── Cards ──────────────────────────────────────────────────────
export class CreateCardDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  creatureId: string;

  @IsString()
  @IsNotEmpty()
  generationId: string;

  @IsString()
  @IsNotEmpty()
  collectionId: string;

  @Type(() => Number)
  @IsInt()
  number: number;

  @IsString()
  @IsNotEmpty()
  rarityId: string;

  @IsOptional()
  @IsBoolean()
  isSecret?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pricePoints?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

export class UpdateCardDto {
  @IsOptional()
  @IsString()
  creatureId?: string;

  @IsOptional()
  @IsString()
  generationId?: string;

  @IsOptional()
  @IsString()
  collectionId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  number?: number;

  @IsOptional()
  @IsString()
  rarityId?: string;

  @IsOptional()
  @IsBoolean()
  isSecret?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pricePoints?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

// ── Lore ───────────────────────────────────────────────────────
export class CreateLoreDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsOptional()
  @IsString()
  coverUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  creatureId?: string;
}

export class UpdateLoreDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  coverUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  creatureId?: string;
}

// ── Rewards ────────────────────────────────────────────────────
export class CreateRewardDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  amount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pricePoints?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  stock?: number;

  @IsOptional()
  @IsString()
  refId?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateRewardDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  amount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pricePoints?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  stock?: number;

  @IsOptional()
  @IsString()
  refId?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

// ── Events ─────────────────────────────────────────────────────
export class CreateEventDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  bannerUrl?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  rewards?: { type?: string; amount?: number; refId?: string };

  @IsOptional()
  @IsObject()
  rules?: {
    milestones?: {
      day: number;
      type?: string;
      amount?: number;
      refId?: string;
    }[];
  };
}

export class UpdateEventDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  bannerUrl?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  rewards?: { type?: string; amount?: number; refId?: string };

  @IsOptional()
  @IsObject()
  rules?: {
    milestones?: {
      day: number;
      type?: string;
      amount?: number;
      refId?: string;
    }[];
  };
}

// ── Questions ──────────────────────────────────────────────────
export class AnswerInputDto {
  @IsString()
  @IsNotEmpty()
  text: string;

  @IsOptional()
  @IsBoolean()
  isCorrect?: boolean;
}

export class CreateQuestionDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  eventId: string;

  @IsString()
  @IsNotEmpty()
  prompt: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  difficulty?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  maxAttempts?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  rewardPoints?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerInputDto)
  answers?: AnswerInputDto[];
}

export class UpdateQuestionDto {
  @IsOptional()
  @IsString()
  prompt?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  difficulty?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  maxAttempts?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  rewardPoints?: number;
}

// ── Cosmetics ──────────────────────────────────────────────────
export class CreateCosmeticDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  animation?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pricePoints?: number;

  @IsOptional()
  @IsBoolean()
  available?: boolean;
}

export class UpdateCosmeticDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  animation?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pricePoints?: number;

  @IsOptional()
  @IsBoolean()
  available?: boolean;
}

// ── Level Borders ──────────────────────────────────────────────
export class CreateBorderDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  imageUrl: string;

  @IsOptional()
  @IsString()
  color?: string;

  @Type(() => Number)
  @IsInt()
  minLevel: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  maxLevel?: number;
}

export class UpdateBorderDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  minLevel?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  maxLevel?: number;
}

// ── Packs ──────────────────────────────────────────────────────
export class CreatePackDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  priceAmount?: number;

  @IsOptional()
  @IsString()
  priceCurrency?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  cardCount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  quantity?: number;

  @IsOptional()
  @IsString()
  collectionId?: string;

  @IsOptional()
  @IsString()
  generationId?: string;

  @IsOptional()
  @IsString()
  status?: string;
}

export class UpdatePackDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  priceAmount?: number;

  @IsOptional()
  @IsString()
  priceCurrency?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  cardCount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  quantity?: number;

  @IsOptional()
  @IsString()
  collectionId?: string;

  @IsOptional()
  @IsString()
  generationId?: string;

  @IsOptional()
  @IsString()
  status?: string;
}

// ── Variants (tipos de arte) ──────────────────────────────────
export class CreateVariantDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  probability?: number;
}

export class UpdateVariantDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  probability?: number;
}

// ── Misiones ───────────────────────────────────────────────────
export class CreateMissionDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  target?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  rewardPoints?: number;

  @IsOptional()
  @IsString()
  status?: string;
}

export class UpdateMissionDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  target?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  rewardPoints?: number;

  @IsOptional()
  @IsString()
  status?: string;
}

// ── Variantes de arte de una carta ────────────────────────────
export class UpsertCardVariantDto {
  @IsString()
  @IsNotEmpty()
  variantId: string;

  @IsOptional()
  @IsString()
  artUrl?: string;

  @IsOptional()
  @IsString()
  animation?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  probability?: number;
}
