import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { CosmeticType } from "@vyra/database";
import { EconomyService } from "../economy/economy.service";

const TYPE_TO_FIELD: Record<CosmeticType, string> = {
  AVATAR: "avatarCosmeticId",
  FRAME: "frameCosmeticId",
  BACKGROUND: "backgroundCosmeticId",
  ICON: "iconCosmeticId",
  BADGE: "badgeCosmeticId",
  TITLE: "titleCosmeticId",
};

@Injectable()
export class CosmeticsService {
  constructor(private readonly economy: EconomyService) {}

  async list(userId: string) {
    const [cosmetics, owned, equipment] = await Promise.all([
      prisma.cosmetic.findMany({ orderBy: [{ type: "asc" }, { pricePoints: "asc" }] }),
      prisma.userCosmetic.findMany({ where: { userId }, select: { cosmeticId: true } }),
      prisma.userEquipment.findUnique({ where: { userId } }),
    ]);

    const ownedSet = new Set(owned.map((o) => o.cosmeticId));
    const equippedSet = new Set(
      [
        equipment?.avatarCosmeticId,
        equipment?.frameCosmeticId,
        equipment?.backgroundCosmeticId,
        equipment?.iconCosmeticId,
        equipment?.badgeCosmeticId,
        equipment?.titleCosmeticId,
      ].filter((id): id is string => Boolean(id)),
    );

    return cosmetics.map((c) => ({
      id: c.id,
      code: c.code,
      name: c.name,
      type: c.type,
      imageUrl: c.imageUrl,
      animation: c.animation,
      pricePoints: c.pricePoints,
      available: c.available,
      owned: ownedSet.has(c.id),
      equipped: equippedSet.has(c.id),
    }));
  }

  async buy(userId: string, cosmeticId: string) {
    const cosmetic = await prisma.cosmetic.findUnique({ where: { id: cosmeticId } });
    if (!cosmetic || !cosmetic.available) {
      throw new NotFoundException("Cosmético no encontrado");
    }
    if (!cosmetic.pricePoints || cosmetic.pricePoints <= 0) {
      throw new BadRequestException("Este cosmético no está a la venta");
    }

    const owned = await prisma.userCosmetic.findUnique({
      where: { userId_cosmeticId: { userId, cosmeticId } },
    });
    if (owned) {
      throw new ConflictException("Ya tienes este cosmético");
    }

    return prisma.$transaction(async (tx) => {
      await this.economy.debit(
        userId,
        cosmetic.pricePoints!,
        "COSMETIC_PURCHASE",
        cosmeticId,
        tx,
      );
      await tx.userCosmetic.create({ data: { userId, cosmeticId } });
      return { ok: true };
    });
  }

  async equip(userId: string, cosmeticId: string) {
    const cosmetic = await prisma.cosmetic.findUnique({ where: { id: cosmeticId } });
    if (!cosmetic) {
      throw new NotFoundException("Cosmético no encontrado");
    }
    const owned = await prisma.userCosmetic.findUnique({
      where: { userId_cosmeticId: { userId, cosmeticId } },
    });
    if (!owned) {
      throw new BadRequestException("No tienes este cosmético");
    }

    const field = TYPE_TO_FIELD[cosmetic.type];
    const data: Record<string, string> = { [field]: cosmeticId };

    await prisma.userEquipment.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });

    return { ok: true };
  }
}
