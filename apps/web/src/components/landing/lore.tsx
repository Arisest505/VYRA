"use client";

import { BookOpen } from "lucide-react";
import Link from "next/link";
import { Section } from "./section";
import { useI18n } from "@/i18n/context";
import type { LandingLoreChapter } from "./types";

export function Lore({ chapters }: { chapters?: LandingLoreChapter[] }): React.ReactElement {
  const { t } = useI18n();
  const hasReal = chapters && chapters.length > 0;
  return (
    <Section
      id="lore"
      eyebrow={t.lore.eyebrow}
      title={t.lore.title}
      description={t.lore.desc}
    >
      {hasReal ? (
        <div className="grid gap-6 md:grid-cols-3">
          {chapters!.slice(0, 3).map((ch) => (
            <Link
              key={ch.code}
              href={`/lore/${ch.id}`}
              className="group relative overflow-hidden rounded-3xl border border-border dark:border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-6 backdrop-blur transition hover:border-primary/30"
            >
              {ch.coverUrl && (
                <img src={ch.coverUrl} alt={ch.title} className="absolute inset-0 h-full w-full object-cover opacity-20 transition group-hover:opacity-30" />
              )}
              <div className="pointer-events-none absolute inset-0 opacity-30" style={{ background: "radial-gradient(50% 60% at 20% 20%, rgba(139,92,246,0.18), transparent)" }} />
              <BookOpen className="relative mb-4 h-8 w-8 text-primary" />
              <h3 className="relative font-display text-lg font-bold text-foreground dark:text-white">{ch.title}</h3>
              <p className="relative mt-2 line-clamp-3 text-sm leading-relaxed text-muted dark:text-white/60">{ch.content}</p>
              <span className="relative mt-4 inline-block text-xs font-bold uppercase tracking-[0.2em] text-primary">Read →</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-3xl border border-border dark:border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-10 backdrop-blur md:p-16">
          <div className="pointer-events-none absolute inset-0 opacity-30" style={{ background: "radial-gradient(50% 60% at 20% 20%, rgba(139,92,246,0.25), transparent), radial-gradient(40% 50% at 80% 80%, rgba(34,211,238,0.18), transparent)" }} />
          <BookOpen className="relative mb-6 h-10 w-10 text-primary" />
          <blockquote className="relative font-display text-2xl font-semibold leading-snug text-foreground dark:text-white md:text-4xl">{t.lore.quote}</blockquote>
          <p className="relative mt-6 text-sm uppercase tracking-[0.3em] text-muted dark:text-white/50">{t.lore.chapter}</p>
        </div>
      )}
    </Section>
  );
}
