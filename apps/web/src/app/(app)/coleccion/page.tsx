import Link from "next/link";
import { Suspense } from "react";
import { apiGet } from "@/lib/api";
import type {
  CardsResponse,
  CatalogCollection,
  CatalogGeneration,
  CatalogRarity,
} from "@/lib/catalog";
import { CollectibleCard } from "@/components/card/collectible-card";
import { CatalogFilters } from "./filters";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function CollectionPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<React.ReactElement> {
  const sp = await searchParams;
  const get = (k: string): string => (typeof sp[k] === "string" ? sp[k] : "");

  const qs = new URLSearchParams();
  if (get("collection")) qs.set("collection", get("collection"));
  if (get("rarity")) qs.set("rarity", get("rarity"));
  if (get("generation")) qs.set("generation", get("generation"));
  if (get("search")) qs.set("search", get("search"));
  qs.set("page", get("page") || "1");
  qs.set("limit", "24");

  const [rarities, collections, generations, data] = await Promise.all([
    apiGet<CatalogRarity[]>("/catalog/rarities"),
    apiGet<CatalogCollection[]>("/catalog/collections"),
    apiGet<CatalogGeneration[]>("/catalog/generations"),
    apiGet<CardsResponse>(`/catalog/cards?${qs.toString()}`),
  ]);

  return (
    <main className="mx-auto max-w-7xl pt-6">
      <div className="mb-8">
        <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Catálogo
        </span>
        <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
          Colección
        </h1>
        <p className="mt-2 text-muted">
          {data.total} cartas disponibles en el universo VYRA.
        </p>
      </div>

      <div className="mb-10">
        <Suspense fallback={null}>
          <CatalogFilters
            rarities={rarities}
            collections={collections}
            generations={generations}
          />
        </Suspense>
      </div>

      {data.cards.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface p-10 text-center text-muted">
          No se encontraron cartas con esos filtros.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {data.cards.map((card) => (
              <div key={card.code} className="relative">
                <Link href={`/cards/${card.cardCode}?variant=${card.variant.code}`}>
                  <CollectibleCard
                    name={card.creature.name}
                    code={card.code}
                    rarityCode={card.rarity.code}
                    color={card.rarity.color}
                    image={card.imageUrl}
                  />
                </Link>
                {card.variant.code !== "NORMAL" && (
                  <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {card.variant.name}
                  </span>
                )}
              </div>
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(
                (p) => {
                  const url = new URLSearchParams(sp as Record<string, string>);
                  url.set("page", String(p));
                  return (
                    <Link
                      key={p}
                      href={`/coleccion?${url.toString()}`}
                      className={`h-10 w-10 rounded-lg text-sm font-medium transition ${
                        p === data.page
                          ? "bg-primary text-white"
                          : "border border-border bg-surface text-muted hover:text-foreground"
                      }`}
                    >
                      {p}
                    </Link>
                  );
                },
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
