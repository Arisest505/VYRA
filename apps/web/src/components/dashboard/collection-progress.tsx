"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Gauge } from "lucide-react";
import type { CollectionProgress as Progress } from "@/lib/collection";

export function CollectionProgress({
  authed,
}: {
  authed: boolean;
}): React.ReactElement {
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    if (!authed) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/v1/collection/progress");
        if (res.ok) {
          const data = (await res.json()) as Progress;
          if (active) setProgress(data);
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      active = false;
    };
  }, [authed]);

  const percentage = progress?.global.percentage ?? 0;

  return (
    <section className="glass-card rounded-[2rem] p-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.25em] text-foreground">
            Progreso de colección
          </h2>
          <p className="mt-1 text-sm text-muted">
            {authed
              ? "Tu avance en el universo VYRA"
              : "Inicia sesión para ver tu avance"}
          </p>
        </div>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Gauge className="h-6 w-6" />
        </span>
      </div>

      {!authed ? (
        <Link
          href="/login"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          Iniciar sesión
        </Link>
      ) : (
        <>
          <div className="mt-6 flex items-center gap-4">
            <div className="h-4 flex-1 overflow-hidden rounded-full bg-foreground/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent to-primary transition-all"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="font-display text-2xl font-black tabular-nums text-foreground">
              {Math.round(percentage)}%
            </span>
          </div>
          {progress && (
            <div className="mt-4 flex items-center justify-between text-xs font-medium text-muted">
              <span>
                {progress.global.owned} de {progress.global.total} cartas
              </span>
              <span>
                {progress.collections.filter((c) => c.completed).length}/
                {progress.collections.length} colecciones completas
              </span>
            </div>
          )}
        </>
      )}
    </section>
  );
}
