"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { hexToRgba, rarityMeta } from "@/config/rarities";
import { cn } from "@/lib/utils";

interface CollectibleCardProps {
  name: string;
  code: string;
  rarityCode: string;
  color?: string | null;
  image?: string | null;
  className?: string;
  reveal?: boolean;
}

export function CollectibleCard({
  name,
  code,
  rarityCode,
  color,
  image,
  className,
  reveal = true,
}: CollectibleCardProps): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const meta = rarityMeta(rarityCode);
  const c = color ?? meta.color;

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [14, -14]), {
    stiffness: 200,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-14, 14]), {
    stiffness: 200,
    damping: 22,
  });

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
      <div
        className="absolute inset-0 rounded-2xl p-px"
        style={{
          background: `linear-gradient(180deg, ${hexToRgba(c, 0.7)}, transparent 60%)`,
          boxShadow: `0 0 50px ${hexToRgba(c, 0.35)}, 0 24px 48px rgba(0,0,0,0.55)`,
        }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#0d0818]">
          {image ? (
            <>
              <img
                src={image}
                alt={name}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/70 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
            </>
          ) : (
            <>
              {/* Art */}
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(120% 80% at 50% 18%, ${hexToRgba(c, 0.38)}, transparent 58%), radial-gradient(80% 60% at 50% 100%, ${hexToRgba(c, 0.12)}, transparent 60%), linear-gradient(165deg, #1a1128 0%, #0b0714 100%)`,
                }}
              />

              {/* Core orb */}
              <div className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2">
                <div
                  className="h-24 w-24 rounded-full blur-[1px]"
                  style={{
                    background: `radial-gradient(circle at 35% 35%, #ffffff55, ${hexToRgba(c, 0.9)} 45%, ${hexToRgba(c, 0.15)} 75%)`,
                    boxShadow: `0 0 60px ${hexToRgba(c, 0.8)}`,
                  }}
                />
              </div>
            </>
          )}

          {/* Code */}
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: c }}
            />
            <span className="font-display text-[10px] font-medium tracking-widest text-white/80 [text-shadow:0_1px_2px_rgba(0,0,0,0.8)]">
              {code}
            </span>
          </div>

          {/* Creature name */}
          <div
            className="absolute inset-x-0 bottom-0 flex flex-col gap-1 px-4 pb-4"
            style={{ transform: "translateZ(30px)" }}
          >
            <span
              className="text-[10px] font-bold uppercase tracking-[0.2em] [text-shadow:0_1px_2px_rgba(0,0,0,0.8)]"
              style={{ color: c }}
            >
              {meta.label}
            </span>
            <span className="font-display text-xl font-bold leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
              {name}
            </span>
          </div>

          {/* Holo shimmer */}
          {meta.animation === "shimmer" && (
            <div
              className="pointer-events-none absolute inset-0 animate-shimmer"
              style={{
                background:
                  "linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.16) 48%, rgba(255,255,255,0.16) 52%, transparent 70%)",
                backgroundSize: "200% 100%",
              }}
            />
          )}

          {/* Prismatic */}
          {meta.animation === "prismatic" && (
            <div
              className="pointer-events-none absolute inset-0 animate-shimmer opacity-40 mix-blend-overlay"
              style={{
                background:
                  "linear-gradient(110deg, transparent 20%, #f472b6 35%, #22d3ee 50%, #fbbf24 65%, transparent 80%)",
                backgroundSize: "200% 100%",
              }}
            />
          )}

          {/* Glow pulse */}
          {meta.animation === "glow" && (
            <div
              className="pointer-events-none absolute inset-0 animate-glow"
              style={{
                boxShadow: `inset 0 0 60px ${hexToRgba(c, 0.25)}`,
              }}
            />
          )}
        </div>
      </div>
    </motion.div>
  );
}
