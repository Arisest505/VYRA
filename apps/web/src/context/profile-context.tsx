"use client";

import { createContext, useContext, useCallback, useEffect, useState, type ReactNode } from "react";
import type { CosmeticItem, ProfileData } from "@/lib/profile";

interface ProfileContextValue {
  profile: ProfileData | null;
  cosmetics: CosmeticItem[];
  points: number | null;
  loading: boolean;
  refresh: () => Promise<void>;
  equip: (item: CosmeticItem) => Promise<void>;
  buy: (item: CosmeticItem) => Promise<boolean>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [cosmetics, setCosmetics] = useState<CosmeticItem[]>([]);
  const [points, setPoints] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [c, b, p] = await Promise.all([
        fetch("/api/v1/cosmetics").then((r) => (r.ok ? r.json() : [])),
        fetch("/api/v1/economy/balance").then((r) => (r.ok ? r.json() : { points: 0 })),
        fetch("/api/v1/profile").then((r) => (r.ok ? r.json() : null)),
      ]);
      setCosmetics(c as CosmeticItem[]);
      setPoints((b as { points: number }).points ?? null);
      setProfile(p as ProfileData | null);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    // listen for external refresh events (e.g., from other tabs or manual)
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);

  const equip = useCallback(async (item: CosmeticItem) => {
    // optimistic update: mark this item as equipped, unequip others of same type
    const prevCosmetics = cosmetics;
    const prevProfile = profile;

    setCosmetics((prev) =>
      prev.map((c) => {
        if (c.type !== item.type) return c;
        if (c.id === item.id) return { ...c, equipped: true };
        return { ...c, equipped: false };
      }),
    );
    // also update profile.equipment optimistically for instant preview in sidebar/topbar
    if (profile) {
      const keyMap: Record<string, keyof ProfileData["equipment"]> = {
        AVATAR: "avatar",
        FRAME: "frame",
        BACKGROUND: "background",
        ICON: "icon",
        BADGE: "badge",
        TITLE: "title",
      };
      const eqKey = keyMap[item.type];
      if (eqKey) {
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                equipment: { ...prev.equipment, [eqKey]: item } as ProfileData["equipment"],
              }
            : prev,
        );
      }
    }

    try {
      const res = await fetch(`/api/v1/cosmetics/${item.id}/equip`, { method: "POST" });
      if (!res.ok) throw new Error("equip failed");
      // confirm with server data (no flicker, just ensure consistency)
      refresh();
      // notify other components via custom event
      window.dispatchEvent(new CustomEvent("vyra:profile-updated"));
    } catch {
      // revert on error
      setCosmetics(prevCosmetics);
      setProfile(prevProfile);
      throw new Error("No se pudo equipar");
    }
  }, [cosmetics, profile, refresh]);

  const buy = useCallback(async (item: CosmeticItem): Promise<boolean> => {
    const res = await fetch(`/api/v1/cosmetics/${item.id}/buy`, { method: "POST" });
    if (res.ok) {
      await refresh();
      window.dispatchEvent(new CustomEvent("vyra:profile-updated"));
      return true;
    }
    return false;
  }, [refresh]);

  // also listen for global profile update events to refresh
  useEffect(() => {
    const handler = () => refresh();
    window.addEventListener("vyra:profile-updated", handler);
    return () => window.removeEventListener("vyra:profile-updated", handler);
  }, [refresh]);

  return (
    <ProfileContext.Provider value={{ profile, cosmetics, points, loading, refresh, equip, buy }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}
