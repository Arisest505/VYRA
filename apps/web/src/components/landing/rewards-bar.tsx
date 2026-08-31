"use client";

import { DollarSign, Gift, Mail, Package } from "lucide-react";
import { useI18n } from "@/i18n/context";

export function RewardsBar() {
  const { t } = useI18n();
  const items = [
    { icon: DollarSign, label: t.rewardsBar.money, desc: t.rewardsBar.moneyDesc, color: "#10b981" },
    { icon: Gift, label: t.rewardsBar.gift, desc: t.rewardsBar.giftDesc, color: "#8b5cf6" },
    { icon: Mail, label: t.rewardsBar.physical, desc: t.rewardsBar.physicalDesc, color: "#f59e0b" },
    { icon: Package, label: t.rewardsBar.packs, desc: t.rewardsBar.packsDesc, color: "#06b6d4" },
  ];

  return (
    <div className="relative mx-auto max-w-7xl px-6 -mt-6 md:-mt-10">
      <div className="rounded-[1.5rem] border border-border dark:border-white/10 bg-surface dark:bg-white/[0.06] p-3 backdrop-blur-xl md:p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted dark:text-white/60">{t.rewardsBar.title}</span>
          <span className="hidden text-xs text-muted dark:text-white/40 md:block">{t.social.guarantee}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {items.map((it) => (
            <div
              key={it.label}
              className="flex items-center gap-3 rounded-2xl border border-border dark:border-white/5 bg-surface dark:bg-white/[0.04] px-3 py-3 transition hover:bg-white/[0.08] md:px-4"
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{ background: `${it.color}18`, color: it.color, border: `1px solid ${it.color}30` }}
              >
                <it.icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold leading-none text-foreground dark:text-white md:text-sm">{it.label}</div>
                <div className="text-[11px] leading-none text-muted dark:text-white/50 md:text-xs">{it.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
