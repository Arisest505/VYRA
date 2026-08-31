"use client";

import { Gift, Layers, Sparkles, Trophy, UserPlus } from "lucide-react";
import { Section } from "./section";
import { useI18n } from "@/i18n/context";

const icons = [UserPlus, Layers, Sparkles, Gift, Trophy];

export function HowItWorks(): React.ReactElement {
  const { t } = useI18n();
  return (
    <Section
      eyebrow={t.how.eyebrow}
      title={t.how.title}
      description={t.how.desc}
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        {t.how.steps.map((step, i) => {
          const Icon = icons[i] ?? UserPlus;
          return (
            <div
              key={step.title}
              className="group relative rounded-2xl border border-border dark:border-white/10 bg-surface dark:bg-white/[0.04] p-6 backdrop-blur transition hover:border-primary/40"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div className="mb-1 font-display text-sm font-bold text-muted dark:text-white/40">
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="font-display text-lg font-semibold text-foreground dark:text-white">
                {step.title}
              </div>
              <p className="mt-2 text-sm text-muted dark:text-white/60">{step.desc}</p>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
