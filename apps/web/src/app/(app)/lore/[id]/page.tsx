import Link from "next/link";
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
      <main className="mx-auto max-w-3xl pt-6 text-center">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Capítulo no encontrado
        </h1>
        <Link href="/lore" className="mt-6 inline-block text-primary">
          Volver al lore
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl pt-6">
        <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Capítulo {chapter.order}
        </span>
        <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
          {chapter.title}
        </h1>

        <article className="mt-8 space-y-6 text-lg leading-relaxed text-muted">
          {chapter.content.split("\n\n").map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </article>
    </main>
  );
}
