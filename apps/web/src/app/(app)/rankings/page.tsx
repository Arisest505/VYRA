import { apiGet } from "@/lib/api";
import type { Ranking } from "@/lib/rankings";
import { RankingsView } from "./rankings-view";

export const dynamic = "force-dynamic";

export default async function RankingsPage(): Promise<React.ReactElement> {
  const rankings = await apiGet<Ranking[]>("/rankings");

  return (
    <main className="mx-auto max-w-4xl pt-6">
      <div className="mb-8">
        <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Rankings
        </span>
        <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
          Mejores coleccionistas
        </h1>
        <p className="mt-2 text-muted">
          Pasa el cursor sobre un jugador para ver su perfil y sus cartas.
        </p>
      </div>

      <RankingsView rankings={rankings} />
    </main>
  );
}
