import { RewardService } from "./rewards.service";

jest.mock("@vyra/database", () => ({
  prisma: {
    inventoryItem: { findFirst: jest.fn(), update: jest.fn(), create: jest.fn() },
    userCosmetic: { upsert: jest.fn() },
  },
}));

import { prisma } from "@vyra/database";

describe("RewardService", () => {
  let economy: { credit: jest.Mock; debit: jest.Mock };
  let service: RewardService;

  beforeEach(() => {
    jest.clearAllMocks();
    economy = { credit: jest.fn(), debit: jest.fn() };
    service = new RewardService(economy as never);
  });

  it("POINTS acredita via EconomyService", async () => {
    economy.credit.mockResolvedValue(600);
    await service.grant("u1", {
      type: "POINTS",
      amount: 100,
      source: "MISSION",
      sourceRef: "m1",
    });
    expect(economy.credit).toHaveBeenCalledWith(
      "u1",
      100,
      "MISSION",
      "m1",
      undefined,
    );
  });

  it("PACK crea un ítem de inventario", async () => {
    (prisma.inventoryItem.findFirst as jest.Mock).mockResolvedValue(null);
    await service.grant("u1", {
      type: "PACK",
      refId: "pack1",
      amount: 2,
      source: "PURCHASE",
    });
    expect(prisma.inventoryItem.create).toHaveBeenCalledWith({
      data: {
        userId: "u1",
        type: "PACK",
        refId: "pack1",
        quantity: 2,
        source: "PURCHASE",
      },
    });
  });

  it("PACK incrementa cantidad si ya existe", async () => {
    (prisma.inventoryItem.findFirst as jest.Mock).mockResolvedValue({
      id: "item1",
    });
    await service.grant("u1", {
      type: "PACK",
      refId: "pack1",
      amount: 1,
      source: "SYSTEM",
    });
    expect(prisma.inventoryItem.update).toHaveBeenCalledWith({
      where: { id: "item1" },
      data: { quantity: { increment: 1 } },
    });
  });

  it("COSMETIC otorga via userCosmetic.upsert", async () => {
    await service.grant("u1", {
      type: "COSMETIC",
      refId: "cosm1",
      source: "EVENT",
    });
    expect(prisma.userCosmetic.upsert).toHaveBeenCalledWith({
      where: { userId_cosmeticId: { userId: "u1", cosmeticId: "cosm1" } },
      update: {},
      create: { userId: "u1", cosmeticId: "cosm1" },
    });
  });
});
