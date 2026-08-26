"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import type { CatalogCollection, CatalogGeneration, CatalogRarity } from "@/lib/catalog";

const selectClass =
  "rounded-lg border border-white/10 bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary";

export function CatalogFilters({
  rarities,
  collections,
  generations,
}: {
  rarities: CatalogRarity[];
  collections: CatalogCollection[];
  generations: CatalogGeneration[];
}): React.ReactElement {
  const router = useRouter();
  const searchParams = useSearchParams();

  function update(key: string, value: string): void {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/coleccion?${qs}` : "/coleccion");
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    update("search", String(form.get("search") ?? ""));
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        className={selectClass}
        value={searchParams.get("rarity") ?? ""}
        onChange={(e) => update("rarity", e.target.value)}
      >
        <option value="">Todas las rarezas</option>
        {rarities.map((r) => (
          <option key={r.code} value={r.code}>
            {r.code} — {r.name}
          </option>
        ))}
      </select>

      <select
        className={selectClass}
        value={searchParams.get("collection") ?? ""}
        onChange={(e) => update("collection", e.target.value)}
      >
        <option value="">Todas las colecciones</option>
        {collections.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        className={selectClass}
        value={searchParams.get("generation") ?? ""}
        onChange={(e) => update("generation", e.target.value)}
      >
        <option value="">Todas las generaciones</option>
        {generations.map((g) => (
          <option key={g.code} value={g.code}>
            {g.name}
          </option>
        ))}
      </select>

      <form onSubmit={onSubmit} className="flex items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            name="search"
            defaultValue={searchParams.get("search") ?? ""}
            placeholder="Buscar carta o criatura…"
            className="rounded-lg border border-white/10 bg-surface py-2 pl-9 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary"
          />
        </div>
      </form>
    </div>
  );
}
