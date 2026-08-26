"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollectibleCard } from "@/components/card/collectible-card";
import type { LandingCard } from "./types";

export function Hero({ cards }: { cards: LandingCard[] }): React.ReactElement {
  const showcase = cards.slice(0, 3);

  return (
    <section className="relative overflow-hidden pt-32 pb-24 md:pt-40 md:pb-32">
      {/* Background glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgba(139,92,246,0.22), transparent 60%), radial-gradient(40% 40% at 80% 20%, rgba(34,211,238,0.12), transparent 60%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(60% 60% at 50% 30%, black, transparent)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 md:grid-cols-2">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-muted"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Coleccionismo digital de un universo original
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-5xl font-black leading-[1.02] tracking-tight text-white md:text-7xl"
          >
            Colecciona
            <br />
            <span className="text-gradient">el universo.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-lg text-lg text-muted"
          >
            Abre sobres, descubre criaturas legendarias, completa colecciones,
            gana puntos y escribe tu historia en el lore de VYRA.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link href="/register">
              <Button size="lg">
                Empieza a coleccionar
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">
                Ya tengo cuenta
              </Button>
            </Link>
          </motion.div>
        </div>

        <div className="relative mx-auto hidden h-[440px] w-full max-w-md md:block">
          {showcase.map((card, i) => (
            <motion.div
              key={card.code}
              initial={{ opacity: 0, y: 60, rotate: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.3 + i * 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-52"
              style={{
                left: i === 0 ? "0%" : i === 1 ? "30%" : "60%",
                top: i === 1 ? "4%" : i === 2 ? "12%" : "16%",
                zIndex: i === 1 ? 20 : 10 - i,
              }}
            >
              <div className="animate-float" style={{ animationDelay: `${i * 0.7}s` }}>
                <CollectibleCard
                  name={card.name}
                  code={card.code}
                  rarityCode={card.rarityCode}
                  color={card.rarityColor}
                  reveal={false}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
