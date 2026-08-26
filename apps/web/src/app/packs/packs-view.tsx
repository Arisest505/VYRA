"use client";

import { useCallback, useEffect, useState } from "react";
import { Gift, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OpenPackDialog } from "@/components/pack/open-pack-dialog";
import type { PackSummary } from "@/lib/packs";
import type { InventoryResponse } from "@/lib/inventory";

export function PacksView(): React.ReactElement {
  const [packs, setPacks] = useState<PackSummary[]>([]);
  const [owned, setOwned] = useState<Record<string, number>>({});
  const [opening, setOpening] = useState<PackSummary | null>(null);
  const [claimMsg, setClaimMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [packsRes, invRes] = await Promise.all([
      fetch("/api/v1/packs").then((r) => r.json()),
      fetch("/api/v1/inventory").then((r) => r.json()),
    ]);
    setPacks(packsRes);
    const ownedMap: Record<string, number> = {};
    for (const p of (invRes as InventoryResponse).packs) {
      ownedMap[p.refId] = p.quantity;
    }
    setOwned(ownedMap);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function claimDaily(): Promise<void> {
    setClaimMsg(null);
    const res = await fetch("/api/v1/packs/daily/claim", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setClaimMsg(`¡Sobre diario reclamado! (${data.pack?.name})`);
      load();
    } else {
      setClaimMsg(data.message ?? "No se pudo reclamar el sobre diario.");
    }
  }

  async function buy(packId: string): Promise<void> {
    setError(null);
    const res = await fetch("/api/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ packId }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.initPoint) {
      window.location.href = data.initPoint;
    } else {
      setError(data.message ?? "No se pudo crear la orden de compra.");
    }
  }

  if (loading) {
    return <div className="animate-pulse py-20 text-center text-muted">Cargando…</div>;
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Sobres
          </span>
          <h1 className="font-display text-4xl font-bold text-white md:text-5xl">
            Colecciona sobres
          </h1>
        </div>
        <Button onClick={claimDaily}>
          <Gift className="h-4 w-4" />
          Reclamar sobre diario
        </Button>
      </div>

      {claimMsg && (
        <p className="rounded-2xl border border-white/10 bg-surface p-4 text-sm text-muted">
          {claimMsg}
        </p>
      )}

      {error && (
        <p className="rounded-2xl border border-white/10 bg-surface p-4 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {packs.map((pack) => {
          const qty = owned[pack.id] ?? 0;
          return (
            <div
              key={pack.id}
              className="rounded-3xl border border-white/10 bg-surface p-8 transition hover:border-primary/40"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <Package className="h-7 w-7" />
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                {pack.name}
              </h2>
              <p className="mt-2 text-sm text-muted">
                {pack.description ?? `${pack.cardCount} cartas por sobre.`}
              </p>

              <div className="mt-6 flex items-center gap-3 text-sm">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-muted">
                  {pack.cardCount} cartas
                </span>
                <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-semibold text-primary">
                  S/ {pack.priceAmount}
                </span>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <Button
                  className="flex-1"
                  disabled={qty === 0}
                  onClick={() => setOpening(pack)}
                >
                  Abrir sobre {qty > 0 ? `(×${qty})` : ""}
                </Button>
                <Button variant="outline" onClick={() => buy(pack.id)}>
                  Comprar
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {opening && (
        <OpenPackDialog
          packId={opening.id}
          packName={opening.name}
          onClose={() => {
            setOpening(null);
            load();
          }}
        />
      )}
    </div>
  );
}
