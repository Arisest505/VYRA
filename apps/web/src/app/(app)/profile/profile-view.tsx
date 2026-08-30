"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfilePreview, type ProfilePreviewData } from "@/components/profile/profile-preview";
import type { ProfileData, CosmeticItem } from "@/lib/profile";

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

  const username = profile.username ?? profile.name ?? "Coleccionista";
  const previewData: ProfilePreviewData = {
    username,
    avatar: profile.equipment.avatar?.imageUrl ?? profile.image,
    frame: profile.equipment.frame?.imageUrl,
    background: profile.equipment.background?.imageUrl,
    titleText: profile.equipment.title?.name ?? null,
    titleEffect: profile.equipment.title?.animation ?? null,
    level: profile.level,
    points: profile.points,
    levelBorder: profile.levelBorder?.imageUrl ?? null,
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Mi perfil
          </span>
          <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
            {username}
          </h1>
        </div>
        <Link href="/tienda">
          <Button>
            <ShoppingBag className="h-4 w-4" />
            Personalizar perfil
          </Button>
        </Link>
      </div>

      <ProfilePreview data={previewData} />

      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold text-foreground">Nivel {profile.level}</span>
          <span className="text-muted">
            {profile.xp} / {profile.level * 100} XP
          </span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-foreground/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent to-primary transition-all"
            style={{
              width: `${Math.min(100, (profile.xp / (profile.level * 100)) * 100)}%`,
            }}
          />
        </div>
      </div>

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
        <p className="rounded-2xl border border-border bg-surface p-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-foreground">
            Mis cosméticos
          </h2>
          <Link
            href="/tienda"
            className="text-sm font-semibold text-primary hover:text-primary/80"
          >
            Ir a la tienda →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cosmetics
            .filter((c) => c.owned)
            .map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/15 text-lg font-bold text-primary">
                  {c.imageUrl ? (
                    <img src={c.imageUrl} alt={c.name} className="h-full w-full object-cover" />
                  ) : (
                    c.name.charAt(0)
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-foreground">{c.name}</div>
                  <div className="text-xs text-muted">{TYPE_LABELS[c.type]}</div>
                </div>
                <div className="text-right">
                  {c.equipped ? (
                    <span className="inline-flex items-center gap-1 text-sm text-emerald-600">
                      <Check className="h-4 w-4" /> Equipado
                    </span>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => equip(c.id)}>
                      Equipar
                    </Button>
                  )}
                </div>
              </div>
            ))}
          {cosmetics.filter((c) => c.owned).length === 0 && (
            <p className="col-span-full rounded-2xl border border-border bg-surface p-8 text-center text-muted">
              Aún no tienes cosméticos.{" "}
              <Link href="/tienda" className="text-primary">
                Visita la tienda
              </Link>
              .
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }): React.ReactElement {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="font-display text-3xl font-bold text-foreground">{value}</div>
      <div className="mt-1 text-sm text-muted">{label}</div>
    </div>
  );
}
