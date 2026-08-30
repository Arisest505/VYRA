"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MissionItem } from "@/lib/missions";
import type { BalanceResponse, LedgerResponse } from "@/lib/economy";

const SOURCE_LABELS: Record<string, string> = {
  MISSION: "Misión",
  EVENT: "Evento",
  COLLECTION: "Colección",
  ACHIEVEMENT: "Logro",
  PROMOTION: "Promoción",
  COSMETIC_PURCHASE: "Compra",
  ADMIN: "Admin",
  SYSTEM: "Sistema",
};

export function MissionsView(): React.ReactElement {
  const [missions, setMissions] = useState<MissionItem[]>([]);
  const [balance, setBalance] = useState<BalanceResponse | null>(null);
  const [ledger, setLedger] = useState<LedgerResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [m, b, l] = await Promise.all([
      fetch("/api/v1/missions").then((r) => r.json()),
      fetch("/api/v1/economy/balance").then((r) => r.json()),
      fetch("/api/v1/economy/ledger?limit=10").then((r) => r.json()),
    ]);
    setMissions(m);
    setBalance(b);
    setLedger(l);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function claim(id: string): Promise<void> {
    setError(null);
    const res = await fetch(`/api/v1/missions/${id}/claim`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.message ?? "No se pudo reclamar la recompensa.");
      return;
    }
    load();
  }

  return (
    <div className="space-y-12">
      <div className="flex items-center gap-4">
        <div>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Misiones
          </span>
          <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
            Progresión diaria
          </h1>
        </div>
        <div className="ml-auto rounded-2xl border border-primary/30 bg-primary/10 px-5 py-3 text-center">
          <div className="font-display text-2xl font-bold text-foreground">
            {balance?.points ?? 0}
          </div>
          <div className="text-xs text-muted">puntos</div>
        </div>
      </div>

      {error && (
        <p className="rounded-2xl border border-border bg-surface p-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Missions */}
      <div className="space-y-4">
        {missions.map((m) => (
          <div
            key={m.id}
            className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-5"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">{m.name}</span>
                {m.completed && m.claimed && (
                  <Check className="h-4 w-4 text-emerald-400" />
                )}
              </div>
              <p className="mt-0.5 text-sm text-muted">{m.description}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-foreground/5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                  style={{
                    width: `${Math.min(100, (m.progress / m.target) * 100)}%`,
                  }}
                />
              </div>
              <p className="mt-1 text-xs text-muted">
                {m.progress} / {m.target}
              </p>
            </div>

            <div className="text-right">
              <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-border bg-foreground/5 px-3 py-1 text-xs text-muted">
                <Gift className="h-3 w-3" />
                {m.rewardPoints ?? 0} pts
              </div>
              <div>
                {m.claimed ? (
                  <span className="text-sm text-emerald-400">Reclamado</span>
                ) : m.completed ? (
                  <Button size="sm" onClick={() => claim(m.id)}>
                    Reclamar
                  </Button>
                ) : (
                  <span className="text-sm text-muted">En progreso</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Ledger */}
      <div>
        <h2 className="mb-4 font-display text-xl font-semibold text-foreground">
          Historial de puntos
        </h2>
        <div className="overflow-hidden rounded-2xl border border-border">
          {ledger && ledger.entries.length === 0 ? (
            <p className="bg-surface p-6 text-sm text-muted">
              Sin movimientos todavía.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {ledger?.entries.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between bg-surface px-5 py-3 text-sm"
                >
                  <div>
                    <span className="text-muted">
                      {SOURCE_LABELS[e.source] ?? e.source}
                    </span>
                    <span className="ml-2 text-xs text-muted/60">
                      {new Date(e.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted/60">
                      saldo {e.balanceAfter}
                    </span>
                    <span
                      className={`font-semibold ${
                        e.amount >= 0 ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {e.amount >= 0 ? `+${e.amount}` : e.amount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
