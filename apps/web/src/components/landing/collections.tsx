"use client";

import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import { Section } from "./section";
import type { LandingCollection } from "./types";

export function Collections({
  collections,
}: {
  collections: LandingCollection[];
}): React.ReactElement {
  return (
    <Section
      id="colecciones"
      eyebrow="Colecciones"
      title="Explora las colecciones."
      description="Standard, de temporada, de evento o secretas. Cada colección tiene su historia y recompensas."
    >
      <div className="grid gap-6 md:grid-cols-2">
        {collections.map((collection, i) => (
          <motion.div
            key={collection.code}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="group relative overflow-hidden rounded-3xl border border-white/10 bg-surface p-8 transition hover:border-primary/40"
          >
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-20 blur-2xl transition group-hover:opacity-40"
              style={{ background: "radial-gradient(circle, #8b5cf6, transparent)" }}
            />
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="font-display text-2xl font-bold text-white">
              {collection.name}
            </h3>
            <p className="mt-2 text-sm text-muted">
              {collection.description ?? "Colección de VYRA."}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted">
                {collection.cardCount} cartas
              </span>
              <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
                Disponible
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
