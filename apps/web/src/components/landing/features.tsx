"use client";

import { CalendarDays, Gift, Shield, Trophy } from "lucide-react";
import { Section } from "./section";
import { useI18n } from "@/i18n/context";

const iconMap = [Trophy, CalendarDays, Gift, Shield];

export function Features(): React.ReactElement {
  const { t } = useI18n();
  const features = t.features.items;
  return (
    <Section
      id="features"
      eyebrow={t.features.eyebrow}
      title={t.features.title}
      description={t.features.desc}
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f, i) => {
          const Icon = iconMap[i] ?? Trophy;
          return (
            <div
              key={f.title}
              className="rounded-2xl border border-border dark:border-white/10 bg-surface dark:bg-white/[0.04] p-6 backdrop-blur transition hover:border-primary/40"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground dark:text-white">
                {f.title}
              </h3>
              <p className="mt-2 text-sm text-muted dark:text-white/60">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
