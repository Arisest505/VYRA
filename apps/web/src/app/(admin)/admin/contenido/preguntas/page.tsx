"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { useToast } from "@/components/dashboard/toast";
import { useConfirm } from "@/components/dashboard/confirm";
import { DIFFICULTIES, QUESTION_TYPES } from "@/components/admin/content-options";

interface EventOption {
  id: string;
  name: string;
}

interface QuestionRow {
  id: string;
  code: string;
  prompt: string;
  type: string;
  imageUrl: string | null;
  maxAttempts: number;
  rewardPoints: number | null;
  event: { name: string } | null;
  _count?: { answers?: number };
}

interface AnswerInput {
  text: string;
  isCorrect: boolean;
}

export default function QuestionsContentPage(): React.ReactElement {
  const [rows, setRows] = useState<QuestionRow[]>([]);
  const [events, setEvents] = useState<EventOption[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<AnswerInput[]>([]);
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const load = useCallback(async () => {
    const [q, e] = await Promise.all([
      fetch("/api/v1/content/questions").then((r) => r.json()),
      fetch("/api/v1/content/events").then((r) => r.json()),
    ]);
    setRows(q as QuestionRow[]);
    setEvents(e as EventOption[]);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function set(name: string, value: string): void {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function reset(): void {
    setForm({});
    setAnswers([]);
    setEditingId(null);
  }

  function startEdit(row: QuestionRow): void {
    setEditingId(row.id);
    setForm({
      prompt: row.prompt,
      type: row.type,
      imageUrl: row.imageUrl ?? "",
      maxAttempts: String(row.maxAttempts ?? 1),
      rewardPoints: row.rewardPoints != null ? String(row.rewardPoints) : "",
      difficulty: "",
    });
    setAnswers([]);
  }

  function setAnswer(i: number, patch: Partial<AnswerInput>): void {
    setAnswers((prev) => prev.map((a, idx) => (idx === i ? { ...a, ...patch } : a)));
  }

  function addAnswer(): void {
    setAnswers((prev) => [...prev, { text: "", isCorrect: prev.length === 0 }]);
  }

  function removeAnswer(i: number): void {
    setAnswers((prev) => prev.filter((_, idx) => idx !== i));
  }

  function onFile(file: File | undefined): void {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => set("imageUrl", reader.result as string);
    reader.readAsDataURL(file);
  }

  async function submit(): Promise<void> {
    if (editingId) {
      const res = await fetch(`/api/v1/content/questions/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: form.prompt,
          type: form.type,
          imageUrl: form.imageUrl || undefined,
          maxAttempts: form.maxAttempts ? Number(form.maxAttempts) : undefined,
          rewardPoints: form.rewardPoints ? Number(form.rewardPoints) : undefined,
          difficulty: form.difficulty || undefined,
        }),
      });
      if (res.ok) {
        showToast({ title: "Pregunta actualizada" });
        reset();
        load();
      }
      return;
    }

    if (!form.eventId || !form.prompt?.trim()) {
      showToast({ title: "Campos incompletos", subtitle: "Evento y enunciado son obligatorios" });
      return;
    }
    const validAnswers = answers.filter((a) => a.text.trim());
    if (form.type === "TEXT" && validAnswers.length === 0) {
      showToast({ title: "Falta la respuesta", subtitle: "Escribe la respuesta correcta" });
      return;
    }

    const res = await fetch("/api/v1/content/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId: form.eventId,
        prompt: form.prompt,
        type: form.type || "CHOICE",
        imageUrl: form.imageUrl || undefined,
        maxAttempts: form.maxAttempts ? Number(form.maxAttempts) : undefined,
        rewardPoints: form.rewardPoints ? Number(form.rewardPoints) : undefined,
        difficulty: form.difficulty || undefined,
        answers: validAnswers.map((a) => ({ text: a.text, isCorrect: a.isCorrect })),
      }),
    });
    if (res.ok) {
      showToast({ title: "Pregunta creada" });
      reset();
      load();
    } else {
      const err = await res.json().catch(() => ({}));
      showToast({ title: "Error", subtitle: err.message ?? "No se pudo guardar" });
    }
  }

  async function remove(row: QuestionRow): Promise<void> {
    const ok = await confirm({
      title: "Eliminar pregunta",
      message: "¿Seguro que quieres eliminar esta pregunta?",
      confirmText: "Eliminar",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/content/questions/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast({ title: "Pregunta eliminada" });
      load();
    }
  }

  const base =
    "h-10 w-full rounded-lg bg-white px-3 text-sm text-foreground outline-none ring-1 ring-border transition placeholder:text-muted focus:ring-2 focus:ring-primary/40";
  const isText = (form.type ?? "CHOICE") === "TEXT";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold text-foreground">Preguntas</h2>
        <p className="text-sm text-muted">
          Preguntas de elección múltiple o de escribir el nombre de la criatura (con imagen opcional e intentos).
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-foreground">
            {editingId ? "Editar pregunta" : "Nueva pregunta"}
          </h3>
          {editingId && (
            <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-foreground">
              <X className="h-4 w-4" /> Cancelar
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted">Evento *</label>
            <select disabled={!!editingId} value={form.eventId ?? ""} onChange={(e) => set("eventId", e.target.value)} className={`${base} disabled:bg-foreground/5`}>
              <option value="">Seleccionar…</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.name}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted">Enunciado *</label>
            <textarea rows={2} value={form.prompt ?? ""} onChange={(e) => set("prompt", e.target.value)} className={`${base} h-auto py-2`} placeholder="¿Quién es esta criatura?" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Tipo</label>
            <select disabled={!!editingId} value={form.type ?? "CHOICE"} onChange={(e) => set("type", e.target.value)} className={base}>
              {QUESTION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Dificultad</label>
            <select value={form.difficulty ?? ""} onChange={(e) => set("difficulty", e.target.value)} className={base}>
              <option value="">Seleccionar…</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Intentos permitidos</label>
            <input type="number" min={1} value={form.maxAttempts ?? "1"} onChange={(e) => set("maxAttempts", e.target.value)} className={base} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Puntos por acierto</label>
            <input type="number" value={form.rewardPoints ?? ""} onChange={(e) => set("rewardPoints", e.target.value)} className={base} />
          </div>

          <div className="sm:col-span-2 flex items-start gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Imagen (opcional)</label>
              <label className="relative flex h-24 w-20 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl bg-white text-center ring-1 ring-border transition hover:ring-primary/40">
                {form.imageUrl ? (
                  <img src={form.imageUrl} alt="Vista previa" className="h-full w-full object-cover" />
                ) : (
                  <span className="px-2 text-xs text-muted">Subir</span>
                )}
                <input type="file" accept="image/*" className="absolute inset-0 cursor-pointer opacity-0" onChange={(e) => onFile(e.target.files?.[0])} />
              </label>
            </div>
            {form.imageUrl && (
              <button type="button" onClick={() => set("imageUrl", "")} className="mt-6 text-xs font-semibold text-muted hover:text-red-500">
                Quitar imagen
              </button>
            )}
          </div>

          {!editingId && (
            <div className="sm:col-span-2 rounded-xl bg-white/60 p-4 ring-1 ring-border">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
                {isText ? "Respuesta correcta" : "Opciones de respuesta"}
              </p>
              {isText ? (
                <input
                  value={answers[0]?.text ?? ""}
                  onChange={(e) => setAnswers([{ text: e.target.value, isCorrect: true }])}
                  placeholder="Nombre de la criatura"
                  className={base}
                />
              ) : (
                <div className="flex flex-col gap-2">
                  {answers.map((a, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={a.isCorrect}
                        onChange={(e) => setAnswer(i, { isCorrect: e.target.checked })}
                        className="h-4 w-4"
                      />
                      <input value={a.text} onChange={(e) => setAnswer(i, { text: e.target.value })} placeholder={`Opción ${i + 1}`} className={base} />
                      <button type="button" onClick={() => removeAnswer(i)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:text-red-500">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button type="button" onClick={addAnswer} className="inline-flex items-center gap-1 self-start text-sm font-semibold text-primary hover:text-primary/80">
                    <Plus className="h-4 w-4" /> Agregar opción
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button type="button" onClick={submit} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98]">
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? "Guardar cambios" : "Crear pregunta"}
        </button>
      </div>

      <DataTable
        columns={[
          {
            key: "prompt",
            header: "Enunciado",
            render: (r) => (
              <span className="flex items-center gap-2">
                {r.imageUrl && <img src={r.imageUrl} alt="" className="h-7 w-7 rounded object-cover ring-1 ring-border" />}
                <span className="font-medium text-foreground">{r.prompt}</span>
              </span>
            ),
          },
          { key: "type", header: "Tipo", render: (r) => <span className="text-muted">{r.type}</span> },
          { key: "event", header: "Evento", render: (r) => <span className="text-muted">{r.event?.name ?? "—"}</span> },
          { key: "maxAttempts", header: "Intentos", render: (r) => <span className="text-muted">{r.maxAttempts}</span> },
          { key: "rewardPoints", header: "Puntos", render: (r) => <span className="text-muted">{r.rewardPoints ?? "—"}</span> },
          {
            key: "actions",
            header: "Acciones",
            className: "w-1",
            render: (r) => (
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => startEdit(r)} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-primary/10 hover:text-primary" aria-label="Editar">
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => remove(r)} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-500/10 hover:text-red-500" aria-label="Eliminar">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
        rows={rows}
        getRowKey={(r) => r.id}
        searchText={(r) => `${r.prompt} ${r.type} ${r.event?.name ?? ""}`}
        pageSize={10}
        emptyMessage="No hay preguntas."
      />
    </div>
  );
}
