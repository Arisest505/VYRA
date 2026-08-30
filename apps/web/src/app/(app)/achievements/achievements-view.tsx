"use client";

import { useEffect, useState } from "react";
import { Award, Check } from "lucide-react";
import type { AchievementItem } from "@/lib/achievements";

export function AchievementsView(): React.ReactElement {
  const [items, setItems] = useState<AchievementItem[]>([]);

  useEffect(() => {
    fetch("/api/v1/achievements")
      .then((r) => r.json())
      .then(setItems);
  }, []);

  return (
    <div className="space-y-10">
      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Logros
        </span>
        <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
          Tus logros
        </h1>
        <p className="mt-3 text-muted">
          {items.filter((i) => i.earned).length} de {items.length} desbloqueados.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((a) => (
          <div
            key={a.id}
            className={`flex items-center gap-4 rounded-2xl border p-5 ${
              a.earned
                ? "border-primary/40 bg-primary/10"
                : "border-border bg-surface opacity-60"
            }`}
          >
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                a.earned ? "bg-primary/20 text-primary" : "bg-foreground/5 text-muted"
              }`}
            >
              {a.earned ? <Check className="h-6 w-6" /> : <Award className="h-6 w-6" />}
            </div>
            <div>
              <div className="font-medium text-foreground">{a.name}</div>
              <div className="text-xs text-muted">{a.description}</div>
              <div className="mt-1 text-xs text-primary">+{a.rewardPoints ?? 0} pts</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
