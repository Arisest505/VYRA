import { Gift, Layers, Sparkles, Trophy, UserPlus } from "lucide-react";
import { Section } from "./section";

const STEPS = [
  {
    icon: UserPlus,
    title: "Crea tu cuenta",
    desc: "Regístrate con email o Google y reclama tu sobre gratuito diario.",
  },
  {
    icon: Layers,
    title: "Abre sobres",
    desc: "Compra sobres o reclama el diario y abre con una animación inmersiva.",
  },
  {
    icon: Sparkles,
    title: "Descubre cartas",
    desc: "Cada carta tiene rareza, variante y arte. Siente el brillo de una Ultra.",
  },
  {
    icon: Gift,
    title: "Completa colecciones",
    desc: "Completa y domina colecciones para desbloquear recompensas exclusivas.",
  },
  {
    icon: Trophy,
    title: "Compite y gana",
    desc: "Sube en los rankings, participa en eventos y canjea tus puntos.",
  },
];

export function HowItWorks(): React.ReactElement {
  return (
    <Section
      eyebrow="Cómo funciona"
      title="De descubrir a dominar."
      description="Una progresión clara que te mantiene coleccionando, compitiendo y evolucionando."
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        {STEPS.map((step, i) => (
          <div
            key={step.title}
            className="group relative rounded-2xl border border-white/10 bg-surface p-6 transition hover:border-primary/40"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <step.icon className="h-5 w-5" />
            </div>
            <div className="mb-1 font-display text-sm font-bold text-muted">
              {String(i + 1).padStart(2, "0")}
            </div>
            <div className="font-display text-lg font-semibold text-white">
              {step.title}
            </div>
            <p className="mt-2 text-sm text-muted">{step.desc}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
