"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Flame,
  Gift,
  Megaphone,
  Target,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NotificationItem, NotificationKind } from "@/lib/notifications";

interface Notice {
  id: string;
  icon: LucideIcon;
  tint: string;
  title: string;
  body: string;
  href: string | null;
}

const KIND_ICON: Record<NotificationKind, LucideIcon> = {
  MESSAGE: Megaphone,
  EVENT: CalendarDays,
  MISSION: Target,
  DAILY_PACK: Gift,
  STREAK: Flame,
};

const KIND_TINT: Record<NotificationKind, string> = {
  MESSAGE: "bg-red-500/10 text-red-500",
  EVENT: "bg-amber-500/10 text-amber-600",
  MISSION: "bg-violet-500/10 text-violet-600",
  DAILY_PACK: "bg-primary/10 text-primary",
  STREAK: "bg-orange-500/10 text-orange-600",
};

export function Notifications({ authed }: { authed: boolean }): React.ReactElement {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authed) {
      setLoading(false);
      return;
    }
    let active = true;

    async function load(): Promise<void> {
      const res = await fetch("/api/v1/notifications").catch(() => null);
      if (!res || !res.ok) {
        if (active) setLoading(false);
        return;
      }
      const data = (await res.json()) as NotificationItem[];
      if (active) {
        setNotices(
          data.map((n) => ({
            id: n.id,
            icon: KIND_ICON[n.kind],
            tint: KIND_TINT[n.kind],
            title: n.title,
            body: n.body,
            href: n.href,
          })),
        );
        setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [authed]);

  function dismiss(id: string): void {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <section className="glass-card rounded-[2rem] p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.25em] text-foreground">
          Notificaciones
        </h2>
        <span className="rounded-full bg-accent/30 px-2.5 py-0.5 text-xs font-bold text-[#072a26]">
          {notices.length}
        </span>
      </div>

      {!authed ? (
        <p className="mt-5 rounded-2xl bg-white/60 p-6 text-center text-sm text-muted">
          Inicia sesión para ver tus novedades.
        </p>
      ) : loading ? (
        <p className="mt-5 rounded-2xl bg-white/60 p-6 text-center text-sm text-muted">
          Cargando…
        </p>
      ) : notices.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-white/60 p-6 text-center text-sm text-muted">
          No hay novedades por ahora.
        </p>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {notices.map((notice) => {
            const Icon = notice.icon;
            return (
              <div
                key={notice.id}
                className="group relative flex gap-3 rounded-2xl bg-white/70 p-3 ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(35,38,58,0.08)]"
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    notice.tint,
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1 pr-6">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {notice.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted">{notice.body}</p>
                  {notice.href && (
                    <Link
                      href={notice.href}
                      className="mt-1 inline-block text-xs font-semibold text-primary hover:text-primary/80"
                    >
                      Ver detalle
                    </Link>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(notice.id)}
                  aria-label="Descartar notificación"
                  className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full text-muted opacity-0 transition hover:bg-foreground/5 hover:text-foreground group-hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
