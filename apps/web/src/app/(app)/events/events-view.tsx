"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StreakCard } from "@/components/events/streak-card";
import type { EventDetail, EventSummary } from "@/lib/events";

export function EventsView(): React.ReactElement {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [selected, setSelected] = useState<EventDetail | null>(null);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const list = await fetch("/api/v1/events").then((r) => r.json());
    setEvents(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function openEvent(id: string): Promise<void> {
    setError(null);
    const detail = await fetch(`/api/v1/events/${id}`).then((r) => r.json());
    setSelected(detail);
  }

  async function answer(
    questionId: string,
    input: { answerId?: string; text?: string },
  ): Promise<void> {
    if (!selected) return;
    setError(null);
    const res = await fetch(`/api/v1/events/${selected.id}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, ...input }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.message ?? "No se pudo responder.");
      return;
    }
    const fb = data as {
      correct: boolean;
      rewardPoints: number;
      attemptsLeft: number;
    };
    setSelected((prev) =>
      prev
        ? {
            ...prev,
            score: prev.score + (fb.rewardPoints ?? 0),
            questions: prev.questions.map((q) =>
              q.id === questionId
                ? {
                    ...q,
                    answeredCorrectly: fb.correct || q.answeredCorrectly,
                    attemptsLeft: fb.attemptsLeft,
                    completed: true,
                  }
                : q,
            ),
          }
        : prev,
    );
  }

  if (loading) {
    return <div className="animate-pulse py-20 text-center text-muted">Cargando…</div>;
  }

  return (
    <div className="space-y-12">
      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Eventos
        </span>
        <h1 className="font-display text-4xl font-bold text-foreground md:text-5xl">
          VYRA está vivo
        </h1>
        <p className="mt-3 text-muted">
          Participa en desafíos sobre el lore, gana puntos y premios. Una vez
          completado, no podrás participar de nuevo.
        </p>
      </div>

      {error && (
        <p className="rounded-2xl border border-border bg-surface p-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <StreakCard />

      {!selected ? (
        <div className="grid gap-6 md:grid-cols-2">
          {events.map((e) => (
            <div
              key={e.id}
              className="overflow-hidden rounded-3xl border border-border bg-surface transition hover:border-primary/40"
            >
              <div className="relative h-36 w-full overflow-hidden bg-gradient-to-br from-primary/20 to-accent/10">
                {e.bannerUrl ? (
                  <img src={e.bannerUrl} alt={e.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <CalendarDays className="h-10 w-10 text-primary/40" />
                  </div>
                )}
                {e.completed && (
                  <div className="absolute inset-0 flex items-center justify-center bg-red-600/30 backdrop-blur-[2px]">
                    <span className="-rotate-6 rounded-lg border-2 border-red-300/70 bg-red-600/60 px-6 py-2 font-display text-3xl font-black tracking-widest text-white">
                      COMPLETADO
                    </span>
                  </div>
                )}
              </div>

              <div className="p-5">
                <h2 className="font-display text-xl font-bold text-foreground">
                  {e.name}
                </h2>
                <p className="mt-1 text-sm text-muted">{e.description}</p>
                <div className="mt-4 flex items-center gap-3 text-sm">
                  <span className="rounded-full border border-border bg-foreground/5 px-3 py-1 text-muted">
                    {e.questionCount} preguntas
                  </span>
                  <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-primary">
                    {e.score} pts
                  </span>
                </div>
                <Button className="mt-5 w-full" onClick={() => openEvent(e.id)}>
                  {e.completed ? "Ver respuestas" : "Participar"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">
                {selected.name}
              </h2>
              <p className="text-sm text-muted">Puntaje: {selected.score} pts</p>
            </div>
            <Button variant="outline" onClick={() => setSelected(null)}>
              Volver
            </Button>
          </div>

          {selected.questions.map((q, qi) => {
            const isText = q.type === "TEXT";
            const locked = !q.answeredCorrectly && q.completed && q.attemptsLeft <= 0;
            return (
              <div key={q.id} className="rounded-2xl border border-border bg-surface p-6">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium text-foreground">
                      <span className="text-muted">{qi + 1}. </span>
                      {q.prompt}
                    </h3>
                    {!isText && (
                      <span className="mt-1 block text-xs text-muted">
                        {q.attemptsLeft} intento{q.attemptsLeft === 1 ? "" : "s"} restante
                        {q.attemptsLeft === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 rounded-full border border-border bg-foreground/5 px-3 py-1 text-xs text-muted">
                    +{q.rewardPoints ?? 0} pts
                  </span>
                </div>

                {q.imageUrl && (
                  <img
                    src={q.imageUrl}
                    alt={q.prompt}
                    className="mb-4 h-40 w-40 rounded-xl object-cover ring-1 ring-border"
                  />
                )}

                {q.answeredCorrectly ? (
                  <p className="flex items-center gap-2 text-sm font-medium text-emerald-600">
                    <Check className="h-4 w-4" /> ¡Correcto! +{q.rewardPoints ?? 0} puntos.
                  </p>
                ) : locked ? (
                  <p className="flex items-center gap-2 text-sm text-muted">
                    <Lock className="h-4 w-4" /> Sin intentos restantes.
                  </p>
                ) : isText ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={texts[q.id] ?? ""}
                      onChange={(e) => setTexts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Escribe el nombre de la criatura…"
                      className="h-10 flex-1 rounded-lg border border-border bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
                    />
                    <Button
                      onClick={() => {
                        answer(q.id, { text: texts[q.id] ?? "" });
                        setTexts((prev) => ({ ...prev, [q.id]: "" }));
                      }}
                    >
                      Adivinar
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    {q.answers.map((a) => (
                      <button
                        key={a.id}
                        className="rounded-xl border border-border bg-foreground/5 px-4 py-3 text-left text-sm text-foreground transition hover:border-primary/50"
                        onClick={() => answer(q.id, { answerId: a.id })}
                      >
                        {a.text}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
