import { CalendarDays, Gift, Shield, Trophy } from "lucide-react";
import { Section } from "./section";

const FEATURES = [
  {
    icon: Trophy,
    title: "Rankings",
    desc: "Compite por cartas únicas, maestrías y puntos. Sube en la tabla general.",
  },
  {
    icon: CalendarDays,
    title: "Eventos semanales",
    desc: "Desafíos y preguntas de lore con recompensas cada semana.",
  },
  {
    icon: Gift,
    title: "Recompensas",
    desc: "Gana puntos y canjéalos por cosméticos, sobres y premios.",
  },
  {
    icon: Shield,
    title: "Personalización",
    desc: "Avatares, marcos, fondos y títulos para tu perfil de coleccionista.",
  },
];

export function Features(): React.ReactElement {
  return (
    <Section
      id="recompensas"
      eyebrow="Recompensas y progresión"
      title="Mucho más que coleccionar."
      description="VYRA está vivo: eventos, misiones, logros y un perfil que evoluciona contigo."
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-white/10 bg-surface p-6 transition hover:border-primary/40"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <f.icon className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-white">
              {f.title}
            </h3>
            <p className="mt-2 text-sm text-muted">{f.desc}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
