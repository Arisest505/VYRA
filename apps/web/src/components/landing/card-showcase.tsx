"use client";

import { CollectibleCard } from "@/components/card/collectible-card";
import { Section } from "./section";
import type { LandingCard } from "./types";

export function CardShowcase({
  cards,
}: {
  cards: LandingCard[];
}): React.ReactElement {
  return (
    <Section
      eyebrow="Cartas"
      title="Criaturas legendarias te esperan."
      description="Criaturas y cartas son entidades distintas. Cada carta tiene código, rareza, variante y arte únicos."
    >
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {cards.map((card) => (
          <CollectibleCard
            key={card.code}
            name={card.name}
            code={card.code}
            rarityCode={card.rarityCode}
            color={card.rarityColor}
          />
        ))}
      </div>
    </Section>
  );
}
