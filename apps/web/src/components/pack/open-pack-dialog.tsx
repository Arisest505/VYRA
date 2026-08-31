"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Package, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollectibleCard } from "@/components/card/collectible-card";
import { VyraLogo } from "@/components/profile/vyra-logo";
import { rarityMeta } from "@/config/rarities";
import { useToast } from "@/components/dashboard/toast";
import type { DropCard } from "@/lib/packs";

type Phase = "idle" | "bursting" | "revealing" | "summary";
type RarityLevel = "common" | "rare" | "epic" | "legendary";

function rarityLevel(code: string): RarityLevel {
  if (code === "U") return "legendary";
  if (code === "ER" || code === "MR") return "epic";
  if (code === "R" || code === "PC") return "rare";
  return "common";
}

export function OpenPackDialog({
  packId,
  packName,
  onClose,
}: {
  packId: string;
  packName: string;
  onClose: () => void;
}): React.ReactElement {
  const [phase, setPhase] = useState<Phase>("idle");
  const [packImage, setPackImage] = useState<string | null>(null);
  const [packCollection, setPackCollection] = useState<string | null>(null);
  const [packDesc, setPackDesc] = useState<string | null>(null);
  const [cards, setCards] = useState<DropCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetch(`/api/v1/packs/${packId}?lang=${localStorage.getItem("vyra-locale") ?? "en"}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((p: { imageUrl?: string | null; name?: string; description?: string | null; collection?: { name?: string | null } | null } | null) => {
        if (p) {
          setPackImage(p.imageUrl ?? null);
          setPackCollection(p.collection?.name ?? null);
          setPackDesc(p.description ?? null);
        }
      })
      .catch(() => undefined);
  }, [packId]);

  async function open(): Promise<void> {
    setPhase("bursting");
    setError(null);
    try {
      const res = await fetch(`/api/v1/packs/${packId}/open`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idempotencyKey: crypto.randomUUID() }),
      });
      const data = await res.json();
      if (!res.ok || !data.results || data.results.length === 0) {
        setError(data.message ?? "No se pudo abrir el sobre.");
        setPhase("idle");
        return;
      }
      const results = data.results as DropCard[];
      setCards(results);
      setRevealed(results.map(() => false));
      setCurrentIndex(0);
      setTimeout(() => setPhase("revealing"), 850);
    } catch {
      setError("No se pudo abrir el sobre.");
      setPhase("idle");
    }
  }

  function flipCurrent(): void {
    setRevealed((prev) => {
      const next = [...prev];
      next[currentIndex] = true;
      return next;
    });
  }

  function goNext(): void {
    if (currentIndex >= cards.length - 1) {
      setTimeout(() => setPhase("summary"), 300);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }

  const currentCard = cards[currentIndex];
  const meta = currentCard ? rarityMeta(currentCard.rarity.code) : null;
  const level = currentCard ? rarityLevel(currentCard.rarity.code) : "common";
  const highRarity = level === "epic" || level === "legendary";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black/80 backdrop-blur-[16px]"
    >
      <AuraBackground />

      {/* subtle vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

      {phase === "idle" && (
        <div className="relative flex flex-col items-center gap-8 px-4">
          {/* Pack card - landing style but with real pack */}
          <motion.button
            type="button"
            onClick={open}
            whileHover={{ scale: 1.04, rotate: 1 }}
            whileTap={{ scale: 0.96 }}
            className="group relative flex h-[420px] w-[300px] flex-col items-center justify-between overflow-hidden rounded-[1.5rem] border border-white/15 bg-gradient-to-br from-violet-600/40 via-fuchsia-500/30 to-cyan-500/30 p-6 shadow-[0_0_80px_rgba(139,92,246,0.4),0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* pack image or fallback */}
            {packImage ? (
              <div className="absolute inset-0">
                <img src={packImage} alt={packName} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 to-cyan-500/20 mix-blend-overlay" />
              </div>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#1b2838] via-[#16213b] to-[#0f172a]" />
            )}
            {/* shimmer on pack */}
            <div className="pointer-events-none absolute inset-0 animate-shimmer opacity-30" style={{ background: "linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.12) 50%, transparent 70%)", backgroundSize: "200% 100%" }} />

            <div className="relative z-10 flex w-full items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
              <span className="rounded-full border border-white/20 bg-black/30 px-2 py-1 backdrop-blur">VYRA</span>
              {packCollection && <span className="rounded-full bg-white/15 px-2 py-1 backdrop-blur">{packCollection}</span>}
            </div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 flex flex-col items-center gap-3"
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10 backdrop-blur border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
                <Package className="h-10 w-10 text-white/90" />
              </div>
              <div className="text-center">
                <p className="font-display text-xl font-black text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">{packName}</p>
                {packDesc && <p className="mt-1 max-w-[220px] text-xs leading-relaxed text-white/70 line-clamp-2">{packDesc}</p>}
              </div>
            </motion.div>

            <div className="relative z-10 flex flex-col items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-black text-[#1a103a] shadow-[0_8px_24px_rgba(0,0,0,0.3)] group-hover:bg-white group-hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)] transition-all">
                <Sparkles className="h-4 w-4 text-violet-600" />
                Clic para abrir
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">5 cartas • Efectos por rareza</span>
            </div>
          </motion.button>

          <div className="text-center">
            <p className="font-display text-2xl font-black text-white drop-shadow">{packName}</p>
            <p className="mt-1 text-sm text-white/60">{packCollection ? `Colección ${packCollection} • Como en el landing` : "Como en el landing — desliza y revela"}</p>
          </div>
          {error && <p className="rounded-xl bg-red-500/15 border border-red-500/30 px-4 py-2 text-sm text-red-300">{error}</p>}
        </div>
      )}

      {phase === "bursting" && (
        <div className="relative flex h-[420px] w-[300px] items-center justify-center">
          <motion.div
            initial={{ scale: 1, rotate: 0, opacity: 1 }}
            animate={{ scale: [1, 1.08, 0.9, 1.15, 0], rotate: [0, -6, 6, -8, 0], opacity: [1, 1, 1, 1, 0] }}
            transition={{ duration: 0.7, ease: "easeIn" }}
            className="flex h-full w-full items-center justify-center overflow-hidden rounded-[1.5rem] border border-white/10"
            style={{ background: "linear-gradient(135deg, #1b2838 0%, #0f172a 100%)" }}
          >
            {packImage ? <img src={packImage} alt={packName} className="h-full w-full object-cover" /> : <Package className="h-20 w-20 text-white/40" />}
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 0.5 }} className="pointer-events-none absolute inset-0 rounded-[1.5rem] bg-white" />
          <BurstParticles color="#82e9de" count={24} />
          <BurstParticles color="#a855f7" count={12} />
        </div>
      )}

      {phase === "revealing" && currentCard && meta && (
        <motion.div
          key={`shake-${currentIndex}`}
          animate={highRarity ? { x: [0, -14, 14, -9, 9, 0], rotate: [0, -1, 1, -0.5, 0.5, 0] } : { x: 0 }}
          transition={{ duration: 0.55 }}
          className="relative flex flex-col items-center gap-6 px-4"
        >
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white/70 backdrop-blur">
              Carta {currentIndex + 1} de {cards.length}
            </span>
            <span className="rounded-full px-3 py-1 text-xs font-black uppercase tracking-widest text-white" style={{ backgroundColor: meta.color, boxShadow: `0 0 20px ${meta.glow}` }}>
              {meta.label}
            </span>
          </div>

          <div className="relative aspect-[3/4] w-80 md:w-[360px]" style={{ perspective: 1400 }}>
            <AnimatePresence mode="wait" initial={false}>
              {!revealed[currentIndex] ? (
                <motion.button
                  key={`back-${currentIndex}`}
                  type="button"
onClick={flipCurrent}
                  exit={{ rotateY: 180, opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeIn" }}
                  className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1b2838] via-[#16213b] to-[#0f172a] ring-1 ring-white/10"
                  style={{ boxShadow: `0 0 40px ${meta.glow}` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-cyan-500/10" />
                  <VyraLogo color="#82e9de" className="h-20 w-20 drop-shadow-[0_4px_20px_rgba(130,233,222,0.5)]" />
                  <span className="font-display text-base font-black tracking-[0.2em] text-white/80">VYRA</span>
                  <span className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-white/70">Toca para revelar • {meta.label}</span>
                  <div className="absolute bottom-0 h-1 w-full" style={{ background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)`, opacity: 0.6 }} />
                </motion.button>
              ) : (
                <motion.div
                  key={`front-${currentIndex}`}
                  className="absolute inset-0"
                  initial={{ rotateY: -180, opacity: 0.4 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    boxShadow: `0 0 60px ${meta.glow}, 0 0 120px ${meta.glow}`,
                  }}
                >
                  <CollectibleCard
                    name={currentCard.name}
                    code={currentCard.code}
                    rarityCode={currentCard.rarity.code}
                    color={currentCard.rarity.color}
                    image={currentCard.imageUrl}
                    variantCode={currentCard.variant?.code ?? null}
                    reveal={false}
                  />
                  <BurstParticles color={currentCard.rarity.color ?? meta.color} count={highRarity ? 28 : 14} />
                  {highRarity && <div className="pointer-events-none absolute -inset-4 rounded-3xl" style={{ background: `radial-gradient(40% 40% at 50% 50%, ${meta.glow}, transparent 70%)`, filter: "blur(20px)" }} />}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {revealed[currentIndex] ? (
            <div className="flex flex-col items-center gap-3">
              <span className="font-display text-xl font-black uppercase tracking-widest" style={{ color: currentCard.rarity.color ?? meta.color, textShadow: `0 0 20px ${meta.glow}` }}>
                {meta.label} {currentCard.variant?.code === "HOLO" ? "• Holo" : currentCard.variant?.code === "FULL_ART" ? "• Full Art" : ""}
              </span>
              <span className="max-w-sm text-center text-xs leading-relaxed text-white/50">
                {meta.label === "Común" && "Efecto mate sutil"}
                {meta.label === "Común Premium" && "Brillo foil diagonal"}
                {meta.label === "Rara" && "Destellos holográficos azules"}
                {meta.label === "Mítica" && "Galaxia cosmos pulsante"}
                {meta.label === "Épica" && "Brasas incandescentes"}
                {meta.label === "Ultra" && "Arcoíris prismático + marco dorado"}
                {currentCard.variant?.code === "HOLO" && " • Holográfica"}
                {currentCard.variant?.code === "FULL_ART" && " • Arte completo"}
              </span>
              <Button onClick={() => { flipCurrent(); goNext(); }} variant="mint" size="lg" className="shadow-[0_8px_32px_rgba(130,233,222,0.4)]">
                {currentIndex >= cards.length - 1 ? "Ver mi botín" : "Siguiente carta"}
              </Button>
            </div>
          ) : (
            <p className="text-sm text-white/60 animate-pulse">Haz clic en la carta para revelarla</p>
          )}
        </motion.div>
      )}

      {phase === "summary" && (
        <div className="relative w-full max-w-6xl px-6 py-8">
          <div className="mb-8 text-center">
            <h2 className="font-display text-3xl font-black text-white drop-shadow">¡Sobre abierto!</h2>
            <p className="mt-2 text-sm text-white/60">{cards.length} cartas • Cada rareza con efecto único como en Pokémon TCG</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {cards.map((c, i) => {
              const m = rarityMeta(c.rarity.code);
              return (
                <motion.div
                  key={`${c.code}-${c.variant.code}-${i}`}
                  initial={{ opacity: 0, y: 40, scale: 0.8, rotateY: 15 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="relative"
                  style={{ filter: `drop-shadow(0 0 12px ${m.glow})` }}
                >
                  <CollectibleCard name={c.name} code={c.code} rarityCode={c.rarity.code} color={c.rarity.color} image={c.imageUrl} variantCode={c.variant?.code ?? null} reveal={false} />
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-white shadow" style={{ backgroundColor: m.color }}>
                    {m.label}
                  </span>
                </motion.div>
              );
            })}
          </div>
          <div className="mt-10 flex justify-center gap-3">
            <Button variant="mint" size="lg" onClick={onClose} className="shadow-[0_8px_24px_rgba(130,233,222,0.4)]">
              Continuar
            </Button>
            <Button variant="outline" size="lg" onClick={() => { setPhase("idle"); setCards([]); }} className="border-white/20 bg-white/10 text-white hover:bg-white/15">
              Abrir otro
            </Button>
          </div>
        </div>
      )}

      <Button
        variant="destructive"
        size="icon"
        onClick={() => {
          if (cards.length > 0 && phase !== "summary") {
            showToast({ title: "Sobre abierto", subtitle: "Las cartas fueron añadidas a tu colección" });
          }
          onClose();
        }}
        className="absolute right-4 top-4 h-10 w-10 rounded-full shadow-[0_4px_12px_rgba(239,68,68,0.3)]"
        aria-label="Cerrar"
      >
        <X className="h-5 w-5" />
      </Button>
    </motion.div>
  );
}

