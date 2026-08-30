"use client";

import { Children, useEffect, useState } from "react";
import Link from "next/link";
import { Package, Shirt, Layers } from "lucide-react";
import type { InventoryResponse } from "@/lib/inventory";

const SOURCE_LABELS: Record<string, string> = {
  PACK: "Sobre",
  MISSION: "Misión",
  EVENT: "Evento",
  REWARD: "Recompensa",
  PURCHASE: "Compra",
  ADMIN: "Admin",
  PROMOTION: "Promoción",
  COLLECTION: "Colección",
  SYSTEM: "Sistema",
};

export function InventoryView(): React.ReactElement {
  const [data, setData] = useState<InventoryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/v1/inventory");
        setData(await res.json());
      } catch {
        setError("No se pudo cargar el inventario.");
      }
    })();
  }, []);

  if (error) {
    return <p className="py-20 text-center text-muted">{error}</p>;
  }

  if (!data) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-24 rounded-2xl bg-surface" />
        <div className="h-40 rounded-2xl bg-surface" />
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Inventario
        </span>
        <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
          Tus objetos
        </h1>
        <p className="mt-2 text-muted">
          La fuente de verdad de todo lo que posees.
        </p>
      </div>

      {/* Sobres */}
      <Section
        icon={<Package className="h-5 w-5" />}
        title="Sobres"
        empty="No tienes sobres sin abrir."
      >
        {data.packs.map((p) => (
          <ItemRow
            key={p.id}
            name={p.name ?? "Sobre"}
            code={p.code}
            quantity={p.quantity}
            source={p.source}
            acquiredAt={p.acquiredAt}
          />
        ))}
      </Section>

      {/* Cosméticos */}
      <Section
        icon={<Shirt className="h-5 w-5" />}
        title="Cosméticos"
        empty="No tienes cosméticos todavía."
      >
        {data.cosmetics.map((c) => (
          <ItemRow
            key={c.id}
            name={c.name}
            code={c.code}
            quantity={1}
            source="REWARD"
            acquiredAt={c.acquiredAt}
          />
        ))}
      </Section>

      {/* Cartas */}
      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">
              Cartas
            </h2>
            <p className="text-sm text-muted">
              {data.cards.uniqueCards} únicas · {data.cards.totalCards} en total
            </p>
          </div>
        </div>
        <Link
          href="/collection"
          className="mt-4 inline-block text-sm text-primary hover:text-primary/80"
        >
          Ver mi colección →
        </Link>
      </div>
    </div>
  );
}

function Section({
  icon,
  title,
  empty,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  empty: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
          {icon}
        </div>
        <h2 className="font-display text-xl font-semibold text-foreground">
          {title}
        </h2>
      </div>
      <div className="space-y-3">
        {Children.count(children) === 0 ? (
          <p className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted">
            {empty}
          </p>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function ItemRow({
  name,
  code,
  quantity,
  source,
  acquiredAt,
}: {
  name: string;
  code: string | null;
  quantity: number;
  source: string;
  acquiredAt: string;
}): React.ReactElement {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-surface p-4">
      <div>
        <div className="font-medium text-foreground">{name}</div>
        <div className="text-xs text-muted">
          {SOURCE_LABELS[source] ?? source} ·{" "}
          {new Date(acquiredAt).toLocaleDateString()}
        </div>
      </div>
      <div className="flex items-center gap-3">
        {code && (
          <span className="hidden rounded-full border border-border bg-foreground/5 px-2 py-0.5 text-xs text-muted sm:inline">
            {code}
          </span>
        )}
        <span className="rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-black">
          ×{quantity}
        </span>
      </div>
    </div>
  );
}
