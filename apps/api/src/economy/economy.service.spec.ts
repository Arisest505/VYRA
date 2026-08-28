import { BadRequestException } from "@nestjs/common";
import { EconomyService } from "./economy.service";

jest.mock("@vyra/database", () => ({
  prisma: {
    profile: { upsert: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    pointsLedger: { create: jest.fn(), count: jest.fn(), findMany: jest.fn() },
  },
}));

import { prisma } from "@vyra/database";

describe("EconomyService", () => {
  let service: EconomyService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new EconomyService();
  });

  it("credit incrementa el saldo y registra el ledger", async () => {
    (prisma.profile.upsert as jest.Mock).mockResolvedValue({
      userId: "u1",
      points: 600,
    });
    (prisma.pointsLedger.create as jest.Mock).mockResolvedValue({});

    const balance = await service.credit("u1", 100, "MISSION", "m1");

    expect(balance).toBe(600);
    expect(prisma.profile.upsert).toHaveBeenCalledWith({
      where: { userId: "u1" },
      update: { points: { increment: 100 } },
      create: { userId: "u1", points: 100 },
    });
    expect(prisma.pointsLedger.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: "u1",
        amount: 100,
        type: "CREDIT",
        source: "MISSION",
        sourceRef: "m1",
        balanceAfter: 600,
      }),
    });
  });

  it("debit descuenta el saldo y registra un monto negativo", async () => {
    (prisma.profile.findUnique as jest.Mock).mockResolvedValue({
      userId: "u1",
      points: 500,
    });
    (prisma.profile.update as jest.Mock).mockResolvedValue({
      userId: "u1",
      points: 300,
    });
    (prisma.pointsLedger.create as jest.Mock).mockResolvedValue({});

    const balance = await service.debit("u1", 200, "COSMETIC_PURCHASE", "c1");

    expect(balance).toBe(300);
    expect(prisma.pointsLedger.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        amount: -200,
        type: "DEBIT",
        source: "COSMETIC_PURCHASE",
        balanceAfter: 300,
      }),
    });
  });

  it("debit lanza error si no hay puntos suficientes", async () => {
    (prisma.profile.findUnique as jest.Mock).mockResolvedValue({
      userId: "u1",
      points: 50,
    });

    await expect(
      service.debit("u1", 100, "COSMETIC_PURCHASE"),
    ).rejects.toThrow(BadRequestException);
  });
});
