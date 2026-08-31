"use client";

import Link from "next/link";
import { ChevronRight, Layers } from "lucide-react";
import { useI18n } from "@/i18n/context";
import type { CatalogCollection } from "@/lib/catalog";

export function CollectionsWidget({
  collections,
}: {
  collections: CatalogCollection[];
}): React.ReactElement {
  const { t } = useI18n();
  return (
    <section className="glass-card rounded-[2rem] p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.25em] text-foreground">
          {t.dashboard.collections}
        </h2>
        <Link
          href="/coleccion"
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition hover:text-primary/80"
        >
          {t.dashboard.viewMore}
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {collections.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-white/60 p-6 text-center text-sm text-muted">
          {t.dashboard.noCollections}
        </p>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {collections.slice(0, 4).map((collection) => (
            <Link
              key={collection.code}
              href={`/coleccion?collection=${collection.code}`}
              className="group flex items-center gap-3 rounded-2xl bg-white/70 p-4 ring-1 ring-border transition hover:-translate-y-0.5 hover:ring-primary/40 hover:shadow-[0_10px_28px_rgba(35,38,58,0.1)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Layers className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {collection.name}
                </p>
                <p className="text-xs text-muted">
                  {collection._count.cards} {t.dashboard.cardCount}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted transition group-hover:text-primary" />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
