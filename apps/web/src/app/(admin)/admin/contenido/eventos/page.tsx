"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Save, Trash2, Pencil, X } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { useToast } from "@/components/dashboard/toast";
import { useConfirm } from "@/components/dashboard/confirm";
import { EVENT_TYPES, PUBLISH_STATUS } from "@/components/admin/content-options";

interface StreakMilestoneInput {
  day: string;
  type: string;
  amount: string;
}

interface EventRow {
  id: string;
  code: string;
  name: string;
  type: string;
  status: string;
  description?: string | null;
  bannerUrl?: string | null;
  rewards: { type?: string; amount?: number; refId?: string } | null;
  rules?: { milestones?: { day: number; type: string; amount: number }[] } | null;
  _count?: { questions?: number };
}

export default function EventsContentPage(): React.ReactElement {
  const [rows, setRows] = useState<EventRow[]>([]);
  const [packs, setPacks] = useState<{ id: string; name: string }[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [milestones, setMilestones] = useState<StreakMilestoneInput[]>([]);
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const load = useCallback(async () => {
    const [data, packsData] = await Promise.all([
      fetch("/api/v1/content/events").then((r) => r.json()),
      fetch("/api/v1/packs").then((r) => r.json()),
    ]);
    setRows(data as EventRow[]);
    setPacks(packsData as { id: string; name: string }[]);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function set(name: string, value: string): void {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function reset(): void {
    setForm({});
    setMilestones([]);
    setEditingId(null);
  }

  function startEdit(row: EventRow): void {
    setEditingId(row.id);
    setForm({
      name: row.name,
      type: row.type,
      status: row.status,
      description: row.description ?? "",
      bannerUrl: row.bannerUrl ?? "",
      rewardType: row.rewards?.type ?? "",
      rewardAmount: row.rewards?.amount != null ? String(row.rewards.amount) : "",
      rewardRefId: row.rewards?.refId ?? "",
    });
    setMilestones(
      (row.rules?.milestones ?? []).map((m) => ({
        day: String(m.day),
        type: m.type ?? "POINTS",
        amount: m.amount != null ? String(m.amount) : "",
      })),
    );
  }

  function addMilestone(): void {
    setMilestones((prev) => [...prev, { day: "", type: "POINTS", amount: "" }]);
  }

  function updateMilestone(index: number, patch: Partial<StreakMilestoneInput>): void {
    setMilestones((prev) =>
      prev.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    );
  }

  function removeMilestone(index: number): void {
    setMilestones((prev) => prev.filter((_, i) => i !== index));
  }

  function payload(): Record<string, unknown> | null {
    if (!form.name?.trim()) {
      showToast({ title: "Campos incompletos", subtitle: "El nombre es obligatorio" });
      return null;
    }
    const rewards =
      form.rewardType && form.rewardType !== ""
        ? {
            type: form.rewardType,
            amount: form.rewardAmount ? Number(form.rewardAmount) : undefined,
            refId: form.rewardRefId || undefined,
          }
        : undefined;

    const isStreak = (form.type || "SPECIAL") === "STREAK";
    const rules = isStreak
      ? {
          milestones: milestones
            .filter((m) => Number(m.day) > 0)
            .map((m) => ({
              day: Number(m.day),
              type: m.type === "PACK" ? "PACK" : "POINTS",
              amount: m.amount ? Number(m.amount) : 0,
            })),
        }
      : undefined;

    return {
      name: form.name,
      type: form.type || "SPECIAL",
      status: form.status || "DRAFT",
      description: form.description || undefined,
      bannerUrl: form.bannerUrl || undefined,
      rewards,
      rules,
    };
  }

  async function submit(): Promise<void> {
    const data = payload();
    if (!data) return;
    const res = await fetch(editingId ? `/api/v1/content/events/${editingId}` : "/api/v1/content/events", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      showToast({ title: editingId ? "Evento actualizado" : "Evento creado" });
      reset();
      load();
    } else {
      const err = await res.json().catch(() => ({}));
      showToast({ title: "Error", subtitle: err.message ?? "No se pudo guardar" });
    }
  }

  async function remove(row: EventRow): Promise<void> {
    const ok = await confirm({
      title: "Eliminar evento",
      message: "¿Seguro que quieres eliminar este evento?",
      confirmText: "Eliminar",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/content/events/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast({ title: "Evento eliminado" });
      load();
    } else {
      const err = await res.json().catch(() => ({}));
      showToast({ title: "No se pudo eliminar", subtitle: err.message ?? "" });
    }
  }

  const base =
    "h-10 w-full rounded-lg bg-white px-3 text-sm text-foreground outline-none ring-1 ring-border transition placeholder:text-muted focus:ring-2 focus:ring-primary/40";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold text-foreground">Eventos</h2>
        <p className="text-sm text-muted">Eventos con preguntas y recompensas. El código se genera automáticamente.</p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-foreground">
            {editingId ? "Editar evento" : "Nuevo evento"}
          </h3>
          {editingId && (
            <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-foreground">
              <X className="h-4 w-4" /> Cancelar
            </button>
          )}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Nombre *</label>
            <input value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} className={base} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Tipo</label>
            <select value={form.type ?? ""} onChange={(e) => set("type", e.target.value)} className={base}>
              <option value="">Seleccionar…</option>
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Estado</label>
            <select value={form.status ?? ""} onChange={(e) => set("status", e.target.value)} className={base}>
              {PUBLISH_STATUS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Banner</label>
            <div className="flex items-start gap-4">
              <label className="group relative flex h-24 w-20 shrink-0 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl bg-white text-center ring-1 ring-border transition hover:ring-primary/40">
                {form.bannerUrl ? (
                  <img src={form.bannerUrl} alt="Banner" className="h-full w-full object-cover" />
                ) : (
                  <span className="px-2 text-xs text-muted">Subir imagen</span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 cursor-pointer opacity-0"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => set("bannerUrl", reader.result as string);
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              {form.bannerUrl && (
                <button
                  type="button"
                  onClick={() => set("bannerUrl", "")}
                  className="text-xs font-semibold text-muted underline-offset-2 hover:text-red-500 hover:underline"
                >
                  Quitar
                </button>
              )}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted">Descripción</label>
            <textarea rows={2} value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} className={`${base} h-auto py-2`} />
          </div>

          {form.type === "STREAK" && (
            <div className="sm:col-span-2 rounded-xl bg-white/60 p-4 ring-1 ring-border">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted">
                    Premios de racha
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Define en qué día se entrega cada premio (ej. día 3: +50 pts, día 7: 1 sobre).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addMilestone}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4" />
                  Añadir premio
                </button>
              </div>

              {milestones.length === 0 ? (
                <p className="rounded-lg bg-foreground/5 px-3 py-4 text-center text-sm text-muted">
                  Aún no hay premios. Añade al menos uno para configurar la racha.
                </p>
              ) : (
                <div className="space-y-2">
                  {milestones.map((m, i) => (
                    <div key={i} className="grid grid-cols-[80px_1fr_120px_40px] items-center gap-2">
                      <div>
                        <label className="mb-1 block text-[10px] font-medium text-muted">Día</label>
                        <input
                          type="number"
                          min={1}
                          placeholder="3"
                          value={m.day}
                          onChange={(e) => updateMilestone(i, { day: e.target.value })}
                          className={base}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-medium text-muted">Premio</label>
                        <select
                          value={m.type}
                          onChange={(e) => updateMilestone(i, { type: e.target.value })}
                          className={base}
                        >
                          <option value="POINTS">Puntos</option>
                          <option value="PACK">Sobres</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-medium text-muted">Cantidad</label>
                        <input
                          type="number"
                          min={1}
                          placeholder="1"
                          value={m.amount}
                          onChange={(e) => updateMilestone(i, { amount: e.target.value })}
                          className={base}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMilestone(i)}
                        className="mt-4 flex h-10 w-10 items-center justify-center rounded-lg text-muted transition hover:bg-red-500/10 hover:text-red-500"
                        aria-label="Quitar premio"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {form.type !== "STREAK" && (
            <div className="sm:col-span-2 rounded-xl bg-white/60 p-4 ring-1 ring-border">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Recompensa global (por acertar todo)</p>
              <div className="grid gap-4 sm:grid-cols-3">
                <select value={form.rewardType ?? ""} onChange={(e) => set("rewardType", e.target.value)} className={base}>
                  <option value="">Sin recompensa global</option>
                  <option value="POINTS">Puntos</option>
                  <option value="PACK">Sobre</option>
                </select>
                <input type="number" placeholder="Cantidad" value={form.rewardAmount ?? ""} onChange={(e) => set("rewardAmount", e.target.value)} className={base} />
                {form.rewardType === "PACK" && (
                  <select value={form.rewardRefId ?? ""} onChange={(e) => set("rewardRefId", e.target.value)} className={base}>
                    <option value="">Seleccionar sobre…</option>
                    {packs.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          )}
        </div>
        <button type="button" onClick={submit} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98]">
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? "Guardar cambios" : "Crear evento"}
        </button>
      </div>

      <DataTable
        columns={[
          { key: "code", header: "Código", sortValue: (r) => r.code, render: (r) => <span className="font-mono text-xs font-medium text-foreground">{r.code}</span> },
          { key: "name", header: "Nombre", render: (r) => <span className="font-medium text-foreground">{r.name}</span> },
          { key: "type", header: "Tipo", render: (r) => <span className="text-muted">{r.type}</span> },
          { key: "questions", header: "Preguntas", render: (r) => <span className="text-muted">{r._count?.questions ?? 0}</span> },
          { key: "status", header: "Estado", render: (r) => <span className="text-muted">{r.status}</span> },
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
        searchText={(r) => `${r.code} ${r.name} ${r.type}`}
        pageSize={10}
        emptyMessage="No hay eventos."
      />
    </div>
  );
}
