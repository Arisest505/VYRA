import { DropEngineService } from "./drop-engine.service";

jest.mock("@vyra/database", () => ({
  prisma: {
    pack: { findUnique: jest.fn() },
    rarity: { findMany: jest.fn() },
    card: { findMany: jest.fn() },
  },
}));

import { prisma } from "@vyra/database";

const rarities = [
  { id: "rC", code: "C", order: 1, probability: 60 },
  { id: "rPC", code: "PC", order: 2, probability: 25 },
  { id: "rR", code: "R", order: 3, probability: 10 },
  { id: "rMR", code: "MR", order: 4, probability: 3.5 },
  { id: "rER", code: "ER", order: 5, probability: 1.2 },
  { id: "rU", code: "U", order: 6, probability: 0.3 },
];

function card(id: string, code: string, rarityId: string, rarityCode: string) {
  return {
    id,
    code,
    rarityId,
    rarity: { code: rarityCode, name: rarityCode, color: null },
    creature: { name: `Creature ${code}` },
    variants: [
      {
        variantId: "vN",
        variant: { code: "NORMAL", name: "Normal", probability: 70 },
      },
    ],
  };
}

const cards = [
  card("c1", "CARD-C", "rC", "C"),
  card("c2", "CARD-PC", "rPC", "PC"),
  card("c3", "CARD-R", "rR", "R"),
  card("c4", "CARD-MR", "rMR", "MR"),
  card("c5", "CARD-ER", "rER", "ER"),
  card("c6", "CARD-U", "rU", "U"),
];

describe("DropEngineService", () => {
  let service: DropEngineService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new DropEngineService();
    (prisma.rarity.findMany as jest.Mock).mockResolvedValue(rarities);
    (prisma.card.findMany as jest.Mock).mockResolvedValue(cards);
  });

  it("genera un resultado por slot, cada uno dentro del rango de rareza", async () => {
    const pack = {
      id: "p1",
      collectionId: "c1",
      slots: [
        { index: 0, minRarityId: "rC", maxRarityId: "rPC", variantIds: ["NORMAL"] },
        { index: 1, minRarityId: "rC", maxRarityId: "rR", variantIds: ["NORMAL"] },
        { index: 2, minRarityId: "rR", maxRarityId: "rMR", variantIds: ["NORMAL"] },
        { index: 3, minRarityId: "rMR", maxRarityId: "rU", variantIds: ["NORMAL"] },
      ],
    };
    (prisma.pack.findUnique as jest.Mock).mockResolvedValue(pack);

    const { results } = await service.roll("p1");

    expect(results).toHaveLength(4);

    const orderByCode = new Map(rarities.map((r) => [r.code, r.order]));
    for (let i = 0; i < results.length; i += 1) {
      const slot = pack.slots[i]!;
      const result = results[i]!;
      const order = orderByCode.get(result.rarity.code)!;

      const minOrder = orderByCode.get(
        rarities.find((r) => r.id === slot.minRarityId)!.code,
      )!;
      const maxOrder = orderByCode.get(
        rarities.find((r) => r.id === slot.maxRarityId)!.code,
      )!;

      expect(order).toBeGreaterThanOrEqual(minOrder);
      expect(order).toBeLessThanOrEqual(maxOrder);
      expect(result.cardId).toBeTruthy();
      expect(result.variantId).toBeTruthy();
      expect(result.code).toBeTruthy();
      expect(result.name).toBeTruthy();
    }
  });

  it("lanza error si el sobre no tiene colección", async () => {
    (prisma.pack.findUnique as jest.Mock).mockResolvedValue({
      id: "p1",
      collectionId: null,
      slots: [],
    });

    await expect(service.roll("p1")).rejects.toThrow(
      "El sobre no tiene una colección asociada",
    );
  });
});
