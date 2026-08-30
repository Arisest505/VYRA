"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, Search } from "lucide-react";
import { initials, type AppUser } from "@/components/app/types";
import { ADMIN_NAV } from "./admin-nav";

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
  const now = useClock();

  const active = ADMIN_NAV.flatMap((s) => s.items).find((item) =>
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  const title = active?.label ?? "Panel de administración";

  const time = now?.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-white/70 px-4 backdrop-blur-xl sm:px-6 lg:left-64">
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
          placeholder="Buscar en el panel…"
          className="h-9 w-full rounded-full bg-white pl-9 pr-4 text-sm text-foreground outline-none ring-1 ring-border transition placeholder:text-muted focus:ring-2 focus:ring-primary/40"
        />
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden font-mono text-sm font-semibold tabular-nums text-muted md:inline">
          {time ?? "--:--"}
        </span>
        <button
          type="button"
          aria-label="Notificaciones"
          className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-white hover:text-foreground"
        >
          <Bell className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 ring-1 ring-border">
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
