"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { hexToRgba, rarityMeta, variantMeta } from "@/config/rarities";
import { useI18n } from "@/i18n/context";
import { cn } from "@/lib/utils";

interface CollectibleCardProps {
  name: string;
  code: string;
  rarityCode: string;
  color?: string | null;
  image?: string | null;
  variantCode?: string | null;
  className?: string;
  reveal?: boolean;
}

export function CollectibleCard({
  name,
  code,
  rarityCode,
  color,
  image,
  variantCode,
  className,
  reveal = true,
}: CollectibleCardProps): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const { locale } = useI18n();
  const meta = rarityMeta(rarityCode);
  const vMeta = variantMeta(variantCode ?? "NORMAL");
  const c = color ?? meta.color;
  const label = locale === "en" ? meta.labelEn : meta.label;
  const isFullArt = vMeta.fullArt;
  const isHolo = vMeta.holo;

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [14, -14]), { stiffness: 200, damping: 22 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-14, 14]), { stiffness: 200, damping: 22 });

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>): void {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  }
  function onMouseLeave(): void {
    mx.set(0.5);
    my.set(0.5);
  }

  // Border style per rarity
  const borderStyle: Record<string, string> = {
    matte: `linear-gradient(180deg, ${hexToRgba(c, 0.5)}, transparent 70%)`,
    foil: `linear-gradient(180deg, ${hexToRgba(c, 0.7)}, ${hexToRgba("#ffffff", 0.15)} 30%, transparent 70%)`,
    holo: `linear-gradient(180deg, ${hexToRgba(c, 0.9)}, ${hexToRgba(c, 0.4)} 40%, transparent 70%)`,
    cosmos: `linear-gradient(180deg, ${hexToRgba(c, 0.9)}, ${hexToRgba("#a855f7", 0.3)} 50%, transparent 70%)`,
    prismatic: `linear-gradient(180deg, #fbbf24 0%, #f472b6 25%, #22d3ee 50%, #a78bfa 75%, ${c} 100%)`,
    gold: `linear-gradient(180deg, #fbbf24, #d4af37 50%, #b8961e 100%)`,
  };

  const borderBg = borderStyle[meta.border] ?? borderStyle.matte;

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      initial={reveal ? { opacity: 0, y: 40, scale: 0.92 } : false}
      whileInView={reveal ? { opacity: 1, y: 0, scale: 1 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={cn("relative aspect-[3/4] w-full", className)}
    >
      {/* Outer border + glow */}
      <div
        className="absolute inset-0 rounded-2xl p-px"
        style={{
          background: borderBg,
          boxShadow: `0 0 40px ${hexToRgba(c, 0.35)}, 0 0 80px ${hexToRgba(c, 0.15)}, 0 24px 48px rgba(0,0,0,0.55)`,
          padding: meta.border === "prismatic" ? "1.5px" : "1px",
        }}
      >
        <div className={cn("relative h-full w-full overflow-hidden rounded-2xl", isFullArt ? "bg-[#0a0a0f]" : "bg-[#0d0818]")}>
          {/* Art */}
          {image ? (
            isFullArt ? (
              // Full Art: full bleed, no top/bottom bars, text over image
              <>
                <img src={image} alt={name} className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent opacity-60" />
              </>
            ) : (
              <>
                <img src={image} alt={name} className="absolute inset-0 h-full w-full object-cover" />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/70 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
              </>
            )
          ) : (
            <>
              <div
                className="absolute inset-0"
                style={{
                  background: isFullArt
                    ? `radial-gradient(130% 90% at 50% 20%, ${hexToRgba(c, 0.45)}, transparent 60%), linear-gradient(165deg, #1a1128 0%, #0b0714 100%)`
                    : `radial-gradient(120% 80% at 50% 18%, ${hexToRgba(c, 0.38)}, transparent 58%), radial-gradient(80% 60% at 50% 100%, ${hexToRgba(c, 0.12)}, transparent 60%), linear-gradient(165deg, #1a1128 0%, #0b0714 100%)`,
                }}
              />
              <div className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2">
                <div
                  className={cn("rounded-full blur-[1px]", isFullArt ? "h-28 w-28" : "h-24 w-24")}
                  style={{
                    background: `radial-gradient(circle at 35% 35%, #ffffff55, ${hexToRgba(c, 0.9)} 45%, ${hexToRgba(c, 0.15)} 75%)`,
                    boxShadow: `0 0 60px ${hexToRgba(c, 0.8)}`,
                  }}
                />
              </div>
            </>
          )}

          {/* Variant badge */}
          {vMeta.code !== "NORMAL" && (
            <div className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-white backdrop-blur">
              {vMeta.label}
            </div>
          )}

          {/* Code */}
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c }} />
            <span className="font-display text-[10px] font-medium tracking-widest text-white/80 [text-shadow:0_1px_2px_rgba(0,0,0,0.8)]">
              {code}
            </span>
            {isHolo && <span className="ml-1 rounded bg-white/20 px-1 py-0.5 text-[7px] font-bold tracking-widest text-white">HOLO</span>}
          </div>

          {/* Name + rarity */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 px-4 pb-4" style={{ transform: "translateZ(30px)" }}>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] [text-shadow:0_1px_2px_rgba(0,0,0,0.8)]" style={{ color: c }}>
              {label} {isHolo ? "• Holo" : ""} {isFullArt ? "• Full Art" : ""}
            </span>
            <span className="font-display text-xl font-bold leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
              {name}
            </span>
          </div>

          {/* Rarity effects */}
          {meta.animation === "shimmer" && !isHolo && (
            <div
              className="pointer-events-none absolute inset-0 animate-shimmer"
              style={{
                background: "linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.16) 48%, rgba(255,255,255,0.16) 52%, transparent 70%)",
                backgroundSize: "200% 100%",
              }}
            />
          )}
          {meta.animation === "glow" && (
            <div className="pointer-events-none absolute inset-0 animate-glow" style={{ boxShadow: `inset 0 0 60px ${hexToRgba(c, 0.25)}` }} />
          )}
          {meta.animation === "prismatic" && (
            <div
              className="pointer-events-none absolute inset-0 animate-shimmer opacity-50 mix-blend-overlay"
              style={{
                background: "linear-gradient(110deg, transparent 20%, #f472b6 35%, #22d3ee 50%, #fbbf24 65%, transparent 80%)",
                backgroundSize: "200% 100%",
              }}
            />
          )}
          {meta.animation === "ember" && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 animate-glow opacity-40" style={{ background: `radial-gradient(60% 40% at 50% 80%, ${hexToRgba(c, 0.4)}, transparent 70%)` }} />
              <div className="absolute bottom-0 left-1/2 h-20 w-20 -translate-x-1/2 rounded-full bg-gradient-to-t from-orange-500/20 to-transparent blur-xl animate-float" />
            </div>
          )}
          {meta.animation === "cosmos" && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 opacity-30" style={{ background: `radial-gradient(100% 100% at 30% 20%, ${hexToRgba(c, 0.3)}, transparent 50%), radial-gradient(80% 80% at 80% 80%, rgba(168,85,247,0.2), transparent 50%)` }} />
              <div className="absolute inset-0 animate-shimmer opacity-20" style={{ background: "linear-gradient(110deg, transparent 30%, rgba(168,85,247,0.25) 50%, transparent 70%)", backgroundSize: "200% 100%" }} />
            </div>
          )}

          {/* Holo foil overlay (variant) - always on HOLO variant, plus rarity shimmer */}
          {isHolo && (
            <>
              <div
                className="pointer-events-none absolute inset-0 animate-shimmer mix-blend-overlay opacity-40"
                style={{
                  background: "linear-gradient(105deg, transparent 10%, rgba(255,255,255,0.15) 20%, #ff00ff40 30%, #00ffff40 40%, #ffff0040 50%, #ff000040 60%, rgba(255,255,255,0.15) 70%, transparent 80%)",
                  backgroundSize: "250% 100%",
                }}
              />
              <div className="pointer-events-none absolute inset-0 opacity-20" style={{ background: `linear-gradient(0deg, transparent, ${hexToRgba(c, 0.15)}, transparent)` }} />
            </>
          )}

          {/* Full Art textured border */}
          {isFullArt && (
            <div className="pointer-events-none absolute inset-0 rounded-2xl" style={{ boxShadow: `inset 0 0 0 1px ${hexToRgba(c, 0.3)}, inset 0 0 30px ${hexToRgba(c, 0.15)}` }} />
          )}
        </div>
      </div>
    </motion.div>
  );
}
