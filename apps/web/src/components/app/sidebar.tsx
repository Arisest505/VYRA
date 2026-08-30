"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Box,
  CalendarDays,
  Gift,
  Home,
  Layers,
  LayoutGrid,
  LogOut,
  Package,
  Shield,
  ShoppingCart,
  Target,
  Trophy,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VyraLogo } from "@/components/profile/vyra-logo";
import { ProfilePreview, type ProfilePreviewData } from "@/components/profile/profile-preview";
import { LevelBorderWrap } from "@/components/profile/level-border";
import { initials, isAdminRole, type AppUser } from "./types";
import type { ProfileData } from "@/lib/profile";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  auth?: boolean;
  admin?: boolean;
}

const NAV: NavItem[] = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/coleccion", label: "Catálogo", icon: LayoutGrid },
  { href: "/packs", label: "Sobres", icon: Package, auth: true },
  { href: "/missions", label: "Misiones", icon: Target, auth: true },
  { href: "/events", label: "Eventos", icon: CalendarDays, auth: true },
  { href: "/collection", label: "Colección", icon: Layers, auth: true },
  { href: "/inventory", label: "Inventario", icon: Box, auth: true },
  { href: "/rankings", label: "Rankings", icon: Trophy },
  { href: "/achievements", label: "Logros", icon: Award, auth: true },
  { href: "/recompensas", label: "Recompensas", icon: Gift, auth: true },
  { href: "/tienda", label: "Tienda", icon: ShoppingCart, auth: true },
  { href: "/lore", label: "Lore", icon: BookOpen },
  { href: "/profile", label: "Perfil", icon: UserRound, auth: true },
  { href: "/admin", label: "Admin", icon: Shield, admin: true },
];

export function Sidebar({ user }: { user: AppUser | null }): React.ReactElement {
  const pathname = usePathname();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const isAdmin = user ? isAdminRole(user.role) : false;

  useEffect(() => {
    if (!user) return;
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
  }, [user]);

  const items = NAV.filter((item) => {
    if (item.admin) return isAdmin;
    if (item.auth) return Boolean(user);
    return true;
  });

  const vyraColor = profile?.vyraColor ?? "#0d9488";
  const avatarSrc = profile?.equipment.avatar?.imageUrl ?? user?.image ?? null;

  const previewData: ProfilePreviewData | null = profile
    ? {
        username: profile.username ?? user?.username ?? "Coleccionista",
        avatar: profile.equipment.avatar?.imageUrl ?? profile.image,
        frame: profile.equipment.frame?.imageUrl,
        background: profile.equipment.background?.imageUrl,
        titleText: profile.equipment.title?.name ?? null,
        titleEffect: profile.equipment.title?.animation ?? null,
        level: profile.level,
        points: profile.points,
        levelBorder: profile.levelBorder?.imageUrl ?? null,
      }
    : null;

  return (
    <aside className="glass fixed left-4 top-1/2 z-40 hidden w-20 -translate-y-1/2 flex-col items-center gap-4 rounded-[2rem] py-5 lg:flex">
      <div className="group relative flex flex-col items-center gap-2">
        <button
          type="button"
          title={user ? user.username : "Visitante"}
          aria-label={user ? `Perfil de ${user.username}` : "Sin sesión"}
          className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-accent to-primary text-sm font-bold text-[#072a26] shadow-[0_6px_18px_rgba(13,148,136,0.35)]"
        >
          {avatarSrc ? (
            <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
          ) : (
            <span>{user ? initials(user.username) : "VY"}</span>
          )}
          <VyraLogo
            color={vyraColor}
            className="absolute -bottom-1.5 -right-1.5 h-6 w-6 drop-shadow"
          />
        </button>

        {profile && (
          <LevelBorderWrap border={profile.levelBorder?.imageUrl}>
            <div className="flex flex-col items-center rounded-lg bg-white/85 px-2 py-1 text-center shadow-sm">
              <span className="text-[10px] font-bold leading-none text-foreground">
                Nv {profile.level}
              </span>
              <span className="mt-0.5 text-[10px] font-semibold leading-none text-[#b8961e]">
                {profile.points.toLocaleString()} pts
              </span>
            </div>
          </LevelBorderWrap>
        )}

        {profile && (
          <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-4 w-64 -translate-y-1/2 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
            <ProfilePreview data={previewData!} compact />
          </div>
        )}
      </div>

      <div className="h-px w-9 bg-border" />

      <nav className="flex max-h-[52vh] flex-col gap-1.5 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-label={item.label}
              className={cn(
                "group relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all",
                active
                  ? "bg-accent text-[#072a26] shadow-[0_6px_16px_rgba(130,233,222,0.5)]"
                  : "text-muted hover:bg-white/70 hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              {active && (
                <span className="absolute -left-4 h-5 w-1 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-2">
        <div className="h-px w-9 bg-border" />
        {user ? (
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-muted transition-all hover:bg-red-500/10 hover:text-red-500"
          >
            <LogOut className="h-5 w-5" />
          </button>
        ) : (
          <Link
            href="/login"
            title="Iniciar sesión"
            aria-label="Iniciar sesión"
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-muted transition-all hover:bg-primary/10 hover:text-primary"
          >
            <UserRound className="h-5 w-5" />
          </Link>
        )}
      </div>
    </aside>
  );
}
