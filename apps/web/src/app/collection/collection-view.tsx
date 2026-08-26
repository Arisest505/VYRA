"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CollectibleCard } from "@/components/card/collectible-card";
import { rarityMeta } from "@/config/rarities";
import type {
  CollectionProgress,
  CollectionSummary,
  OwnedCardsResponse,
} from "@/lib/collection";

export function CollectionView(): React.ReactElement {
  const [summary, setSummary] = useState<CollectionSummary | null>(null);
  const [progress, setProgress] = useState<CollectionProgress | null>(null);
  const [cards, setCards] = useState<OwnedCardsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [s, p, c] = await Promise.all([
          fetch("/api/v1/collection/summary").then((r) => r.json()),
          fetch("/api/v1/collection/progress").then((r) => r.json()),
          fetch("/api/v1/collection/cards?limit=100").then((r) => r.json()),
        ]);
        setSummary(s);
        setProgress(p);
        setCards(c);
      } catch {
        setError("No se pudo cargar tu colección.");
      }
    })();
  }, []);

  if (error) {
    return <p className="py-20 text-center text-muted">{error}</p>;
  }

  if (!summary || !progress || !cards) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-24 rounded-2xl bg-surface" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-surface" />
          ))}
        </div>
        <div className="h-40 rounded-2xl bg-surface" />
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Header */}
      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Mi colección
        </span>
        <h1 className="font-display text-4xl font-bold text-white md:text-5xl">
          {summary.username ?? "Coleccionista"}
        </h1>
        <div className="mt-3 flex items-center gap-3 text-sm text-muted">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
            Nivel {summary.level}
          </span>
          <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-primary">
            {summary.points} puntos
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Cartas únicas" value={String(summary.uniqueCards)} />
        <Stat label="Cartas totales" value={String(summary.totalCards)} />
        <Stat
          label="Progreso global"
          value={`${progress.global.percentage}%`}
        />
        <Stat
          label="Colecciones completas"
          value={String(
            progress.collections.filter((c) => c.completed).length,
          )}
        />
      </div>

      {/* Collection progress */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-white">
          Progreso por colección
        </h2>
        {progress.collections.map((c) => (
          <div
            key={c.code}
            className="rounded-2xl border border-white/10 bg-surface p-5"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-medium text-white">{c.name}</span>
              <span className="text-sm text-muted">
                {c.owned} / {c.total} · {c.percentage}%
                {c.completed && (
                  <span className="ml-2 text-emerald-400">✓</span>
                )}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                style={{ width: `${c.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Owned cards */}
      <div>
        <h2 className="mb-6 font-display text-xl font-semibold text-white">
          Cartas ({cards.total})
        </h2>
        {cards.cards.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-surface p-10 text-center">
            <p className="text-muted">Aún no tienes cartas.</p>
            <Link href="/coleccion" className="mt-4 inline-block text-primary">
              Explora el catálogo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {cards.cards.map((card) => (
              <div key={`${card.cardCode}-${card.variant.code}`} className="relative">
                <Link href={`/cards/${card.cardCode}`}>
                  <CollectibleCard
                    name={card.name}
                    code={card.cardCode}
                    rarityCode={card.rarity.code}
                    color={card.rarity.color}
                  />
                </Link>
                {card.quantity > 1 && (
                  <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-bold text-black">
                    ×{card.quantity}
                  </span>
                )}
                {card.variant.code !== "NORMAL" && (
                  <span
                    className="absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: rarityMeta(card.rarity.code).glow,
                      color: "#fff",
                    }}
                  >
                    {card.variant.name}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }): React.ReactElement {
  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-5">
      <div className="font-display text-3xl font-bold text-white">{value}</div>
      <div className="mt-1 text-sm text-muted">{label}</div>
    </div>
  );
}
