"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Package, X } from "lucide-react";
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
  const [cards, setCards] = useState<DropCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetch(`/api/v1/packs/${packId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((p: { imageUrl?: string | null } | null) => setPackImage(p?.imageUrl ?? null))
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

  function revealNext(): void {
    setRevealed((prev) => {
      const next = [...prev];
      next[currentIndex] = true;
      return next;
    });
    if (currentIndex >= cards.length - 1) {
      setTimeout(() => setPhase("summary"), 800);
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
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black/70 backdrop-blur-2xl"
    >
      <AuraBackground />

      {phase === "idle" && (
        <div className="relative flex flex-col items-center gap-8">
          <motion.button
            type="button"
            onClick={open}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            className="group relative flex h-96 w-72 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#1b2838] to-[#0f172a] shadow-[0_0_80px_rgba(130,233,222,0.25)] transition-shadow hover:shadow-[0_0_120px_rgba(130,233,222,0.5)]"
          >
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-full w-full flex-col items-center justify-center gap-4 p-4"
            >
              {packImage ? (
                <img src={packImage} alt={packName} className="h-full w-full object-cover" />
              ) : (
                <>
                  <Package className="h-20 w-20 text-white/40" />
                  <span className="font-display text-xl font-bold text-white/80">{packName}</span>
                </>
              )}
            </motion.div>
            <span className="absolute bottom-4 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-white/80">
              Clic para abrir
            </span>
          </motion.button>

          <p className="font-display text-2xl font-bold text-white">{packName}</p>
          {error && <p className="text-sm text-red-400">{error}</p>}
        </div>
      )}

      {phase === "bursting" && (
        <div className="relative flex h-96 w-72 items-center justify-center">
          <motion.div
            initial={{ scale: 1, rotate: 0, opacity: 1 }}
            animate={{ scale: [1, 1.08, 0.9, 1.15, 0], rotate: [0, -6, 6, -8, 0], opacity: [1, 1, 1, 1, 0] }}
            transition={{ duration: 0.7, ease: "easeIn" }}
            className="flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#1b2838] to-[#0f172a]"
          >
            {packImage ? (
              <img src={packImage} alt={packName} className="h-full w-full object-cover" />
            ) : (
              <Package className="h-20 w-20 text-white/40" />
            )}
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.5 }}
            className="pointer-events-none absolute inset-0 rounded-2xl bg-white"
          />
          <BurstParticles color="#82e9de" />
        </div>
      )}

      {phase === "revealing" && currentCard && meta && (
        <motion.div
          key={`shake-${currentIndex}`}
          animate={highRarity ? { x: [0, -14, 14, -9, 9, 0] } : { x: 0 }}
          transition={{ duration: 0.55 }}
          className="relative flex flex-col items-center gap-6"
        >
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-white/50">
            Carta {currentIndex + 1} de {cards.length}
          </span>

          <div className="relative aspect-[3/4] w-80 md:w-96" style={{ perspective: 1400 }}>
            <AnimatePresence mode="wait" initial={false}>
              {!revealed[currentIndex] ? (
                <motion.button
                  key={`back-${currentIndex}`}
                  type="button"
                  onClick={revealNext}
                  exit={{ rotateY: 180, opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeIn" }}
                  className="absolute inset-0 flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#1b2838] to-[#0f172a] ring-1 ring-white/10"
                >
                  <div className="flex flex-col items-center gap-4 opacity-40">
                    <VyraLogo color="#82e9de" className="h-20 w-20" />
                    <span className="font-display text-base font-bold tracking-widest text-white/60">
                      VYRA
                    </span>
                  </div>
                </motion.button>
              ) : (
                <motion.div
                  key={`front-${currentIndex}`}
                  className="absolute inset-0"
                  initial={{ rotateY: -180, opacity: 0.4 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    boxShadow: highRarity
                      ? `0 0 60px ${meta.glow}, 0 0 130px ${meta.glow}`
                      : undefined,
                  }}
                >
                  <CollectibleCard
                    name={currentCard.name}
                    code={currentCard.code}
                    rarityCode={currentCard.rarity.code}
                    color={currentCard.rarity.color}
                    image={currentCard.imageUrl}
                    reveal={false}
                  />
                  {highRarity && (
                    <BurstParticles color={currentCard.rarity.color ?? meta.color} />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {revealed[currentIndex] ? (
            <div className="flex flex-col items-center gap-2">
              <span
                className="font-display text-xl font-bold uppercase tracking-widest"
                style={{ color: currentCard.rarity.color ?? meta.color }}
              >
                {meta.label}
              </span>
              <Button onClick={revealNext} variant="mint" size="lg">
                {currentIndex >= cards.length - 1 ? "Ver mi botín" : "Siguiente carta"}
              </Button>
            </div>
          ) : (
            <p className="text-sm text-white/60">Haz clic en la carta para revelarla</p>
          )}
        </motion.div>
      )}

      {phase === "summary" && (
        <div className="relative w-full max-w-5xl px-6 py-8">
          <h2 className="mb-6 text-center font-display text-3xl font-black text-white">
            ¡Sobre abierto!
          </h2>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
            {cards.map((c, i) => (
              <motion.div
                key={`${c.code}-${c.variant.code}-${i}`}
                initial={{ opacity: 0, y: 40, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <CollectibleCard
                  name={c.name}
                  code={c.code}
                  rarityCode={c.rarity.code}
                  color={c.rarity.color}
                  image={c.imageUrl}
                  reveal={false}
                />
              </motion.div>
            ))}
          </div>
          <div className="mt-8 flex justify-center">
            <Button variant="mint" size="lg" onClick={onClose}>
              Continuar
            </Button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          if (cards.length > 0 && phase !== "summary") {
            showToast({ title: "Sobre abierto", subtitle: "Las cartas fueron añadidas a tu colección" });
          }
          onClose();
        }}
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
        aria-label="Cerrar"
      >
        <X className="h-5 w-5" />
      </button>
    </motion.div>
  );
}

function AuraBackground(): React.ReactElement {
  return (
    <div className="pointer-events-none absolute inset-0">
      <motion.div
        className="absolute -left-20 top-1/4 h-96 w-96 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(130,233,222,0.35), transparent 70%)" }}
        animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.2, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-20 bottom-1/4 h-96 w-96 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(168,85,247,0.35), transparent 70%)" }}
        animate={{ opacity: [1, 0.5, 1], scale: [1.1, 0.9, 1.1] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(251,191,36,0.18), transparent 70%)" }}
        animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.15, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

function BurstParticles({ color }: { color: string }): React.ReactElement {
  const particles = Array.from({ length: 18 });
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      {particles.map((_, i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const dist = 110 + (i % 4) * 55;
        return (
          <motion.span
            key={i}
            className="absolute h-2 w-2 rounded-full"
            style={{ backgroundColor: i % 3 === 0 ? "#ffffff" : color }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0, scale: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}
