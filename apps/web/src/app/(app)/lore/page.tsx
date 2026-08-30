import Link from "next/link";
import { BookOpen } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { LoreChapterSummary } from "@/lib/lore";

export const dynamic = "force-dynamic";

export default async function LorePage(): Promise<React.ReactElement> {
  const chapters = await apiGet<LoreChapterSummary[]>("/lore");

  return (
    <main className="mx-auto max-w-4xl pt-6">
        <div className="mb-10">
          <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Lore
          </span>
          <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
            La historia de VYRA
          </h1>
          <p className="mt-3 text-muted">
            Capítulos públicos que conectan criaturas, biomas y núcleos.
          </p>
        </div>

        <div className="space-y-4">
          {chapters.map((c) => (
            <Link
              key={c.id}
              href={`/lore/${c.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-border bg-surface p-5 transition hover:border-primary/40"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-lg font-semibold text-foreground transition group-hover:text-primary">
                  {c.title}
                </div>
                <div className="text-xs text-muted">
                  Capítulo {c.order}
                </div>
              </div>
            </Link>
          ))}
        </div>
    </main>
  );
}
