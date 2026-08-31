"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { ArrowLeft, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ProfilePreview, type ProfilePreviewData } from "@/components/profile/profile-preview";
import type { ProfileData } from "@/lib/profile";
import { ADMIN_NAV } from "./admin-nav";
import { useI18n } from "@/i18n/context";
import type { AppUser } from "@/components/app/types";

const ADMIN_TITLE_KEY: Record<string, string> = {
  General: "general",
  Contenido: "content",
  Administración: "administration",
};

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

export function AdminSidebar({ user }: { user: AppUser }): React.ReactElement {
  const pathname = usePathname();
  const { t } = useI18n();
  const [profile, setProfile] = useState<ProfileData | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/profile")
      .then((r) => (r.ok ? (r.json() as Promise<ProfileData>) : null))
      .then((p) => {
        if (active) setProfile(p);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const isActive = (href: string): boolean =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(`${href}/`);

  const previewData: ProfilePreviewData | null = profile
    ? {
        username: profile.username ?? user.username,
        avatar: profile.equipment.avatar?.imageUrl ?? profile.image,
        frame: profile.equipment.frame?.imageUrl,
        background: profile.equipment.background?.imageUrl,
        titleText: profile.equipment.title?.name ?? null,
        titleEffect: profile.equipment.title?.animation ?? null,
        level: profile.level,
        points: profile.points,
        levelBorder: profile.levelBorder?.imageUrl ?? null,
        borderColor: profile.vyraColor,
      }
    : null;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-[#14141f]/80 lg:flex">
      <div className="flex h-16 items-center gap-3 border-b border-border px-6 dark:border-white/10">
        <span className="font-display text-xl font-bold text-gradient">VYRA</span>
        <span className="rounded-full bg-[#d4af37]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#b8961e]">
          {t.admin.sidebar.adminBadge}
        </span>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6">
        {ADMIN_NAV.map((section) => {
          const titleKey = ADMIN_TITLE_KEY[section.title] ?? section.title.toLowerCase();
          const title = (t.admin.titles as Record<string, string>)[titleKey] ?? section.title;
          return (
          <div key={section.title}>
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
              {title}
            </p>
            <div className="flex flex-col gap-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                const itemKey = ADMIN_ITEM_KEY[item.href] ?? item.label.toLowerCase();
                const label = (t.admin.items as Record<string, string>)[itemKey] ?? item.label;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                      active
                        ? "bg-white shadow-[0_4px_16px_rgba(35,38,58,0.08)] ring-1 ring-border dark:bg-white/[0.06] dark:shadow-none dark:ring-white/10 dark:text-white"
                        : "text-muted hover:bg-black/[0.04] hover:text-foreground dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white",
                    )}
                    style={active ? { color: item.color } : undefined}
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-105"
                      style={{
                        color: item.color,
                        backgroundColor: `${item.color}1f`,
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className={cn("truncate", active ? "font-semibold" : "")}>
                      {label}
                    </span>
                    {active && (
                      <span
                        className="ml-auto h-5 w-1 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
          );
        })}
      </nav>

      <div className="border-t border-border p-3 dark:border-white/10">
        {previewData && (
          <div className="mb-2">
            <ProfilePreview data={previewData} compact />
          </div>
        )}

        <div className="flex flex-col gap-1">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted transition hover:bg-black/[0.04] hover:text-foreground dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.admin.sidebar.backToApp}
          </Link>
          <Button
            variant="destructive"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="w-full justify-start gap-3 shadow-[0_4px_12px_rgba(239,68,68,0.2)] hover:shadow-[0_8px_20px_rgba(239,68,68,0.3)]"
          >
            <LogOut className="h-4 w-4" />
            {t.admin.sidebar.logout}
          </Button>
        </div>
      </div>
    </aside>
  );
}
