import { PrismaClient, type Role } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  // ── Rarities ──────────────────────────────────────────────
  const rarities = [
    { code: "C", name: "Common", order: 1, probability: 60, color: "#94a3b8", animation: "none" },
    { code: "PC", name: "Premium Common", order: 2, probability: 25, color: "#34d399", animation: "shimmer" },
    { code: "R", name: "Rare", order: 3, probability: 10, color: "#3b82f6", animation: "shimmer" },
    { code: "MR", name: "Mythic Rare", order: 4, probability: 3.5, color: "#a855f7", animation: "glow" },
    { code: "ER", name: "Epic Rare", order: 5, probability: 1.2, color: "#f97316", animation: "glow" },
    { code: "U", name: "Ultra", order: 6, probability: 0.3, color: "#fbbf24", animation: "prismatic" },
  ];
  for (const r of rarities) {
    await prisma.rarity.upsert({ where: { code: r.code }, update: r, create: r });
  }

  // ── Variants ─────────────────────────────────────────────
  const variants = [
    { code: "NORMAL", name: "Normal", order: 1, probability: 70 },
    { code: "HOLO", name: "Holo", order: 2, probability: 20 },
    { code: "FULL_ART", name: "Full Art", order: 3, probability: 7 },
    { code: "SPECIAL_ART", name: "Special Art", order: 4, probability: 2.5 },
    { code: "ANIMATED", name: "Animated", order: 5, probability: 0.5 },
  ];
  for (const v of variants) {
    await prisma.variant.upsert({ where: { code: v.code }, update: v, create: v });
  }

  // ── Cores ────────────────────────────────────────────────
  const cores = [
    { code: "AETHER", name: "Aether" },
    { code: "PYROS", name: "Pyros" },
    { code: "TERRA", name: "Terra" },
    { code: "AQUA", name: "Aqua" },
    { code: "UMBRA", name: "Umbra" },
    { code: "LUMEN", name: "Lumen" },
  ];
  for (const c of cores) {
    await prisma.core.upsert({ where: { code: c.code }, update: c, create: c });
  }

  // ── Generation ───────────────────────────────────────────
  const generation = await prisma.generation.upsert({
    where: { code: "G01" },
    update: { name: "Generación 01" },
    create: {
      code: "G01",
      name: "Generación 01",
      description: "La primera generación del universo VYRA.",
      order: 1,
    },
  });

  // ── Collection ───────────────────────────────────────────
  const collection = await prisma.collection.upsert({
    where: { code: "NEXA" },
    update: { status: "ACTIVE" },
    create: {
      code: "NEXA",
      name: "El Despertar de Nexa",
      type: "STANDARD",
      description: "Colección inaugural del universo VYRA.",
      generationId: generation.id,
      status: "ACTIVE",
    },
  });

  // ── Creatures ────────────────────────────────────────────
  const creatureDefs = [
    { name: "Nexa", core: "AETHER", species: "Wisp", biome: "Bosque Etéreo" },
    { name: "Aetherion", core: "AETHER", species: "Guardian", biome: "Llanura Celeste" },
    { name: "Volthra", core: "PYROS", species: "Ember", biome: "Cráter Ígneo" },
    { name: "Pyraxis", core: "PYROS", species: "Colossus", biome: "Cráter Ígneo" },
    { name: "Terrath", core: "TERRA", species: "Titan", biome: "Yermo Rocoso" },
    { name: "Golemnar", core: "TERRA", species: "Sentinel", biome: "Caverna Profunda" },
    { name: "Aquaril", core: "AQUA", species: "Tide", biome: "Abismo Marino" },
    { name: "Marithal", core: "AQUA", species: "Leviathan", biome: "Abismo Marino" },
    { name: "Umbris", core: "UMBRA", species: "Shade", biome: "Dominio Umbrío" },
    { name: "Nocthrys", core: "UMBRA", species: "Wraith", biome: "Dominio Umbrío" },
    { name: "Lumiel", core: "LUMEN", species: "Seraph", biome: "Cenit Radiante" },
    { name: "Solvethra", core: "LUMEN", species: "Avatar", biome: "Cenit Radiante" },
  ];

  const coreByCode = new Map<string, string>();
  for (const c of cores) {
    const row = await prisma.core.findUniqueOrThrow({ where: { code: c.code } });
    coreByCode.set(c.code, row.id);
  }

  const creatureIds: string[] = [];
  for (const def of creatureDefs) {
    const creature = await prisma.creature.upsert({
      where: { name: def.name },
      update: { coreId: coreByCode.get(def.core) },
      create: {
        name: def.name,
        species: def.species,
        coreId: coreByCode.get(def.core),
        biome: def.biome,
        description: `${def.name}, una criatura de núcleo ${def.core} que habita en ${def.biome}.`,
      },
    });
    creatureIds.push(creature.id);
  }

  // ── Cards ────────────────────────────────────────────────
  const rarityByCode = new Map<string, string>();
  for (const r of rarities) {
    const row = await prisma.rarity.findUniqueOrThrow({ where: { code: r.code } });
    rarityByCode.set(r.code, row.id);
  }
  const variantByCode = new Map<string, string>();
  for (const v of variants) {
    const row = await prisma.variant.findUniqueOrThrow({ where: { code: v.code } });
    variantByCode.set(v.code, row.id);
  }

  const cardRarities = [
    "C", "C", "C", "C",
    "PC", "PC",
    "R", "R",
    "MR", "MR",
    "ER",
    "U",
  ];

  const cardIds: string[] = [];
  for (let i = 0; i < creatureIds.length; i += 1) {
    const number = i + 1;
    const rarityCode = cardRarities[i] ?? "C";
    const isSecret = rarityCode === "U";
    const code = `VYR-G01-${String(number).padStart(3, "0")}`;
    const card = await prisma.card.upsert({
      where: { code },
      update: { status: "ACTIVE" },
      create: {
        code,
        creatureId: creatureIds[i] as string,
        generationId: generation.id,
        collectionId: collection.id,
        number,
        rarityId: rarityByCode.get(rarityCode) as string,
        isSecret,
        priceAmount: 1.5,
        status: "ACTIVE",
      },
    });
    cardIds.push(card.id);

    // Base variant (NORMAL) for every card
    await prisma.cardVariant.upsert({
      where: {
        cardId_variantId: {
          cardId: card.id,
          variantId: variantByCode.get("NORMAL") as string,
        },
      },
      update: {},
      create: {
        cardId: card.id,
        variantId: variantByCode.get("NORMAL") as string,
        available: true,
      },
    });

    // Holo variant for Rare and above
    if (["R", "MR", "ER", "U"].includes(rarityCode)) {
      await prisma.cardVariant.upsert({
        where: {
          cardId_variantId: {
            cardId: card.id,
            variantId: variantByCode.get("HOLO") as string,
          },
        },
        update: {},
        create: {
          cardId: card.id,
          variantId: variantByCode.get("HOLO") as string,
          available: true,
        },
      });
    }

    // Full Art variant for Epic/Ultra
    if (["ER", "U"].includes(rarityCode)) {
      await prisma.cardVariant.upsert({
        where: {
          cardId_variantId: {
            cardId: card.id,
            variantId: variantByCode.get("FULL_ART") as string,
          },
        },
        update: {},
        create: {
          cardId: card.id,
          variantId: variantByCode.get("FULL_ART") as string,
          available: true,
        },
      });
    }
  }

  // ── Pack ─────────────────────────────────────────────────
  const pack = await prisma.pack.upsert({
    where: { code: "PACK-NEXA" },
    update: { status: "ACTIVE" },
    create: {
      code: "PACK-NEXA",
      name: "Sobre Nexa",
      description: "Un sobre de la colección El Despertar de Nexa.",
      priceAmount: 5.0,
      priceCurrency: "USD",
      cardCount: 5,
      quantity: 1,
      collectionId: collection.id,
      generationId: generation.id,
      status: "ACTIVE",
    },
  });

  const slotDefs = [
    { index: 0, min: "C", max: "PC" },
    { index: 1, min: "C", max: "R" },
    { index: 2, min: "R", max: "MR" },
    { index: 3, min: "R", max: "ER" },
    { index: 4, min: "MR", max: "U" },
  ];
  for (const s of slotDefs) {
    await prisma.packSlot.upsert({
      where: { packId_index: { packId: pack.id, index: s.index } },
      update: {},
      create: {
        packId: pack.id,
        index: s.index,
        minRarityId: rarityByCode.get(s.min),
        maxRarityId: rarityByCode.get(s.max),
        variantIds: ["NORMAL", "HOLO", "FULL_ART"],
      },
    });
  }

  // ── Missions ─────────────────────────────────────────────
  const missions = [
    {
      code: "MISSION_OPEN_1",
      name: "Abre tu primer sobre",
      description: "Abre 1 sobre para completar la misión.",
      type: "OPEN_PACKS",
      objective: { target: 1 },
      rewardPoints: 100,
    },
    {
      code: "MISSION_OPEN_5",
      name: "Coleccionista de sobres",
      description: "Abre 5 sobres en total.",
      type: "OPEN_PACKS",
      objective: { target: 5 },
      rewardPoints: 300,
    },
    {
      code: "MISSION_DISCOVER_3",
      name: "Descubre 3 criaturas",
      description: "Descubre 3 criaturas nuevas.",
      type: "DISCOVER_CARDS",
      objective: { target: 3 },
      rewardPoints: 150,
    },
  ];
  for (const m of missions) {
    await prisma.mission.upsert({
      where: { code: m.code },
      update: { status: "ACTIVE" },
      create: { ...m, status: "ACTIVE" },
    });
  }

  // ── Event (Lore quiz) ────────────────────────────────────
  const event = await prisma.event.upsert({
    where: { code: "EVENT_NEXA" },
    update: { status: "ACTIVE" },
    create: {
      code: "EVENT_NEXA",
      name: "El Despertar de Nexa",
      description: "Responde preguntas sobre el lore de Nexa.",
      type: "LORE_QUIZ",
      status: "ACTIVE",
    },
  });

  const question = await prisma.question.upsert({
    where: { code: "Q_NEXA_1" },
    update: {},
    create: {
      code: "Q_NEXA_1",
      eventId: event.id,
      prompt: "¿Qué ocurrió durante el incidente Nexa?",
      difficulty: "MEDIUM",
      rewardPoints: 50,
    },
  });

  const answers = [
    { text: "El núcleo Aether se fragmentó", correct: true, order: 0 },
    { text: "Nexa desapareció sin dejar rastro", correct: false, order: 1 },
    { text: "Los biomas se fusionaron", correct: false, order: 2 },
    { text: "Nada ocurrió", correct: false, order: 3 },
  ];
  for (const a of answers) {
    await prisma.answer.upsert({
      where: { id: `${question.id}-${a.order}` },
      update: { text: a.text, isCorrect: a.correct },
      create: {
        id: `${question.id}-${a.order}`,
        questionId: question.id,
        text: a.text,
        isCorrect: a.correct,
        order: a.order,
      },
    });
  }

  // Preguntas adicionales del evento
  const extraQuestions = [
    {
      code: "Q_NEXA_2",
      prompt: "¿Cuál es el núcleo de la criatura Nexa?",
      difficulty: "EASY",
      rewardPoints: 30,
      answers: [
        { text: "Aether", correct: true },
        { text: "Pyros", correct: false },
        { text: "Umbra", correct: false },
        { text: "Aqua", correct: false },
      ],
    },
    {
      code: "Q_NEXA_3",
      prompt: "¿Qué bioma habita la criatura Volthra?",
      difficulty: "MEDIUM",
      rewardPoints: 40,
      answers: [
        { text: "Bosque Etéreo", correct: false },
        { text: "Cráter Ígneo", correct: true },
        { text: "Abismo Marino", correct: false },
        { text: "Dominio Umbrío", correct: false },
      ],
    },
  ];
  for (const eq of extraQuestions) {
    const q = await prisma.question.upsert({
      where: { code: eq.code },
      update: {},
      create: {
        code: eq.code,
        eventId: event.id,
        prompt: eq.prompt,
        difficulty: eq.difficulty as "EASY" | "MEDIUM" | "HARD",
        rewardPoints: eq.rewardPoints,
      },
    });
    for (let i = 0; i < eq.answers.length; i += 1) {
      const a = eq.answers[i]!;
      await prisma.answer.upsert({
        where: { id: `${q.id}-${i}` },
        update: { text: a.text, isCorrect: a.correct },
        create: {
          id: `${q.id}-${i}`,
          questionId: q.id,
          text: a.text,
          isCorrect: a.correct,
          order: i,
        },
      });
    }
  }

  // ── Lore ─────────────────────────────────────────────────
  const loreChapters = [
    {
      code: "LORE_CH1",
      title: "Capítulo I — El Despertar de Nexa",
      content:
        "Cuando el núcleo Aether se fragmentó, el eco de Nexa despertó a las criaturas que dormían entre los biomas. El Bosque Etéreo fue el primero en responder, y de su luz nació Nexa, la primera de los Wisp.",
      order: 1,
    },
    {
      code: "LORE_CH2",
      title: "Capítulo II — La Fragmentación",
      content:
        "La fragmentación dividió el mundo en seis biomas: el Bosque Etéreo, el Cráter Ígneo, el Yermo Rocoso, el Abismo Marino, el Dominio Umbrío y el Cenit Radiante. Cada uno alberga un núcleo distinto.",
      order: 2,
    },
    {
      code: "LORE_CH3",
      title: "Capítulo III — Los Núcleos",
      content:
        "Aether, Pyros, Terra, Aqua, Umbra y Lumen son los seis núcleos primigenios. Cada criatura de VYRA está ligada a uno de ellos, y su poder define su esencia.",
      order: 3,
    },
  ];
  for (const lc of loreChapters) {
    await prisma.loreChapter.upsert({
      where: { code: lc.code },
      update: { status: "PUBLISHED" },
      create: {
        code: lc.code,
        title: lc.title,
        content: lc.content,
        order: lc.order,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });
  }

  // ── Cosmetics ────────────────────────────────────────────
  const cosmetics = [
    { code: "AVATAR_NEXA", name: "Avatar de Nexa", type: "AVATAR", pricePoints: 200 },
    { code: "FRAME_GOLD", name: "Marco Dorado", type: "FRAME", pricePoints: 500 },
    { code: "BG_ETHEREAL", name: "Fondo Etéreo", type: "BACKGROUND", pricePoints: 350 },
    { code: "TITLE_PIONEER", name: "Título: Pionero", type: "TITLE", pricePoints: 150 },
  ] as const;
  for (const c of cosmetics) {
    await prisma.cosmetic.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
  }

  // ── Achievements ─────────────────────────────────────────
  const achievements = [
    {
      code: "ACH_FIRST_CARD",
      name: "Primera carta",
      description: "Descubre tu primera carta.",
      condition: { metric: "TOTAL_CARDS", target: 1 },
      rewardPoints: 25,
    },
    {
      code: "ACH_FIRST_PACK",
      name: "Primer sobre",
      description: "Abre tu primer sobre.",
      condition: { metric: "PACKS_OPENED", target: 1 },
      rewardPoints: 50,
    },
    {
      code: "ACH_FIRST_ULTRA",
      name: "Primera Ultra",
      description: "Consigue tu primera carta Ultra.",
      condition: { metric: "OWN_ULTRA", target: 1 },
      rewardPoints: 500,
    },
    {
      code: "ACH_100_CARDS",
      name: "Centenario",
      description: "Acumula 100 cartas en total.",
      condition: { metric: "TOTAL_CARDS", target: 100 },
      rewardPoints: 1000,
    },
  ];
  for (const a of achievements) {
    await prisma.achievement.upsert({
      where: { code: a.code },
      update: { condition: a.condition },
      create: a,
    });
  }

  // ── Demo users (solo desarrollo) ────────────────────────
  const demoUsers: { email: string; username: string; password: string; role: Role; name: string }[] = [
    { email: "admin@vyra.app", username: "admin", password: "Admin123!", role: "ADMIN", name: "Admin VYRA" },
    { email: "demo@vyra.app", username: "demo", password: "Demo123!", role: "USER", name: "Demo Collector" },
  ];
  for (const u of demoUsers) {
    const passwordHash = await hash(u.password, 12);
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) {
      await prisma.user.update({
        where: { email: u.email },
        data: { passwordHash, role: u.role, status: "ACTIVE" },
      });
    } else {
      await prisma.user.create({
        data: {
          email: u.email,
          username: u.username,
          passwordHash,
          name: u.name,
          role: u.role,
          emailVerified: new Date(),
          profile: { create: {} },
        },
      });
    }
  }

  // ── Demo user collection (solo desarrollo) ─────────────
  const demoUser = await prisma.user.findUnique({ where: { email: "demo@vyra.app" } });
  const normalVariant = await prisma.variant.findUnique({ where: { code: "NORMAL" } });
  const holoVariant = await prisma.variant.findUnique({ where: { code: "HOLO" } });

  if (demoUser && normalVariant) {
    const firstCards = await prisma.card.findMany({
      orderBy: { number: "asc" },
      take: 8,
    });
    for (let i = 0; i < firstCards.length; i += 1) {
      const card = firstCards[i];
      if (!card) continue;
      const quantity = i === 0 ? 2 : 1;
      await prisma.cardOwnership.upsert({
        where: {
          userId_cardId_variantId: {
            userId: demoUser.id,
            cardId: card.id,
            variantId: normalVariant.id,
          },
        },
        update: { quantity },
        create: {
          userId: demoUser.id,
          cardId: card.id,
          variantId: normalVariant.id,
          quantity,
        },
      });
    }

    if (holoVariant) {
      const rareCard = await prisma.card.findUnique({ where: { code: "VYR-G01-007" } });
      if (rareCard) {
        await prisma.cardOwnership.upsert({
          where: {
            userId_cardId_variantId: {
              userId: demoUser.id,
              cardId: rareCard.id,
              variantId: holoVariant.id,
            },
          },
          update: {},
          create: {
            userId: demoUser.id,
            cardId: rareCard.id,
            variantId: holoVariant.id,
            quantity: 1,
          },
        });
      }
    }
  }

  // ── Demo user inventory (sobres + cosméticos) ──────────
  if (demoUser) {
    const pack = await prisma.pack.findUnique({ where: { code: "PACK-NEXA" } });
    if (pack) {
      const existingPack = await prisma.inventoryItem.findFirst({
        where: { userId: demoUser.id, type: "PACK", refId: pack.id },
      });
      if (!existingPack) {
        await prisma.inventoryItem.create({
          data: {
            userId: demoUser.id,
            type: "PACK",
            refId: pack.id,
            quantity: 3,
            source: "PROMOTION",
          },
        });
      }
    }

    const avatar = await prisma.cosmetic.findUnique({
      where: { code: "AVATAR_NEXA" },
    });
    if (avatar) {
      await prisma.userCosmetic.upsert({
        where: {
          userId_cosmeticId: { userId: demoUser.id, cosmeticId: avatar.id },
        },
        update: {},
        create: { userId: demoUser.id, cosmeticId: avatar.id },
      });
    }

    // Puntos iniciales del usuario demo (via ledger)
    const existingLedger = await prisma.pointsLedger.findFirst({
      where: { userId: demoUser.id, source: "PROMOTION" },
    });
    if (!existingLedger) {
      await prisma.$transaction(async (tx) => {
        const profile = await tx.profile.upsert({
          where: { userId: demoUser.id },
          update: { points: { increment: 500 } },
          create: { userId: demoUser.id, points: 500 },
        });
        await tx.pointsLedger.create({
          data: {
            userId: demoUser.id,
            amount: 500,
            type: "CREDIT",
            source: "PROMOTION",
            balanceAfter: profile.points,
          },
        });
      });
    }
  }

  // eslint-disable-next-line no-console
  console.log("Seed completado.");
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
