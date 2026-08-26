"use client";

import { motion } from "framer-motion";
import { rarityMeta } from "@/config/rarities";
import { Section } from "./section";
import type { LandingRarity } from "./types";

export function Rarities({
  rarities,
}: {
  rarities: LandingRarity[];
}): React.ReactElement {
  return (
    <Section
      id="rareza"
      eyebrow="Sistema de rareza"
      title="Cada carta tiene un poder."
      description="Seis niveles de rareza con probabilidades y efectos únicos, configurables desde administración."
    >
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {rarities.map((r, i) => {
          const meta = rarityMeta(r.code);
          const c = r.color ?? meta.color;
          return (
            <motion.div
              key={r.code}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-surface p-6 text-center transition hover:-translate-y-1"
              style={{ boxShadow: `0 0 40px ${c}22` }}
            >
              <div
                className="mx-auto mb-4 h-14 w-14 rounded-full"
                style={{
                  background: `radial-gradient(circle at 35% 35%, #ffffff66, ${c} 60%, transparent)`,
                  boxShadow: `0 0 30px ${c}88`,
                }}
              />
              <div className="font-display text-2xl font-bold" style={{ color: c }}>
                {r.code}
              </div>
              <div className="mt-1 text-xs text-muted">{r.name}</div>
            </motion.div>
          );
        })}
      </div>
    </Section>
  );
}
