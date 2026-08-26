import { auth } from "@/auth";
import { prisma } from "@vyra/database";
import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { Rarities } from "@/components/landing/rarities";
import { CardShowcase } from "@/components/landing/card-showcase";
import { PackPreview } from "@/components/landing/pack-preview";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Collections } from "@/components/landing/collections";
import { Lore } from "@/components/landing/lore";
import { Features } from "@/components/landing/features";
import { Footer } from "@/components/landing/footer";
import type { LandingCard, LandingRarity, LandingCollection } from "@/components/landing/types";

export default async function Home(): Promise<React.ReactElement> {
  const [session, rarities, cardRows, collectionRows] = await Promise.all([
    auth(),
    prisma.rarity.findMany({ orderBy: { order: "asc" } }),
    prisma.card.findMany({
      where: { status: "ACTIVE" },
      orderBy: { number: "asc" },
      take: 12,
      include: { creature: true, rarity: true },
    }),
    prisma.collection.findMany({
      where: { status: "ACTIVE" },
      include: { _count: { select: { cards: true } } },
    }),
  ]);

  const cards: LandingCard[] = cardRows.map((c) => ({
    name: c.creature.name,
    code: c.code,
    rarityCode: c.rarity.code,
    rarityColor: c.rarity.color,
  }));

  const rarityList: LandingRarity[] = rarities.map((r) => ({
    code: r.code,
    name: r.name,
    color: r.color,
  }));

  const collections: LandingCollection[] = collectionRows.map((c) => ({
    code: c.code,
    name: c.name,
    description: c.description,
    cardCount: c._count.cards,
  }));

  return (
    <>
      <Navbar user={session?.user ? { username: session.user.username } : null} />
      <main>
        <Hero cards={cards} />
        <Rarities rarities={rarityList} />
        <CardShowcase cards={cards} />
        <PackPreview cards={cards} />
        <HowItWorks />
        <Collections collections={collections} />
        <Lore />
        <Features />
      </main>
      <Footer />
    </>
  );
}
