import { BookOpen } from "lucide-react";
import { Section } from "./section";

export function Lore(): React.ReactElement {
  return (
    <Section
      id="lore"
      eyebrow="Lore"
      title="Una historia por descubrir."
      description="Capítulos públicos que conectan criaturas, generaciones y eventos del universo VYRA."
    >
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-surface-2 to-background p-10 md:p-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(50% 60% at 20% 20%, rgba(139,92,246,0.25), transparent), radial-gradient(40% 50% at 80% 80%, rgba(34,211,238,0.18), transparent)",
          }}
        />
        <BookOpen className="relative mb-6 h-10 w-10 text-primary" />
        <blockquote className="relative font-display text-2xl font-semibold leading-snug text-white md:text-4xl">
          “Cuando el núcleo Aether se fragmentó, el eco de Nexa despertó a las
          criaturas que dormían entre los biomas.”
        </blockquote>
        <p className="relative mt-6 text-sm uppercase tracking-[0.3em] text-muted">
          Capítulo I — El Despertar de Nexa
        </p>
      </div>
    </Section>
  );
}
