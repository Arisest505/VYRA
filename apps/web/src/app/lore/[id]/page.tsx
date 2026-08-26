import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { LoreChapterDetail } from "@/lib/lore";

export const dynamic = "force-dynamic";

export default async function LoreChapterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.ReactElement> {
  const { id } = await params;

  let chapter: LoreChapterDetail;
  try {
    chapter = await apiGet<LoreChapterDetail>(`/lore/${id}`);
  } catch {
    return (
      <main className="mx-auto max-w-3xl px-6 pt-40 text-center">
        <h1 className="font-display text-3xl font-bold text-white">
          Capítulo no encontrado
        </h1>
        <Link href="/lore" className="mt-6 inline-block text-primary">
          Volver al lore
        </Link>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-white/5 bg-background/70 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
          <Link href="/" className="font-display text-xl font-bold text-gradient">
            VYRA
          </Link>
          <Link
            href="/lore"
            className="flex items-center gap-2 text-sm text-muted transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Lore
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Capítulo {chapter.order}
        </span>
        <h1 className="font-display text-4xl font-bold text-white md:text-5xl">
          {chapter.title}
        </h1>

        <article className="mt-8 space-y-6 text-lg leading-relaxed text-muted">
          {chapter.content.split("\n\n").map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </article>
      </main>
    </div>
  );
}
