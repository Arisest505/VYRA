"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, ShoppingBag, Trophy, X } from "lucide-react";
import { useToast } from "@/components/dashboard/toast";
import type { CosmeticItem } from "@/lib/profile";
import { AvatarFrame } from "./avatar-frame";
import { AnimatedTitle } from "./animated-title";
import { CosmeticMedia } from "./cosmetic-media";
import { ProfilePreview, type ProfilePreviewData } from "./profile-preview";

const CATEGORIES = [
  { type: "FRAME", label: "Marcos de Perfil" },
  { type: "BACKGROUND", label: "Fondos / Mini-banners" },
  { type: "TITLE", label: "Títulos Animados" },
  { type: "AVATAR", label: "Fotos de Perfil" },
  { type: "ICON", label: "Iconos" },
  { type: "BADGE", label: "Insignias" },
];

export function CosmeticShop(): React.ReactElement {
  const [cosmetics, setCosmetics] = useState<CosmeticItem[]>([]);
  const [points, setPoints] = useState<number | null>(null);
  const [username, setUsername] = useState<string>("Coleccionista");
  const [preview, setPreview] = useState<CosmeticItem | null>(null);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    const [c, b, p] = await Promise.all([
      fetch("/api/v1/cosmetics").then((r) => r.json()),
      fetch("/api/v1/economy/balance").then((r) => r.json()),
      fetch("/api/v1/profile").then((r) => r.json()),
    ]);
    setCosmetics(c as CosmeticItem[]);
    setPoints((b as { points: number }).points);
    setUsername((p as { username: string | null }).username ?? "Coleccionista");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function buy(item: CosmeticItem): Promise<void> {
    const res = await fetch(`/api/v1/cosmetics/${item.id}/buy`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      showToast({ title: "Cosmético adquirido", subtitle: item.name });
      load();
    } else {
      showToast({ title: "No se pudo comprar", subtitle: data.message ?? "Puntos insuficientes" });
    }
  }

  async function equip(item: CosmeticItem): Promise<void> {
    const res = await fetch(`/api/v1/cosmetics/${item.id}/equip`, { method: "POST" });
    if (res.ok) {
      showToast({ title: "Cosmético equipado", subtitle: item.name });
      load();
    }
  }

  const equipped = (type: string): CosmeticItem | undefined =>
    cosmetics.find((c) => c.type === type && c.equipped);

  const previewData: ProfilePreviewData = {
    username,
    avatar: equipped("AVATAR")?.imageUrl,
    frame: equipped("FRAME")?.imageUrl,
    background: equipped("BACKGROUND")?.imageUrl,
    titleText: equipped("TITLE")?.name ?? null,
    titleEffect: equipped("TITLE")?.animation ?? null,
  };

  function appliedPreview(item: CosmeticItem): ProfilePreviewData {
    const next = { ...previewData };
    if (item.type === "AVATAR") next.avatar = item.imageUrl;
    if (item.type === "FRAME") next.frame = item.imageUrl;
    if (item.type === "BACKGROUND") next.background = item.imageUrl;
    if (item.type === "TITLE") {
      next.titleText = item.name;
      next.titleEffect = item.animation;
    }
    return next;
  }

  return (
    <div className="rounded-3xl bg-[#0b0e1a] px-4 pb-20 pt-8 text-white shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1b2838] via-[#16213b] to-[#0f172a] px-8 py-10">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#d4af37]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-[#0d9488]/10 blur-3xl" />
          <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="font-display text-3xl font-black md:text-4xl">
                Tienda de Cosméticos
              </h1>
              <p className="mt-2 max-w-xl text-sm text-white/60">
                Personaliza tu perfil con marcos, fondos y títulos animados.
                Canjea tus puntos ganados en misiones y eventos.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-[#d4af37]/15 px-4 py-3">
              <Trophy className="h-5 w-5 text-[#fcd34d]" />
              <span className="font-display text-2xl font-black tabular-nums text-[#fcd34d]">
                {points ?? "…"}
              </span>
              <span className="text-sm text-[#fcd34d]/70">pts</span>
            </div>
          </div>
        </div>

        {CATEGORIES.map((category) => {
          const items = cosmetics.filter((c) => c.type === category.type);
          if (items.length === 0) return null;
          return (
            <CarouselRow key={category.type} title={category.label}>
              {items.map((item) => (
                <ShopCard
                  key={item.id}
                  item={item}
                  onPreview={() => setPreview(item)}
                  onBuy={() => buy(item)}
                  onEquip={() => equip(item)}
                />
              ))}
            </CarouselRow>
          );
        })}
      </div>

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur">
          <div className="relative w-full max-w-md rounded-2xl bg-[#0e1526] p-6 ring-1 ring-white/10">
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-display text-lg font-bold">Vista previa</h3>
            <p className="mb-4 text-sm text-white/50">
              Así se vería en tu perfil.
            </p>
            <ProfilePreview data={appliedPreview(preview)} />
          </div>
        </div>
      )}
    </div>
  );
}

