"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollectibleCard } from "@/components/card/collectible-card";
import { useI18n } from "@/i18n/context";
import type { LandingCard } from "./types";

export function Hero({ cards }: { cards: LandingCard[] }): React.ReactElement {
  const { t } = useI18n();
  const showcase = cards.slice(0, 3);

  return (
    <section className="relative overflow-hidden pt-32 pb-10 md:pt-40 md:pb-16">
      <div
        className="pointer-events-none absolute inset-0 dark:opacity-100 opacity-60"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgba(139,92,246,0.18), transparent 60%), radial-gradient(40% 40% at 80% 20%, rgba(34,211,238,0.10), transparent 60%), radial-gradient(30% 30% at 10% 80%, rgba(16,185,129,0.08), transparent)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-[0.15]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.04) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(60% 60% at 50% 30%, black, transparent)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 hidden dark:block opacity-[0.15]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "60px 60px", maskImage: "radial-gradient(60% 60% at 50% 30%, black, transparent)" }} />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 md:grid-cols-2 md:gap-16">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold tracking-wide text-emerald-700 dark:text-emerald-200"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t.hero.badge}
            <span className="hidden rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-black text-white md:inline">REAL REWARDS</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-5xl font-black leading-[0.95] tracking-tight text-foreground dark:text-white md:text-7xl"
          >
            {t.hero.title1}
            <br />
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-600 dark:from-violet-300 dark:via-fuchsia-300 dark:to-cyan-300 bg-clip-text text-transparent">{t.hero.title2}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-lg text-lg leading-relaxed text-muted dark:text-white/70"
          >
            {t.hero.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <Link href="/register">
              <Button size="lg" className="shadow-[0_0_30px_rgba(139,92,246,0.25)] dark:shadow-[0_0_30px_rgba(139,92,246,0.4)]">
                {t.hero.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-border bg-surface text-foreground hover:bg-surface-2 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-black/[0.04] dark:bg-white/10">
                {t.hero.ctaSecondary}
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 flex flex-wrap items-center gap-3 text-xs text-muted dark:text-white/50"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 dark:border-white/10 dark:bg-white/5">
              <Zap className="h-3 w-3 text-amber-500 dark:text-amber-300" /> {t.hero.freePack}
            </span>
            <span className="hidden items-center gap-1.5 md:inline-flex">
              <ShieldCheck className="h-3 w-3" /> {t.social.guarantee}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-4 flex items-center gap-2 text-xs font-medium text-muted dark:text-white/40"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500 dark:bg-emerald-400" /> {t.hero.trusted}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-6 flex items-center gap-3 text-[11px] font-semibold tracking-wide text-muted dark:text-white/40"
          >
            <span className="rounded border border-border bg-surface px-2 py-1 dark:border-white/10 dark:bg-white/5">PayPal</span>
            <span className="rounded border border-border bg-surface px-2 py-1 dark:border-white/10 dark:bg-white/5">Stripe soon</span>
          </motion.div>
        </div>

        <div className="relative mx-auto hidden h-[480px] w-full max-w-md md:block">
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
                  image={card.imageUrl ?? null}
                  reveal={false}
                />
              </div>
            </motion.div>
          ))}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 backdrop-blur dark:border-emerald-500/20 dark:bg-emerald-500/10"
          >
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-200">Rewards inside</div>
            <div className="text-xs text-muted dark:text-white/60">$ • Gift Cards • Physical</div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
