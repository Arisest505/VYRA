"use client";

import { CollectibleCard } from "@/components/card/collectible-card";
import { Section } from "./section";
import { useI18n } from "@/i18n/context";
import type { LandingCard } from "./types";

export function CardShowcase({
  cards,
}: {
  cards: LandingCard[];
}): React.ReactElement {
  const { t } = useI18n();
  return (
    <Section
      eyebrow={t.showcase.eyebrow}
      title={t.showcase.title}
      description={t.showcase.desc}
    >
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {cards.map((card) => (
          <CollectibleCard
            key={card.code}
            name={card.name}
            code={card.code}
            rarityCode={card.rarityCode}
            color={card.rarityColor}
            image={card.imageUrl ?? null}
          />
        ))}
      </div>
    </Section>
  );
}
