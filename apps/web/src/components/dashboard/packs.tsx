import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";
import type { PackSummary } from "@/lib/packs";

export function PacksWidget({
  packs,
}: {
  packs: PackSummary[];
}): React.ReactElement {
  return (
    <section className="glass-card rounded-[2rem] p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.25em] text-foreground">
          Sobres
        </h2>
        <Link
          href="/packs"
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition hover:text-primary/80"
        >
          Ver más
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {packs.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-white/60 p-6 text-center text-sm text-muted">
          No hay sobres disponibles.
        </p>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {packs.slice(0, 4).map((pack) => (
            <Link
              key={pack.id}
              href="/packs"
              className="group flex items-center gap-3 rounded-2xl bg-white/70 p-4 ring-1 ring-border transition hover:-translate-y-0.5 hover:ring-primary/40 hover:shadow-[0_10px_28px_rgba(35,38,58,0.1)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Package className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {pack.name}
                </p>
                <p className="text-xs text-muted">{pack.cardCount} cartas</p>
              </div>
              <span className="shrink-0 rounded-full bg-accent/30 px-3 py-1 text-xs font-bold text-[#072a26]">
                S/ {pack.priceAmount}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
