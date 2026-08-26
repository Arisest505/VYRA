"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollectibleCard } from "@/components/card/collectible-card";
import { Section } from "./section";
import type { LandingCard } from "./types";

export function PackPreview({
  cards,
}: {
  cards: LandingCard[];
}): React.ReactElement {
  const [opened, setOpened] = useState(false);
  const reveal = cards.slice(0, 5);

  return (
    <Section
      eyebrow="Apertura de sobres"
      title="La emoción de abrir un sobre."
      description="Desliza, corta y revela cada carta una a una. Una experiencia física, digital."
    >
      <div className="flex flex-col items-center">
        <div className="relative flex min-h-[340px] w-full items-center justify-center">
          <AnimatePresence mode="wait">
            {!opened ? (
              <motion.button
                key="pack"
                exit={{ scale: 0.8, opacity: 0, rotate: -6 }}
                transition={{ duration: 0.4 }}
                onClick={() => setOpened(true)}
                className="group relative flex h-56 w-40 flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-gradient-to-br from-violet-600/30 to-cyan-500/20 p-6 shadow-[0_0_60px_rgba(139,92,246,0.35)] transition hover:scale-105"
              >
                <Package className="h-12 w-12 text-violet-300 transition group-hover:rotate-12" />
                <span className="text-sm font-semibold text-white">
                  Sobre de muestra
                </span>
                <span className="text-xs text-muted">Toca para abrir</span>
              </motion.button>
            ) : (
              <motion.div
                key="cards"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative flex h-[340px] w-full items-center justify-center"
              >
                {reveal.map((card, i) => (
                  <motion.div
                    key={card.code}
                    initial={{ opacity: 0, x: -120, y: 20, rotateY: 180, scale: 0.8 }}
                    animate={{ opacity: 1, x: 0, y: 0, rotateY: 0, scale: 1 }}
                    transition={{ delay: i * 0.12, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute w-40 sm:w-48"
                    style={{
                      left: `${50 + (i - 2) * 16}%`,
                      top: `${(i % 2) * 10}%`,
                      zIndex: i,
                      transform: `translateX(-50%) rotate(${(i - 2) * 6}deg)`,
                    }}
                  >
                    <CollectibleCard
                      name={card.name}
                      code={card.code}
                      rarityCode={card.rarityCode}
                      color={card.rarityColor}
                      reveal={false}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {opened && (
          <Button variant="outline" className="mt-8" onClick={() => setOpened(false)}>
            Abrir otro sobre
          </Button>
        )}
      </div>
    </Section>
  );
}
