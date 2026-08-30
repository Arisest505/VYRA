"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Package, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OpenPackDialog } from "@/components/pack/open-pack-dialog";
import { NotificationsBell } from "./notifications-bell";
import { initials, type AppUser } from "./types";
import type { ProfileData } from "@/lib/profile";

const SECTION_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/coleccion": "Catálogo",
  "/cards": "Carta",
  "/packs": "Sobres",
  "/missions": "Misiones",
  "/events": "Eventos",
  "/collection": "Colección",
  "/inventory": "Inventario",
  "/rankings": "Rankings",
  "/achievements": "Logros",
  "/lore": "Lore",
  "/profile": "Perfil",
  "/recompensas": "Recompensas",
  "/tienda": "Tienda",
  "/admin": "Admin",
};

interface OwnedPack {
  refId: string;
  name: string | null;
  quantity: number;
}

function useClock(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function Topbar({ user }: { user: AppUser | null }): React.ReactElement {
  const pathname = usePathname();
  const now = useClock();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [packs, setPacks] = useState<OwnedPack[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [opening, setOpening] = useState<OwnedPack | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const displayName = user?.username ?? "Visitante";

  const loadPacks = async (): Promise<void> => {
    const res = await fetch("/api/v1/inventory");
    if (res.ok) {
      const data = await res.json();
      setPacks((data.packs ?? []) as OwnedPack[]);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetch("/api/v1/profile")
      .then((r) => (r.ok ? (r.json() as Promise<ProfileData>) : null))
      .then((p) => {
        if (p) setProfile(p);
      })
      .catch(() => undefined);
    loadPacks();
  }, [user]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent): void {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const section = Object.keys(SECTION_TITLES).find((key) =>
    key === "/" ? pathname === "/" : pathname.startsWith(key),
  );

  const date = now?.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const time = now?.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const totalPacks = packs.reduce((s, p) => s + p.quantity, 0);
  const avatarSrc = profile?.equipment.avatar?.imageUrl ?? user?.image ?? null;

  return (
    <header className="flex flex-col gap-4 py-6 md:flex-row md:items-center">
      <div className="flex items-baseline gap-2 text-sm">
        <span className="font-semibold uppercase tracking-[0.25em] text-muted">
          {section ? SECTION_TITLES[section] : "VYRA"}
        </span>
        {user && (
          <>
            <span className="text-muted/60">/</span>
            <span className="font-semibold text-foreground">{displayName}</span>
          </>
        )}
      </div>

      <div className="relative mx-auto w-full max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="text"
          placeholder="Buscar cartas, sobres, criaturas…"
          className="glass h-11 w-full rounded-full pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted focus:ring-2 focus:ring-primary/40"
        />
      </div>

      <div className="flex items-center gap-3 md:justify-end">
        <div className="hidden text-right lg:block">
          <p className="text-xs font-medium text-muted">{date}</p>
          <p className="font-mono text-sm font-semibold tabular-nums text-foreground">
            {time ?? "--:--:--"}
          </p>
        </div>

        {user && (
          <div className="relative flex items-center gap-3" ref={menuRef}>
            <NotificationsBell />
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/70 ring-1 ring-border transition hover:bg-white"
              aria-label="Abrir sobres"
            >
              <Package className="h-5 w-5 text-primary" />
              {totalPacks > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                  {totalPacks}
                </span>
              )}
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-border bg-white shadow-xl">
                <p className="border-b border-border px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted">
                  Mis sobres
                </p>
                {packs.length === 0 ? (
                  <p className="px-4 py-4 text-sm text-muted">No tienes sobres.</p>
                ) : (
                  <div className="max-h-72 overflow-y-auto">
                    {packs.map((p) => (
                      <div
                        key={p.refId}
                        className="flex items-center gap-2 px-4 py-2.5 transition hover:bg-foreground/5"
                      >
                        <span className="flex-1 truncate text-sm font-medium text-foreground">
                          {p.name ?? "Sobre"}
                        </span>
                        <span className="text-xs text-muted">×{p.quantity}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            setOpening(p);
                          }}
                          className="rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-primary/90"
                        >
                          Abrir
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {user ? (
          <Link
            href="/profile"
            className="flex items-center gap-2 rounded-full bg-white/70 py-1 pl-1 pr-4 shadow-sm ring-1 ring-border transition hover:bg-white"
          >
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={user.username}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent to-primary text-xs font-bold text-[#072a26]">
                {initials(user.username)}
              </span>
            )}
            <span className="text-sm font-semibold text-foreground">{user.username}</span>
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Iniciar sesión
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="mint" size="sm">
                Registrarse
              </Button>
            </Link>
          </div>
        )}
      </div>

      {opening && (
        <OpenPackDialog
          packId={opening.refId}
          packName={opening.name ?? "Sobre"}
          onClose={() => {
            setOpening(null);
            loadPacks();
          }}
        />
      )}
    </header>
  );
}
