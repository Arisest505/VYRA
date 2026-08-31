import { auth } from "@/auth";
import { apiGet } from "@/lib/api";
import type { CatalogCollection, CatalogRarity, CardsResponse } from "@/lib/catalog";
import type { LoreChapterSummary } from "@/lib/lore";
import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { RewardsBar } from "@/components/landing/rewards-bar";
import { GiftsShowcase } from "@/components/landing/gifts-showcase";
import { DreamVision } from "@/components/landing/dream-vision";
import { CardShowcase } from "@/components/landing/card-showcase";
import { Collections } from "@/components/landing/collections";
import { Rarities } from "@/components/landing/rarities";
import { PackPreview } from "@/components/landing/pack-preview";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Features } from "@/components/landing/features";
import { Lore } from "@/components/landing/lore";
import { Footer } from "@/components/landing/footer";
import type { LandingCard, LandingCollection, LandingLoreChapter, LandingRarity } from "@/components/landing/types";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const session = await auth();

  const [cardsRes, collectionsRes, raritiesRes, loreRes] = await Promise.all([
    apiGet<CardsResponse>("/catalog/cards?limit=12").catch(() => null),
    apiGet<CatalogCollection[]>("/catalog/collections").catch(() => []),
    apiGet<CatalogRarity[]>("/catalog/rarities").catch(() => []),
    apiGet<(LoreChapterSummary & { content: string })[]>("/lore").catch(() => []),
  ]);

  // Real cards — preserve imageUrl if exists (even if null, card component handles fallback orb)
  const realCards: LandingCard[] = (cardsRes?.cards ?? []).map((c) => ({
    name: c.creature.name,
    code: c.code,
    rarityCode: c.rarity.code,
    rarityColor: c.rarity.color,
    imageUrl: c.imageUrl,
  }));

  // Only fallback if API truly empty (no DB / no seed)
  const landingCards: LandingCard[] =
    realCards.length > 0
      ? realCards
      : [
          { name: "Nexa", code: "VYR-G01-001", rarityCode: "C", rarityColor: "#94a3b8", imageUrl: null },
          { name: "Aetherion", code: "VYR-G01-002", rarityCode: "C", rarityColor: "#94a3b8", imageUrl: null },
          { name: "Volthra", code: "VYR-G01-003", rarityCode: "C", rarityColor: "#94a3b8", imageUrl: null },
          { name: "Pyraxis", code: "VYR-G01-004", rarityCode: "C", rarityColor: "#94a3b8", imageUrl: null },
          { name: "Terrath", code: "VYR-G01-005", rarityCode: "PC", rarityColor: "#34d399", imageUrl: null },
          { name: "Golemnar", code: "VYR-G01-006", rarityCode: "PC", rarityColor: "#34d399", imageUrl: null },
        ];

  // Real collections from DB — uses actual name/description/count
  const realCollections: LandingCollection[] = (collectionsRes ?? []).map((col) => ({
    code: col.code,
    name: col.name,
    description: col.description,
    cardCount: col._count.cards,
  }));
  const landingCollections: LandingCollection[] = realCollections.length > 0 ? realCollections.slice(0, 4) : [];

  // Real rarities
  const realRarities: LandingRarity[] = (raritiesRes ?? []).map((r) => ({
    code: r.code,
    name: r.name,
    color: r.color,
  }));
  const landingRarities: LandingRarity[] = realRarities.length > 0 ? realRarities : [];

  // Real lore
  const loreChapters: LandingLoreChapter[] = (loreRes ?? []).map((ch) => ({
    id: ch.id,
    code: ch.code,
    title: ch.title,
    content: ch.content,
    coverUrl: ch.coverUrl,
    order: ch.order,
  }));

  const user = session?.user ? { username: session.user.username ?? session.user.name ?? null } : null;

  const hasRealCollections = landingCollections.length > 0;
  const hasRealRarities = landingRarities.length > 0;

  return (
    <div className="min-h-screen bg-background text-foreground dark:bg-[#08080f] dark:text-white">
      <div className="absolute inset-0 -z-10 bg-background dark:bg-[#08080f]" />
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-60 dark:opacity-100"
        style={{
          background:
            "radial-gradient(70% 50% at 50% 0%, rgba(139,92,246,0.14), transparent 60%), radial-gradient(40% 40% at 90% 10%, rgba(6,182,214,0.08), transparent), radial-gradient(30% 30% at 15% 90%, rgba(16,185,129,0.06), transparent)",
        }}
      />
      <div className="pointer-events-none fixed inset-0 -z-10 hidden dark:block" style={{ background: "radial-gradient(70% 50% at 50% 0%, rgba(139,92,246,0.18), transparent 60%), radial-gradient(40% 40% at 90% 10%, rgba(6,182,214,0.12), transparent), radial-gradient(30% 30% at 15% 90%, rgba(16,185,129,0.08), transparent)" }} />
      <Navbar user={user} />
      <main>
        <Hero cards={landingCards} />
        <RewardsBar />
        <GiftsShowcase />
        <DreamVision />
        <CardShowcase cards={landingCards.slice(0, 6)} />
        {hasRealCollections && <Collections collections={landingCollections} />}
        {hasRealRarities && <Rarities rarities={landingRarities} />}
        <PackPreview cards={landingCards} />
        <HowItWorks />
        <Features />
        <Lore chapters={loreChapters} />
      </main>
      <Footer />
    </div>
  );
}
