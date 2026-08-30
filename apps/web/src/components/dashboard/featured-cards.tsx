import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CollectibleCard } from "@/components/card/collectible-card";
import type { FeaturedCard } from "./types";

export function FeaturedCards({
  cards,
}: {
  cards: FeaturedCard[];
}): React.ReactElement {
  return (
    <section className="glass-card rounded-[2rem] p-6 md:p-8">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.25em] text-foreground">
          Cartas destacadas
        </h2>
        <Link
          href="/coleccion"
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition hover:text-primary/80"
        >
          Ver más
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {cards.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white/60 p-8 text-center text-sm text-muted">
          Aún no hay cartas publicadas.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3">
          {cards.map((card) => (
            <Link key={card.code} href={`/cards/${card.code}`}>
              <CollectibleCard
                name={card.name}
                code={card.code}
                rarityCode={card.rarityCode}
                color={card.rarityColor}
                image={card.imageUrl}
              />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
