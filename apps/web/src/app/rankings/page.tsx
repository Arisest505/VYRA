import Link from "next/link";
import { Trophy } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { Ranking } from "@/lib/rankings";

export const dynamic = "force-dynamic";

export default async function RankingsPage(): Promise<React.ReactElement> {
  const rankings = await apiGet<Ranking[]>("/rankings");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-white/5 bg-background/70 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="font-display text-xl font-bold text-gradient">
            VYRA
          </Link>
          <Link href="/" className="text-sm text-muted transition hover:text-white">
            Volver al inicio
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        <div className="mb-10">
          <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Rankings
          </span>
          <h1 className="font-display text-4xl font-bold text-white md:text-5xl">
            Mejores coleccionistas
          </h1>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {rankings.map((ranking) => (
            <Leaderboard key={ranking.code} ranking={ranking} />
          ))}
        </div>
      </main>
    </div>
  );
}

function Leaderboard({ ranking }: { ranking: Ranking }): React.ReactElement {
  return (
    <div className="rounded-3xl border border-white/10 bg-surface p-6">
      <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-white">
        <Trophy className="h-5 w-5 text-primary" />
        {ranking.name}
      </h2>
      <ol className="space-y-2">
        {ranking.entries.map((e) => (
          <li
            key={e.rank}
            className={`flex items-center justify-between rounded-xl px-4 py-2.5 ${
              e.rank === 1
                ? "bg-primary/15"
                : e.rank <= 3
                  ? "bg-white/5"
                  : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-6 text-center font-display font-bold ${
                  e.rank === 1 ? "text-primary" : "text-muted"
                }`}
              >
                {e.rank}
              </span>
              <span className="text-white">{e.username}</span>
            </div>
            <span className="font-semibold text-muted">{e.value}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
