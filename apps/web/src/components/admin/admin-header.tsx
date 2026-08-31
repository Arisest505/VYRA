"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, Search } from "lucide-react";
import { initials, type AppUser } from "@/components/app/types";
import { ADMIN_NAV } from "./admin-nav";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useI18n } from "@/i18n/context";

function useClock(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function AdminHeader({ user }: { user: AppUser }): React.ReactElement {
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const now = useClock();

  const active = ADMIN_NAV.flatMap((s) => s.items).find((item) =>
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  const ADMIN_ITEM_KEY: Record<string, string> = {
    "/admin": "home",
    "/admin/usuarios": "users",
    "/admin/ordenes": "orders",
    "/admin/reportes": "reports",
    "/admin/estadisticas": "stats",
    "/admin/mensajes": "messages",
    "/admin/solicitudes": "requests",
    "/admin/contenido/misiones": "missions",
    "/admin/contenido/cartas": "cards",
    "/admin/contenido/variantes": "variants",
    "/admin/contenido/sobres": "packs",
    "/admin/contenido/criaturas": "creatures",
    "/admin/contenido/generaciones": "generations",
    "/admin/contenido/colecciones": "collections",
    "/admin/contenido/rarezas": "rarities",
    "/admin/contenido/biomas": "biomes",
    "/admin/contenido/especies": "species",
    "/admin/contenido/nucleos": "cores",
    "/admin/contenido/eventos": "events",
    "/admin/contenido/preguntas": "questions",
    "/admin/contenido/cosmeticos": "cosmetics",
    "/admin/contenido/bordes": "borders",
    "/admin/contenido/lore": "lore",
    "/admin/contenido/recompensas": "rewards",
    "/admin/configuracion": "settings",
    "/admin/permisos": "permissions",
    "/admin/logs": "logs",
    "/admin/base-de-datos": "database",
  };
  const title = active ? ((t.admin.items as Record<string,string>)[ADMIN_ITEM_KEY[active.href] ?? ""] ?? active.label) : t.admin.header.fallback;

  const time = now?.toLocaleTimeString(locale === "es" ? "es-ES" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-surface/70 px-4 backdrop-blur-xl sm:px-6 lg:left-64 dark:bg-[#14141f]/70">
      <div className="flex items-center gap-3">
        <span
          className="h-8 w-1 rounded-full"
          style={{ backgroundColor: active?.color ?? "#0d9488" }}
        />
        <h1 className="font-display text-lg font-bold text-foreground">{title}</h1>
      </div>

      <div className="relative ml-auto hidden w-full max-w-xs md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="text"
          placeholder={t.admin.header.search}
          className="h-9 w-full rounded-full bg-surface border border-border pl-9 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted focus:ring-2 focus:ring-primary/40 dark:bg-white/[0.06] dark:border-white/10"
        />
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle variant="ghost" />
        <LanguageSwitcher variant="ghost" />
        <span className="hidden font-mono text-sm font-semibold tabular-nums text-muted md:inline">
          {time ?? "--:--"}
        </span>
        <button
          type="button"
          aria-label={t.admin.header.notifications}
          className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-white hover:text-foreground dark:hover:bg-white/10"
        >
          <Bell className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2 rounded-full bg-surface border border-border py-1 pl-1 pr-3 dark:bg-white/[0.06] dark:border-white/10">
          {user.image ? (
            <img
              src={user.image}
              alt={user.username}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent to-primary text-xs font-bold text-[#072a26]">
              {initials(user.username)}
            </span>
          )}
          <span className="hidden text-sm font-semibold text-foreground sm:inline">
            {user.username}
          </span>
        </div>
      </div>
    </header>
  );
}
