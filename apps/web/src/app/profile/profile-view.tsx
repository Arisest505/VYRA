"use client";

import { useCallback, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProfileData } from "@/lib/profile";
import type { CosmeticItem } from "@/lib/profile";

const TYPE_LABELS: Record<string, string> = {
  AVATAR: "Avatar",
  FRAME: "Marco",
  BACKGROUND: "Fondo",
  ICON: "Icono",
  BADGE: "Insignia",
  TITLE: "Título",
};

export function ProfileView(): React.ReactElement {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [cosmetics, setCosmetics] = useState<CosmeticItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([
      fetch("/api/v1/profile").then((r) => r.json()),
      fetch("/api/v1/cosmetics").then((r) => r.json()),
    ]);
    setProfile(p);
    setCosmetics(c);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function buy(id: string): Promise<void> {
    setError(null);
    const res = await fetch(`/api/v1/cosmetics/${id}/buy`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.message ?? "No se pudo comprar.");
      return;
    }
    load();
  }

  async function equip(id: string): Promise<void> {
    setError(null);
    const res = await fetch(`/api/v1/cosmetics/${id}/equip`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.message ?? "No se pudo equipar.");
      return;
    }
    load();
  }

  if (!profile) {
    return <div className="animate-pulse py-20 text-center text-muted">Cargando…</div>;
  }

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="flex flex-col items-center gap-6 rounded-3xl border border-white/10 bg-surface p-8 md:flex-row md:items-center">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white"
          style={{
            background:
              "radial-gradient(circle at 35% 35%, #8b5cf6, #22d3ee)",
          }}
        >
          {(profile.username ?? "?").charAt(0).toUpperCase()}
        </div>
        <div className="text-center md:text-left">
          <h1 className="font-display text-3xl font-bold text-white">
            {profile.username ?? profile.name ?? "Coleccionista"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-sm text-muted md:justify-start">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              Nivel {profile.level}
            </span>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-semibold text-primary">
              {profile.points} puntos
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Cartas únicas" value={String(profile.stats.uniqueCards)} />
        <Stat label="Cartas totales" value={String(profile.stats.totalCards)} />
        <Stat
          label="Colecciones completas"
          value={`${profile.stats.collectionsCompleted}/${profile.stats.collectionsTotal}`}
        />
        <Stat
          label="Cosméticos"
          value={String(cosmetics.filter((c) => c.owned).length)}
        />
      </div>

      {error && (
        <p className="rounded-2xl border border-white/10 bg-surface p-4 text-sm text-red-300">
          {error}
        </p>
      )}

      {/* Equipped */}
      <div>
        <h2 className="mb-4 font-display text-xl font-semibold text-white">
          Equipado
        </h2>
        <div className="flex flex-wrap gap-2">
          {Object.values(profile.equipment).filter(Boolean).map((c) => (
            <span
              key={c!.id}
              className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-sm text-foreground"
            >
              {c!.name}
            </span>
          ))}
          {Object.values(profile.equipment).every((c) => !c) && (
            <span className="text-sm text-muted">
              Aún no tienes cosméticos equipados.
            </span>
          )}
        </div>
      </div>

      {/* Shop */}
      <div>
        <h2 className="mb-4 font-display text-xl font-semibold text-white">
          Tienda de cosméticos
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cosmetics.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-4 rounded-2xl border border-white/10 bg-surface p-5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-lg font-bold text-primary">
                {c.name.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="font-medium text-white">{c.name}</div>
                <div className="text-xs text-muted">{TYPE_LABELS[c.type]}</div>
              </div>
              <div className="text-right">
                {c.equipped ? (
                  <span className="inline-flex items-center gap-1 text-sm text-emerald-400">
                    <Check className="h-4 w-4" /> Equipado
                  </span>
                ) : c.owned ? (
                  <Button size="sm" variant="outline" onClick={() => equip(c.id)}>
                    Equipar
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => buy(c.id)}>
                    {c.pricePoints ?? 0} pts
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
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
