import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { CardDetail } from "@/lib/catalog";
import { CollectibleCard } from "@/components/card/collectible-card";
import { rarityMeta, hexToRgba } from "@/config/rarities";

export const dynamic = "force-dynamic";

export default async function CardDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<React.ReactElement> {
  const { code } = await params;

  let card: CardDetail;
  try {
    card = await apiGet<CardDetail>(`/catalog/cards/${code}`);
  } catch {
    return (
      <main className="mx-auto max-w-3xl px-6 pt-40 text-center">
        <h1 className="font-display text-3xl font-bold text-white">
          Carta no encontrada
        </h1>
        <p className="mt-2 text-muted">La carta {code} no existe o no está disponible.</p>
        <Link href="/coleccion" className="mt-6 inline-block text-primary">
          Volver al catálogo
        </Link>
      </main>
    );
  }

  const meta = rarityMeta(card.rarity.code);
  const color = card.rarity.color ?? meta.color;

  return (
    <main className="mx-auto max-w-7xl px-6 pb-24 pt-28">
      <div className="mb-10 flex items-center gap-4">
        <Link
          href="/coleccion"
          className="flex items-center gap-2 text-sm text-muted transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Catálogo
        </Link>
        <span className="text-muted">/</span>
        <span className="text-sm text-white">{card.code}</span>
      </div>

      <div className="grid gap-12 md:grid-cols-2">
        <div className="mx-auto w-full max-w-xs">
          <CollectibleCard
            name={card.creature.name}
            code={card.code}
            rarityCode={card.rarity.code}
            color={card.rarity.color}
            reveal={false}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center gap-3">
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: hexToRgba(color, 0.15),
                color,
              }}
            >
              {card.rarity.name}
            </span>
            {card.isSecret && (
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted">
                Secreta
              </span>
            )}
          </div>

          <h1 className="font-display text-5xl font-bold text-white">
            {card.creature.name}
          </h1>
          <p className="mt-2 font-display text-sm tracking-widest text-muted">
            {card.code} · {card.collection.name} · {card.generation.name}
          </p>

          {card.creature.description && (
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              {card.creature.description}
            </p>
          )}

          <dl className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-white/10 bg-surface p-4">
              <dt className="text-xs uppercase tracking-widest text-muted">
                Especie
              </dt>
              <dd className="mt-1 font-medium text-white">
                {card.creature.species ?? "—"}
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-surface p-4">
              <dt className="text-xs uppercase tracking-widest text-muted">
                Bioma
              </dt>
              <dd className="mt-1 font-medium text-white">
                {card.creature.biome ?? "—"}
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-surface p-4">
              <dt className="text-xs uppercase tracking-widest text-muted">
                Núcleo
              </dt>
              <dd className="mt-1 font-medium text-white">
                {card.creature.core?.name ?? "—"}
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-surface p-4">
              <dt className="text-xs uppercase tracking-widest text-muted">
                Número
              </dt>
              <dd className="mt-1 font-medium text-white">
                {String(card.number).padStart(3, "0")}
              </dd>
            </div>
          </dl>

          <div className="mt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">
              Variantes
            </h2>
            <div className="flex flex-wrap gap-2">
              {card.variants.map((v) => (
                <span
                  key={v.id}
                  className="rounded-full border border-white/10 bg-surface px-3 py-1.5 text-sm text-foreground"
                >
                  {v.variant.name}
                </span>
              ))}
            </div>
          </div>

          {card.priceAmount && (
            <div className="mt-8 rounded-xl border border-primary/30 bg-primary/10 p-4">
              <span className="text-xs uppercase tracking-widest text-muted">
                Precio
              </span>
              <div className="mt-1 font-display text-2xl font-bold text-white">
                S/ {card.priceAmount}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
