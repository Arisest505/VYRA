"use client";

import { useCallback, useEffect, useState } from "react";
import { Banknote, Gift, Package, Sparkles, Trophy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/dashboard/toast";
import type { Prize } from "@/lib/rewards";

const TYPE_META: Record<string, { icon: typeof Gift; label: string }> = {
  POINTS: { icon: Trophy, label: "Puntos" },
  PACK: { icon: Package, label: "Sobres" },
  CARD: { icon: Sparkles, label: "Carta" },
  COSMETIC: { icon: Sparkles, label: "Cosmético" },
  BADGE: { icon: Sparkles, label: "Insignia" },
  TITLE: { icon: Sparkles, label: "Título" },
  MONEY: { icon: Banknote, label: "Dinero" },
};

export function RewardsView(): React.ReactElement {
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [points, setPoints] = useState<number | null>(null);
  const [redeeming, setRedeeming] = useState<Prize | null>(null);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    const [prizesRes, balanceRes] = await Promise.all([
      fetch("/api/v1/rewards").then((r) => r.json()),
      fetch("/api/v1/economy/balance").then((r) => r.json()),
    ]);
    setPrizes(prizesRes as Prize[]);
    setPoints((balanceRes as { points: number }).points);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function redeem(prize: Prize, data?: Record<string, unknown>): Promise<void> {
    const res = await fetch(`/api/v1/rewards/${prize.id}/redeem`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data ? { data } : {}),
    });
    const result = await res.json().catch(() => ({}));
    if (res.ok) {
      showToast({
        title: "Solicitud enviada",
        subtitle: "Un administrador la aprobará para entregarte la recompensa",
      });
      setRedeeming(null);
      load();
    } else {
      showToast({ title: "No se pudo canjear", subtitle: result.message ?? "Puntos insuficientes" });
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Recompensas
        </span>
        <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
          Canjea tus puntos
        </h1>
        <p className="mt-3 text-muted">
          Usa los puntos que ganas en misiones y eventos para conseguir premios.
        </p>
      </div>

      <div className="glass-card flex items-center gap-4 rounded-2xl p-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#d4af37]/15 text-[#d4af37]">
          <Trophy className="h-6 w-6" />
        </span>
        <div>
          <div className="font-display text-3xl font-black tabular-nums text-foreground">
            {points ?? "…"}
          </div>
          <div className="text-sm text-muted">puntos disponibles</div>
        </div>
      </div>

      {prizes.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface p-10 text-center text-muted">
          Aún no hay recompensas disponibles.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {prizes.map((prize) => {
            const meta = TYPE_META[prize.type] ?? { icon: Gift, label: prize.type };
            const Icon = meta.icon;
            const affordable = points !== null && (prize.pricePoints ?? Infinity) <= points;
            const soldOut = prize.stock != null && (prize.remaining ?? 0) <= 0;
            return (
              <div
                key={prize.id}
                className="glass-card flex flex-col rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(35,38,58,0.12)]"
              >
                <div className="relative mb-4 h-40 overflow-hidden rounded-xl bg-gradient-to-br from-[#1b2838] to-[#0f172a]">
                  {prize.imageUrl ? (
                    <img src={prize.imageUrl} alt={prize.name ?? prize.code} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Icon className="h-12 w-12 text-white/40" />
                    </div>
                  )}
                  <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    {meta.label}
                  </span>
                </div>

                <h2 className="font-display text-lg font-bold text-foreground">
                  {prize.name ?? prize.code}
                </h2>
                <p className="mt-1 flex-1 text-sm text-muted">
                  {prize.description ?? meta.label}
                </p>

                {prize.type === "MONEY" && (
                  <p className="mt-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700">
                    El depósito puede tardar hasta 7 días hábiles en acreditarse.
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <span className="rounded-full bg-[#d4af37]/15 px-3 py-1 text-sm font-bold text-[#b8961e]">
                      {prize.pricePoints} pts
                    </span>
                    {prize.stock != null && (
                      <span className="text-xs text-muted">
                        {soldOut ? "Agotado" : `Stock: ${prize.remaining}`}
                      </span>
                    )}
                  </div>
                  <Button
                    size="sm"
                    disabled={!affordable || soldOut}
                    onClick={() => (prize.type === "MONEY" ? setRedeeming(prize) : redeem(prize))}
                  >
                    {soldOut ? "Agotado" : "Solicitar"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {redeeming && (
        <RedeemMoneyModal prize={redeeming} onClose={() => setRedeeming(null)} onConfirm={(data) => redeem(redeeming, data)} />
      )}
    </div>
  );
}

function RedeemMoneyModal({
  prize,
  onClose,
  onConfirm,
}: {
  prize: Prize;
  onClose: () => void;
  onConfirm: (data: Record<string, unknown>) => void;
}): React.ReactElement {
  const [form, setForm] = useState({
    fullName: "",
    bank: "",
    accountNumber: "",
    email: "",
  });

  const base =
    "h-10 w-full rounded-lg bg-white px-3 text-sm text-foreground outline-none ring-1 ring-border transition placeholder:text-muted focus:ring-2 focus:ring-primary/40";

  function submit(): void {
    if (!form.fullName.trim() || !form.accountNumber.trim()) {
      return;
    }
    onConfirm({
      fullName: form.fullName.trim(),
      bank: form.bank.trim(),
      accountNumber: form.accountNumber.trim(),
      email: form.email.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.15em] text-foreground">
            Datos para el depósito
          </h3>
          <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-foreground/5 hover:text-foreground" aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-5">
          <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700">
            Para recompensas en dinero, el administrador revisará tus datos y realizará el depósito.
            Puede tardar hasta 7 días hábiles.
          </p>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Nombre completo *</label>
            <input value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} className={base} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Banco</label>
            <input value={form.bank} onChange={(e) => setForm((p) => ({ ...p, bank: e.target.value }))} className={base} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Número de cuenta *</label>
            <input value={form.accountNumber} onChange={(e) => setForm((p) => ({ ...p, accountNumber: e.target.value }))} className={base} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Email de contacto</label>
            <input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className={base} />
          </div>

          <Button className="w-full" onClick={submit} disabled={!form.fullName.trim() || !form.accountNumber.trim()}>
            Enviar solicitud ({prize.pricePoints} pts)
          </Button>
        </div>
      </div>
    </div>
  );
}