function AuraBackground(): React.ReactElement {
  return (
    <div className="pointer-events-none absolute inset-0">
      <motion.div className="absolute -left-20 top-1/4 h-96 w-96 rounded-full blur-3xl" style={{ background: "radial-gradient(circle, rgba(130,233,222,0.3), transparent 70%)" }} animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.2, 1] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="absolute -right-20 bottom-1/4 h-96 w-96 rounded-full blur-3xl" style={{ background: "radial-gradient(circle, rgba(168,85,247,0.3), transparent 70%)" }} animate={{ opacity: [1, 0.5, 1], scale: [1.1, 0.9, 1.1] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" style={{ background: "radial-gradient(circle, rgba(251,191,36,0.15), transparent 70%)" }} animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.15, 1] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} />
    </div>
  );
}

function BurstParticles({ color, count = 18 }: { color: string; count?: number }): React.ReactElement {
  const particles = Array.from({ length: count });
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      {particles.map((_, i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const dist = 90 + (i % 4) * 45 + Math.random() * 20;
        const size = 2 + Math.random() * 3;
        return (
          <motion.span
            key={i}
            className="absolute rounded-full"
            style={{ backgroundColor: i % 3 === 0 ? "#ffffff" : color, width: size, height: size, boxShadow: `0 0 6px ${color}` }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0, scale: 0 }}
            transition={{ duration: 0.9, ease: "easeOut", delay: Math.random() * 0.1 }}
          />
        );
      })}
    </div>
  );
}
