"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  CalendarDays,
  Flame,
  Gift,
  Megaphone,
  Target,
  type LucideIcon,
} from "lucide-react";
import type { NotificationItem, NotificationKind } from "@/lib/notifications";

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

export function NotificationsBell(): React.ReactElement {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function load(): Promise<void> {
      const res = await fetch("/api/v1/notifications").catch(() => null);
      if (!res || !res.ok) return;
      const data = (await res.json()) as NotificationItem[];
      if (active) setItems(data);
    }

    load();
    const id = setInterval(load, 60_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    function onClickOutside(e: MouseEvent): void {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const count = items.length;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/70 ring-1 ring-border transition hover:bg-white"
        aria-label="Notificaciones"
      >
        <Bell className="h-5 w-5 text-primary" />
        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-border bg-white shadow-xl">
          <p className="border-b border-border px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted">
            Notificaciones
          </p>
          {items.length === 0 ? (
            <p className="px-4 py-6 text-sm text-muted">No tienes novedades.</p>
          ) : (
            <div className="max-h-80 overflow-y-auto">
              {items.map((n) => {
                const Icon = KIND_ICON[n.kind];
                return (
                  <div
                    key={n.id}
                    className="flex items-start gap-3 px-4 py-3 transition hover:bg-foreground/5"
                  >
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${KIND_TINT[n.kind]}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {n.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted">
                        {n.body}
                      </p>
                      {n.href && (
                        <Link
                          href={n.href}
                          onClick={() => setOpen(false)}
                          className="mt-1 inline-block text-xs font-semibold text-primary hover:text-primary/80"
                        >
                          Ver detalle
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
