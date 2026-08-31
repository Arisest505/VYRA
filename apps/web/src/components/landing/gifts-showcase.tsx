"use client";

import { motion } from "framer-motion";
import { Banknote, Gift, Mail, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/context";
import { Section } from "./section";

const iconMap = {
  money: Banknote,
  gift: Gift,
  physical: Mail,
  letter: Sparkles,
};

export function GiftsShowcase() {
  const { t } = useI18n();
  const items = t.gifts.items;

  return (
    <Section
      id="rewards"
      eyebrow={t.gifts.eyebrow}
      title={t.gifts.title}
      description={t.gifts.desc}
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap] ?? Gift;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="group relative overflow-hidden rounded-[1.5rem] border border-border dark:border-white/10 bg-surface dark:bg-white/[0.04] backdrop-blur p-6 transition hover:border-primary/40 hover:bg-white/[0.07]"
            >
              {/* glow */}
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/15 blur-2xl opacity-0 transition group-hover:opacity-100" />
              <div className="relative mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 text-primary ring-1 ring-white/10">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground dark:text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">{item.desc}</p>
              <div className="mt-4 inline-flex rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-300">
                {item.highlight}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* how to earn */}
      <div className="mt-10 flex flex-col items-center justify-between gap-6 rounded-2xl border border-border dark:border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-6 backdrop-blur md:flex-row md:p-8">
        <div>
          <div className="text-sm font-bold uppercase tracking-[0.2em] text-primary">{t.gifts.howEarn}</div>
          <div className="mt-2 text-sm text-muted dark:text-white/70 md:text-base">{t.gifts.howEarnDesc}</div>
        </div>
        <Link href="/register">
          <Button size="lg" className="shrink-0">
            {t.gifts.cta} <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </Section>
  );
}
