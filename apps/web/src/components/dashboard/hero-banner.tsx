"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollectibleCard } from "@/components/card/collectible-card";
import { useI18n } from "@/i18n/context";
import type { FeaturedCard } from "./types";

export function HeroBanner({ cards }: { cards: FeaturedCard[] }): React.ReactElement {
  const { t } = useI18n();
  const showcase = cards.slice(0, 3);

  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0d9488] via-[#0f9b8f] to-[#14b8a6] text-white shadow-[0_20px_60px_rgba(13,148,136,0.35)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #ffffff 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-[#2dd4bf]/30 blur-3xl" />

      <div className="relative grid items-center gap-8 p-8 md:grid-cols-[1.1fr_1fr] md:p-12">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            {t.dashboard.heroBadge}
          </span>
          <h1 className="mt-5 font-display text-4xl font-black leading-[1.05] tracking-tight md:text-5xl">
            {t.dashboard.heroTitle1}
            <br />
            <span className="text-accent drop-shadow-[0_2px_12px_rgba(130,233,222,0.5)]">
              {t.dashboard.heroTitle2}
            </span>
          </h1>
          <p className="mt-4 max-w-md text-base text-white/85">
            {t.dashboard.heroDesc}
          </p>
          <Link href="/coleccion" className="mt-7 inline-block">
            <Button variant="mint" size="lg">
              {t.dashboard.heroCta}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="relative mx-auto h-80 w-full max-w-sm">
          {showcase.map((card, i) => (
            <div
              key={card.code}
              className="absolute w-40 md:w-44"
              style={{
                left: i === 0 ? "0%" : i === 1 ? "34%" : "64%",
                top: i === 1 ? "0%" : i === 2 ? "8%" : "10%",
                zIndex: i === 1 ? 20 : 10 - i,
                transform: `rotate(${i === 0 ? -10 : i === 1 ? 0 : 10}deg)`,
              }}
            >
              <div className="animate-float" style={{ animationDelay: `${i * 0.7}s` }}>
                <CollectibleCard
                  name={card.name}
                  code={card.code}
                  rarityCode={card.rarityCode}
                  color={card.rarityColor}
                  image={card.imageUrl}
                  reveal={false}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
