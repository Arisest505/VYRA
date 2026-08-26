"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Package, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollectibleCard } from "@/components/card/collectible-card";
import type { DropCard } from "@/lib/packs";

export function OpenPackDialog({
  packId,
  packName,
  onClose,
}: {
  packId: string;
  packName: string;
  onClose: () => void;
}): React.ReactElement {
  const [phase, setPhase] = useState<"idle" | "loading" | "revealing" | "done">(
    "idle",
  );
  const [cards, setCards] = useState<DropCard[]>([]);
  const [revealed, setRevealed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );

  async function open(): Promise<void> {
    setPhase("loading");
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
      setRevealed(0);
      setPhase("revealing");
      timer.current = setInterval(() => {
        setRevealed((r) => {
          if (r >= results.length) {
            if (timer.current) clearInterval(timer.current);
            setPhase("done");
            return r;
          }
          return r + 1;
        });
      }, 650);
    } catch {
      setError("No se pudo abrir el sobre.");
      setPhase("idle");
    }
  }

  function skip(): void {
    if (timer.current) clearInterval(timer.current);
    setRevealed(cards.length);
    setPhase("done");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur">
      <div className="relative w-full max-w-4xl rounded-3xl border border-white/10 bg-surface p-6 md:p-10">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-muted transition hover:text-white"
          aria-label="Cerrar"
        >
          <X />
        </button>

        <h2 className="text-center font-display text-2xl font-bold text-white">
          {packName}
        </h2>

        {phase === "idle" && (
          <div className="flex flex-col items-center gap-6 py-10">
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.96 }}
              onClick={open}
              className="flex h-56 w-40 flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-gradient-to-br from-violet-600/30 to-cyan-500/20 shadow-[0_0_60px_rgba(139,92,246,0.35)]"
            >
              <Package className="h-12 w-12 text-violet-300" />
              <span className="text-sm font-semibold text-white">Abrir sobre</span>
            </motion.button>
          </div>
        )}

        {phase === "loading" && (
          <div className="animate-pulse py-20 text-center text-muted">
            Abriendo sobre…
          </div>
        )}

        {error && (
          <p className="py-8 text-center text-sm text-red-300">{error}</p>
        )}

        {(phase === "revealing" || phase === "done") && (
          <div className="flex min-h-[320px] flex-wrap items-center justify-center gap-3 py-8">
            {cards.slice(0, revealed).map((c, i) => (
              <motion.div
                key={`${c.code}-${c.variant.code}-${i}`}
                initial={{ opacity: 0, rotateY: 180, scale: 0.6 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="w-36 sm:w-44"
              >
                <CollectibleCard
                  name={c.name}
                  code={c.code}
                  rarityCode={c.rarity.code}
                  color={c.rarity.color}
                  reveal={false}
                />
              </motion.div>
            ))}
          </div>
        )}

        <div className="flex justify-center gap-3 pt-4">
          {phase === "revealing" && (
            <Button variant="outline" onClick={skip}>
              Saltar
            </Button>
          )}
          {phase === "done" && <Button onClick={onClose}>Continuar</Button>}
        </div>
      </div>
    </div>
  );
}
