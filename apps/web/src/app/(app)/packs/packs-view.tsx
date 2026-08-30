"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Gift, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PackSummary } from "@/lib/packs";

export function PacksView(): React.ReactElement {
  const [packs, setPacks] = useState<PackSummary[]>([]);
  const [claimMsg, setClaimMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch("/api/v1/packs");
    setPacks((await res.json()) as PackSummary[]);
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

  const generations: { id: string; name: string }[] = [];
  for (const pack of packs) {
    const gen = pack.generation ?? { id: pack.generationId ?? "other", name: "Otras" };
    if (!generations.some((g) => g.id === gen.id)) generations.push(gen);
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Sobres
          </span>
          <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
            Colecciona sobres
          </h1>
        </div>
        <Button onClick={claimDaily}>
          <Gift className="h-4 w-4" />
          Reclamar sobre diario
        </Button>
      </div>

      {claimMsg && (
        <p className="rounded-2xl border border-border bg-surface p-4 text-sm text-muted">
          {claimMsg}
        </p>
      )}

      {error && (
        <p className="rounded-2xl border border-border bg-surface p-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {generations.map((gen) => {
        const genPacks = packs.filter((p) => (p.generation?.id ?? p.generationId ?? "other") === gen.id);
        if (genPacks.length === 0) return null;
        return (
          <PackCarousel key={gen.id} title={gen.name} packs={genPacks} onBuy={buy} />
        );
      })}
    </div>
  );
}

function PackCarousel({
  title,
  packs,
  onBuy,
}: {
  title: string;
  packs: PackSummary[];
  onBuy: (id: string) => void;
}): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);

  function scroll(dir: number): void {
    ref.current?.scrollBy({ left: dir * 300, behavior: "smooth" });
  }

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-foreground">{title}</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => scroll(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/70 ring-1 ring-border transition hover:bg-white"
            aria-label="Anterior"
          >
            <ChevronLeft className="h-4 w-4 text-muted" />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/70 ring-1 ring-border transition hover:bg-white"
            aria-label="Siguiente"
          >
            <ChevronRight className="h-4 w-4 text-muted" />
          </button>
        </div>
      </div>

      <div ref={ref} className="flex gap-4 overflow-x-auto pb-2">
        {packs.map((pack) => (
          <div
            key={pack.id}
            className="w-56 shrink-0 overflow-hidden rounded-2xl border border-border bg-surface transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(35,38,58,0.12)]"
          >
            <div className="relative aspect-[3/4] overflow-hidden">
              {pack.imageUrl ? (
                <img src={pack.imageUrl} alt={pack.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 to-accent/10">
                  <Package className="h-14 w-14 text-primary/40" />
                </div>
              )}
              <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/60 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3">
                <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-white">
                  {pack.quantity > 1 ? `${pack.quantity} sobres` : "1 sobre"}
                </span>
                <span className="font-display text-xl font-black text-white">
                  ${pack.priceAmount}
                </span>
              </div>
            </div>
            <div className="p-3">
              <h3 className="truncate text-sm font-semibold text-foreground">{pack.name}</h3>
              <p className="mt-0.5 text-xs text-muted">{pack.cardCount} cartas por sobre</p>
              <Button className="mt-3 w-full" size="sm" onClick={() => onBuy(pack.id)}>
                Comprar
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