function CarouselRow({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);

  function scroll(dir: number): void {
    ref.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  }

  return (
    <section className="mt-10">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => scroll(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/70 transition hover:bg-white/20 hover:text-white"
            aria-label="Anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/70 transition hover:bg-white/20 hover:text-white"
            aria-label="Siguiente"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={ref}
        className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]"
      >
        {children}
      </div>
    </section>
  );
}

function ShopCard({
  item,
  onPreview,
  onBuy,
  onEquip,
}: {
  item: CosmeticItem;
  onPreview: () => void;
  onBuy: () => void;
  onEquip: () => void;
}): React.ReactElement {
  return (
    <div className="flex w-56 shrink-0 flex-col overflow-hidden rounded-xl bg-[#16213b] ring-1 ring-white/10 transition hover:-translate-y-1 hover:ring-[#d4af37]/40">
      <div className="flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-[#1b2838] to-[#0f172a]">
        <CardPreview item={item} />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="truncate text-sm font-semibold">{item.name}</p>
        <div className="mt-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onPreview}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/70 transition hover:bg-white/20 hover:text-white"
            title="Previsualizar"
            aria-label="Previsualizar"
          >
            <Eye className="h-4 w-4" />
          </button>
          {item.equipped ? (
            <span className="flex h-8 flex-1 items-center justify-center rounded-lg bg-emerald-500/20 text-xs font-bold text-emerald-400">
              Equipado
            </span>
          ) : item.owned ? (
            <button
              type="button"
              onClick={onEquip}
              className="flex h-8 flex-1 items-center justify-center rounded-lg bg-[#0d9488] text-xs font-bold text-white transition hover:bg-[#0b7c74]"
            >
              Equipar
            </button>
          ) : (
            <button
              type="button"
              onClick={onBuy}
              className="flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-[#d4af37] text-xs font-bold text-[#1b1500] transition hover:bg-[#e0bc4e]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {item.pricePoints ?? 0}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CardPreview({ item }: { item: CosmeticItem }): React.ReactElement {
  if (item.type === "TITLE") {
    return (
      <AnimatedTitle
        text={item.name}
        effect={item.animation}
        className="px-3 text-center font-display text-xl font-black"
      />
    );
  }
  if (item.type === "FRAME") {
    return (
      <div className="relative h-28 w-28">
        <AvatarFrame avatar={null} frame={item.imageUrl} name="V" size={112} />
      </div>
    );
  }
  if (item.type === "BACKGROUND") {
    return (
      <div className="h-24 w-full overflow-hidden">
        <CosmeticMedia src={item.imageUrl} alt={item.name} className="h-full w-full" />
      </div>
    );
  }
  if (item.type === "AVATAR") {
    return (
      <div className="relative h-28 w-28 overflow-hidden rounded-xl ring-1 ring-white/20">
        <CosmeticMedia src={item.imageUrl} alt={item.name} className="h-full w-full" />
      </div>
    );
  }
  return (
    <div className="relative h-20 w-20 overflow-hidden rounded-lg ring-1 ring-white/20">
      <CosmeticMedia src={item.imageUrl} alt={item.name} className="h-full w-full" />
    </div>
  );
}
