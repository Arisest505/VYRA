"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EventDetail, EventSummary } from "@/lib/events";

interface Feedback {
  correct: boolean;
  correctAnswerId: string | null;
  rewardPoints: number;
  chosenAnswerId: string;
}

export function EventsView(): React.ReactElement {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [selected, setSelected] = useState<EventDetail | null>(null);
  const [feedback, setFeedback] = useState<Record<string, Feedback>>({});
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
    setFeedback({});
    const detail = await fetch(`/api/v1/events/${id}`).then((r) => r.json());
    setSelected(detail);
  }

  async function answer(questionId: string, answerId: string): Promise<void> {
    if (!selected) return;
    setError(null);
    const res = await fetch(`/api/v1/events/${selected.id}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, answerId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.message ?? "No se pudo responder.");
      return;
    }
    setFeedback((prev) => ({
      ...prev,
      [questionId]: { ...data, chosenAnswerId: answerId },
    }));
    setSelected((prev) =>
      prev
        ? {
            ...prev,
            score: prev.score + (data.rewardPoints ?? 0),
            questions: prev.questions.map((q) =>
              q.id === questionId
                ? { ...q, answered: true, answeredCorrectly: data.correct }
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
        <h1 className="font-display text-4xl font-bold text-white md:text-5xl">
          VYRA está vivo
        </h1>
        <p className="mt-3 text-muted">
          Participa en desafíos semanales y gana puntos respondiendo sobre el
          lore.
        </p>
      </div>

      {error && (
        <p className="rounded-2xl border border-white/10 bg-surface p-4 text-sm text-red-300">
          {error}
        </p>
      )}

      {!selected ? (
        <div className="grid gap-6 md:grid-cols-2">
          {events.map((e) => (
            <div
              key={e.id}
              className="rounded-3xl border border-white/10 bg-surface p-8 transition hover:border-primary/40"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <CalendarDays className="h-6 w-6" />
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                {e.name}
              </h2>
              <p className="mt-2 text-sm text-muted">{e.description}</p>
              <div className="mt-4 flex items-center gap-3 text-sm">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-muted">
                  {e.questionCount} preguntas
                </span>
                <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-primary">
                  {e.score} pts
                </span>
              </div>
              <Button className="mt-6 w-full" onClick={() => openEvent(e.id)}>
                Participar
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                {selected.name}
              </h2>
              <p className="text-sm text-muted">
                Puntaje: {selected.score} pts
              </p>
            </div>
            <Button variant="outline" onClick={() => setSelected(null)}>
              Volver
            </Button>
          </div>

          {selected.questions.map((q, qi) => {
            const fb = feedback[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-white/10 bg-surface p-6"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h3 className="font-medium text-white">
                    <span className="text-muted">{qi + 1}. </span>
                    {q.prompt}
                  </h3>
                  <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted">
                    +{q.rewardPoints ?? 0} pts
                  </span>
                </div>

                <div className="grid gap-2">
                  {q.answers.map((a) => {
                    const isChosen = fb?.chosenAnswerId === a.id;
                    const isCorrectAnswer = fb?.correctAnswerId === a.id;
                    let className =
                      "rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-foreground transition hover:border-primary/50";
                    if (fb) {
                      if (isCorrectAnswer) {
                        className =
                          "rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-4 py-3 text-left text-sm text-emerald-200";
                      } else if (isChosen && !fb.correct) {
                        className =
                          "rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-left text-sm text-red-200";
                      } else {
                        className =
                          "rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-muted opacity-60";
                      }
                    }
                    return (
                      <button
                        key={a.id}
                        disabled={!!fb}
                        className={className}
                        onClick={() => answer(q.id, a.id)}
                      >
                        <span className="flex items-center gap-2">
                          {fb && isCorrectAnswer && <Check className="h-4 w-4" />}
                          {fb && isChosen && !fb.correct && <X className="h-4 w-4" />}
                          {a.text}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {fb && (
                  <p
                    className={`mt-3 text-sm ${
                      fb.correct ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {fb.correct
                      ? `¡Correcto! +${fb.rewardPoints} puntos.`
                      : "Respuesta incorrecta."}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
