"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Flame, Gift, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/dashboard/toast";
import type { StreakStatus } from "@/lib/streak";

export function StreakCard(): React.ReactElement {
  const [status, setStatus] = useState<StreakStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    const res = await fetch("/api/v1/streak").catch(() => null);
    if (!res || !res.ok) return;
    setStatus((await res.json()) as StreakStatus);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function checkIn(): Promise<void> {
    setChecking(true);
    const res = await fetch("/api/v1/streak/check-in", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setChecking(false);
    if (!res.ok) {
      showToast({
        title: "Racha diaria",
        subtitle: data.message ?? "No se pudo registrar tu entrada de hoy",
      });
      return;
    }
    const next = data as StreakStatus;
    setStatus(next);
    if (next.granted && next.granted.length > 0) {
      const lines = next.granted.map((g) => {
        if (g.type === "PACK") return `${g.days} días: sobre (${g.pack?.name ?? "?"})`;
        return `${g.days} días: +${g.amount} puntos`;
      });
      showToast({ title: "Recompensa de racha desbloqueada", subtitle: lines.join(" · ") });
    } else {
      showToast({ title: "Entrada registrada", subtitle: `Racha de ${next.streak} días` });
    }
  }

  if (!status) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-6">
        <div className="animate-pulse text-sm text-muted">Cargando racha…</div>
      </div>
    );
  }

  const maxDays = status.milestones.at(-1)?.days ?? 30;

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-surface">
      <div className="flex flex-col gap-4 bg-gradient-to-r from-orange-500/15 to-amber-500/10 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-500">
            <Flame className="h-7 w-7" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">
              Racha diaria
            </h2>
            <p className="text-sm text-muted">
              {status.streak} día{status.streak === 1 ? "" : "s"} seguido
              {status.streak === 1 ? "" : "s"} · entra cada día para mantenerla
            </p>
          </div>
        </div>
        <Button onClick={checkIn} disabled={status.todayCheckedIn || checking}>
          <Gift className="h-4 w-4" />
          {status.todayCheckedIn ? "Entrada de hoy registrada" : "Registrar entrada de hoy"}
        </Button>
      </div>

      <div className="p-6">
        <div className="h-3 w-full overflow-hidden rounded-full bg-foreground/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all"
            style={{ width: `${Math.min(100, (status.streak / maxDays) * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted">
          {status.streak} / {maxDays} días hasta la meta máxima
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {status.milestones.map((m) => {
            const done = m.claimed;
            const current = m.reachable && !m.claimed;
            return (
              <div
                key={m.days}
                className={`rounded-2xl border p-4 transition ${
                  done
                    ? "border-emerald-500/40 bg-emerald-500/5"
                    : current
                      ? "border-orange-500/40 bg-orange-500/5"
                      : "border-border bg-foreground/5 opacity-70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-bold text-foreground">
                    {m.days} días
                  </span>
                  {done ? (
                    <Check className="h-5 w-5 text-emerald-500" />
                  ) : m.type === "PACK" ? (
                    <Package className="h-5 w-5 text-muted" />
                  ) : (
                    <Gift className="h-5 w-5 text-muted" />
                  )}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {m.type === "PACK" ? `${m.amount} sobre${m.amount > 1 ? "s" : ""}` : `+${m.amount} pts`}
                </p>
                <p className="mt-2 text-xs font-semibold">
                  {done ? (
                    <span className="text-emerald-500">Reclamado</span>
                  ) : m.reachable ? (
                    <span className="text-orange-500">Disponible al registrar hoy</span>
                  ) : (
                    <span className="text-muted">Bloqueado</span>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
