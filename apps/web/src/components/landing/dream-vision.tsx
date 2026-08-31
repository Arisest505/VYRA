"use client";

import { motion } from "framer-motion";
import { Gamepad2, Rocket, Users, Star, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/context";

export function DreamVision() {
  const { t } = useI18n();
  return (
    <section id="vision" className="relative mx-auto max-w-7xl px-6 py-24 md:py-32">
      <div className="relative overflow-hidden rounded-[2rem] border border-border dark:border-white/10 bg-gradient-to-br from-violet-600/20 via-fuchsia-500/10 to-cyan-500/20 p-8 backdrop-blur-xl md:p-12 lg:p-16">
        {/* decorative */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-violet-200">
              <Rocket className="h-3.5 w-3.5" /> {t.dream.eyebrow}
            </span>
            <h2 className="mt-6 font-display text-3xl font-black tracking-tight text-foreground dark:text-white md:text-5xl">
              {t.dream.title}
            </h2>
            <p className="mt-4 text-lg font-medium text-foreground dark:text-white/80">{t.dream.desc}</p>
            <p className="mt-4 text-sm leading-relaxed text-muted dark:text-white/60">{t.dream.p1}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-white/60">{t.dream.p2}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register">
                <Button size="lg">
                  <Gamepad2 className="h-4 w-4" /> {t.dream.cta} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <div className="inline-flex items-center gap-2 rounded-full border border-border dark:border-white/10 bg-black/[0.02] dark:bg-white/5 px-4 py-2 text-xs font-semibold text-muted dark:text-white/70">
                <Star className="h-3.5 w-3.5 text-amber-300" /> {t.dream.founder}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {t.dream.stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4 rounded-2xl border border-border dark:border-white/10 bg-surface dark:bg-white/[0.05] p-5 backdrop-blur"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-black/[0.04] dark:bg-white/10 text-foreground dark:text-white">
                  {i === 0 ? <Users className="h-5 w-5" /> : i === 1 ? <Star className="h-5 w-5" /> : <Gamepad2 className="h-5 w-5" />}
                </div>
                <div>
                  <div className="font-display text-xl font-black text-foreground dark:text-white">{s.value}</div>
                  <div className="text-xs uppercase tracking-wide text-muted dark:text-white/60">{s.label}</div>
                </div>
              </motion.div>
            ))}

            {/* founder perks box */}
            <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-orange-500/10 p-5">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">Founder Perks</div>
              <ul className="mt-3 space-y-2 text-sm text-muted dark:text-white/70">
                <li>• Name in credits</li>
                <li>• Exclusive Founder card (physical + digital)</li>
                <li>• Alpha access 3 months early</li>
                <li>• Lifetime badge</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
