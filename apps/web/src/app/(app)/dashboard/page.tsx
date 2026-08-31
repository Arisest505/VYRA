import { auth } from "@/auth";
import { apiGet } from "@/lib/api";
import type { CardsResponse, CatalogCollection } from "@/lib/catalog";
import type { PackSummary } from "@/lib/packs";
import { HeroBanner } from "@/components/dashboard/hero-banner";
import { FeaturedCards } from "@/components/dashboard/featured-cards";
import { CollectionsWidget } from "@/components/dashboard/collections";
import { PacksWidget } from "@/components/dashboard/packs";
import { CollectionProgress } from "@/components/dashboard/collection-progress";
import { Notifications } from "@/components/dashboard/notifications";
import type { FeaturedCard } from "@/components/dashboard/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage(): Promise<React.ReactElement> {
  const session = await auth();
  const authed = Boolean(session?.user);

  const [cards, collections, packs] = await Promise.all([
    apiGet<CardsResponse>("/catalog/cards?limit=6").catch(() => null),
    apiGet<CatalogCollection[]>("/catalog/collections").catch(() => []),
    apiGet<PackSummary[]>("/packs").catch(() => []),
  ]);

  const featured: FeaturedCard[] = (cards?.cards ?? []).map((card) => ({
    code: card.code,
    name: card.creature.name,
    rarityCode: card.rarity.code,
    rarityColor: card.rarity.color,
    imageUrl: card.imageUrl,
  }));

  return (
    <div className="space-y-6 pt-2">
      <HeroBanner cards={featured} />

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 min-w-0 space-y-6 xl:col-span-8">
          <FeaturedCards cards={featured.slice(0, 3)} />
          <div className="grid gap-6 md:grid-cols-2">
            <CollectionsWidget collections={collections} />
            <PacksWidget packs={packs} />
          </div>
          <CollectionProgress authed={authed} />
        </div>

        <aside className="col-span-12 min-w-0 xl:col-span-4">
          <Notifications authed={authed} />
        </aside>
      </div>
    </div>
  );
}
