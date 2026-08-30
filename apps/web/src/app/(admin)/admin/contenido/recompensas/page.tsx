"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { useToast } from "@/components/dashboard/toast";
import { useConfirm } from "@/components/dashboard/confirm";
import { REWARD_TYPES, REWARD_TYPE_LABELS } from "@/components/admin/content-options";

interface RefOption {
  id: string;
  label: string;
  image: string | null;
}

const COSMETIC_TYPES = ["AVATAR", "FRAME", "BACKGROUND", "ICON"];

export default function RewardsContentPage(): React.ReactElement {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [packs, setPacks] = useState<RefOption[]>([]);
  const [cards, setCards] = useState<RefOption[]>([]);
  const [cosmetics, setCosmetics] = useState<(RefOption & { type: string })[]>([]);
  const [cardVariants, setCardVariants] = useState<RefOption[]>([]);
  const [selectedCardId, setSelectedCardId] = useState("");
  const [form, setForm] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const load = useCallback(async () => {
    const [r, p, c, co] = await Promise.all([
      fetch("/api/v1/content/rewards").then((x) => x.json()),
      fetch("/api/v1/packs").then((x) => x.json()),
      fetch("/api/v1/content/cards").then((x) => x.json()),
      fetch("/api/v1/content/cosmetics").then((x) => x.json()),
    ]);
    setRows(r as Record<string, unknown>[]);
    setPacks((p as { id: string; name: string; imageUrl: string | null }[]).map((x) => ({ id: x.id, label: x.name, image: x.imageUrl })));
    setCards(
      (c as { id: string; creature: { name: string }; code: string; imageUrl: string | null }[]).map((x) => ({
        id: x.id,
        label: `${x.creature.name} (${x.code})`,
        image: x.imageUrl,
      })),
    );
    setCosmetics(
      (co as { id: string; name: string; type: string; imageUrl: string | null }[]).map((x) => ({
        id: x.id,
        label: `${x.name} · ${x.type}`,
        image: x.imageUrl,
        type: x.type,
      })),
    );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function set(name: string, value: string): void {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function reset(): void {
    setForm({});
    setEditingId(null);
    setSelectedCardId("");
    setCardVariants([]);
  }

  async function onTypeChange(t: string): Promise<void> {
    setForm((prev) => ({ ...prev, type: t, refId: "" }));
    setSelectedCardId("");
    setCardVariants([]);
  }

  async function onSelectCard(cardId: string): Promise<void> {
    setSelectedCardId(cardId);
    setForm((prev) => ({ ...prev, refId: "" }));
    const card = cards.find((c) => c.id === cardId);
    try {
      const res = await fetch(`/api/v1/content/cards/${cardId}/variants`);
      if (res.ok) {
        const data = (await res.json()) as { id: string; variant: { name: string }; artUrl: string | null }[];
        const opts: RefOption[] = data.map((v) => ({ id: v.id, label: v.variant.name, image: v.artUrl ?? card?.image ?? null }));
        setCardVariants(opts);
        if (opts.length > 0) {
          setForm((prev) => ({ ...prev, refId: opts[0]!.id, imageUrl: opts[0]!.image ?? prev.imageUrl ?? "" }));
        }
      } else {
        setCardVariants([]);
      }
    } catch {
      setCardVariants([]);
    }
  }

  function onSelectRef(id: string, image: string | null): void {
    setForm((prev) => ({ ...prev, refId: id, imageUrl: image ?? prev.imageUrl ?? "" }));
  }

  async function startEdit(row: Record<string, unknown>): Promise<void> {
    setEditingId(String(row.id));
    setForm({
      name: String(row.name ?? ""),
      type: String(row.type ?? "PACK"),
      pricePoints: String(row.pricePoints ?? ""),
      stock: row.stock != null ? String(row.stock) : "",
      amount: row.amount != null ? String(row.amount) : "",
      refId: String(row.refId ?? ""),
      imageUrl: String(row.imageUrl ?? ""),
      description: String(row.description ?? ""),
    });
    setCardVariants([]);

    if (row.type === "CARD" && row.refId) {
      try {
        const cvRes = await fetch(`/api/v1/content/cardvariants/${String(row.refId)}`);
        if (cvRes.ok) {
          const cv = (await cvRes.json()) as { card: { id: string } };
          setSelectedCardId(cv.card.id);
          const vRes = await fetch(`/api/v1/content/cards/${cv.card.id}/variants`);
          if (vRes.ok) {
            const data = (await vRes.json()) as { id: string; variant: { name: string }; artUrl: string | null }[];
            setCardVariants(data.map((v) => ({ id: v.id, label: v.variant.name, image: v.artUrl ?? String(row.imageUrl ?? "") })));
          }
        }
      } catch {
        /* ignore */
      }
    }
  }

  async function submit(): Promise<void> {
    if (!form.name?.trim()) {
      showToast({ title: "Campos incompletos", subtitle: "El nombre es obligatorio" });
      return;
    }
    if (!form.pricePoints) {
      showToast({ title: "Campos incompletos", subtitle: "El precio en puntos es obligatorio" });
      return;
    }

    const type = form.type || "PACK";
    const payload: Record<string, unknown> = {
      name: form.name,
      type,
      pricePoints: Number(form.pricePoints),
      stock: form.stock ? Number(form.stock) : undefined,
      amount: form.amount ? Number(form.amount) : undefined,
      refId: ["PACK", "CARD", "COSMETIC", "TITLE"].includes(type) ? (form.refId || undefined) : undefined,
      imageUrl: form.imageUrl || undefined,
      description: form.description || undefined,
    };

    const res = await fetch(editingId ? `/api/v1/content/rewards/${editingId}` : "/api/v1/content/rewards", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      showToast({ title: editingId ? "Recompensa actualizada" : "Recompensa creada" });
      reset();
      load();
    } else {
      const err = await res.json().catch(() => ({}));
      showToast({ title: "Error", subtitle: err.message ?? "No se pudo guardar" });
    }
  }

  async function remove(row: Record<string, unknown>): Promise<void> {
    const ok = await confirm({
      title: "Eliminar recompensa",
      message: "¿Seguro que quieres eliminar esta recompensa?",
      confirmText: "Eliminar",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/content/rewards/${String(row.id)}`, { method: "DELETE" });
    if (res.ok) {
      showToast({ title: "Recompensa eliminada" });
      load();
    }
  }

  const base =
    "h-10 w-full rounded-lg bg-white px-3 text-sm text-foreground outline-none ring-1 ring-border transition placeholder:text-muted focus:ring-2 focus:ring-primary/40";
  const type = form.type ?? "PACK";
  const cosmeticFiltered = type === "TITLE" ? cosmetics.filter((c) => c.type === "TITLE") : cosmetics.filter((c) => COSMETIC_TYPES.includes(c.type));
  const amountLabel = type === "MONEY" ? "Monto (USD)" : type === "PACK" ? "Cantidad de sobres" : "Cantidad";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold text-foreground">Recompensas</h2>
        <p className="text-sm text-muted">
          Premios canjeables con puntos. Cada recompensa tiene su propia imagen con diseño de carta.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-foreground">
            {editingId ? "Editar recompensa" : "Nueva recompensa"}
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
            <select value={type} onChange={(e) => onTypeChange(e.target.value)} className={base}>
              {REWARD_TYPES.map((t) => (
                <option key={t} value={t}>{REWARD_TYPE_LABELS[t] ?? t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Precio en puntos *</label>
            <input type="number" value={form.pricePoints ?? ""} onChange={(e) => set("pricePoints", e.target.value)} className={base} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Stock (vacío = ilimitado)</label>
            <input type="number" value={form.stock ?? ""} onChange={(e) => set("stock", e.target.value)} className={base} />
          </div>

          {type === "MONEY" && (
            <div className="sm:col-span-2 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-700 ring-1 ring-amber-500/30">
              Aviso legal: el depósito lo realiza el administrador y puede tardar hasta 7 días hábiles en acreditarse.
            </div>
          )}

          {type === "PACK" && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted">Sobre</label>
              <select value={form.refId ?? ""} onChange={(e) => onSelectRef(e.target.value, packs.find((p) => p.id === e.target.value)?.image ?? null)} className={base}>
                <option value="">Seleccionar…</option>
                {packs.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </div>
          )}

          {type === "CARD" && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted">Carta</label>
              <select value={selectedCardId} onChange={(e) => onSelectCard(e.target.value)} className={base}>
                <option value="">Seleccionar…</option>
                {cards.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
              {cardVariants.length > 0 && (
                <div className="mt-3">
                  <label className="mb-1 block text-xs font-medium text-muted">Variante de arte</label>
                  <select value={form.refId ?? ""} onChange={(e) => onSelectRef(e.target.value, cardVariants.find((v) => v.id === e.target.value)?.image ?? null)} className={base}>
                    <option value="">Seleccionar…</option>
                    {cardVariants.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
                  </select>
                </div>
              )}
            </div>
          )}

          {(type === "COSMETIC" || type === "TITLE") && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted">
                {type === "TITLE" ? "Título" : "Cosmético"}
              </label>
              <select value={form.refId ?? ""} onChange={(e) => onSelectRef(e.target.value, cosmeticFiltered.find((c) => c.id === e.target.value)?.image ?? null)} className={base}>
                <option value="">Seleccionar…</option>
                {cosmeticFiltered.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </div>
          )}

          {type !== "COSMETIC" && type !== "TITLE" && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted">{amountLabel}</label>
              <input type="number" value={form.amount ?? ""} onChange={(e) => set("amount", e.target.value)} className={base} />
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted">Imagen de referencia (diseño de carta)</label>
            <ImageInput value={form.imageUrl ?? ""} onChange={(v) => set("imageUrl", v)} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted">Descripción</label>
            <textarea rows={2} value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} className={`${base} h-auto py-2`} />
          </div>
        </div>

        <button type="button" onClick={submit} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98]">
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? "Guardar cambios" : "Crear recompensa"}
        </button>
      </div>

      <DataTable
        columns={[
          {
            key: "image",
            header: "Img",
            render: (r) =>
              r.imageUrl ? (
                <img src={String(r.imageUrl)} alt="" className="h-10 w-8 rounded object-cover ring-1 ring-border" />
              ) : (
                <span className="text-xs text-muted">—</span>
              ),
          },
          {
            key: "name",
            header: "Nombre",
            render: (r) => <span className="font-medium text-foreground">{String(r.name ?? "—")}</span>,
          },
          {
            key: "type",
            header: "Tipo",
            render: (r) => (
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                {REWARD_TYPE_LABELS[String(r.type)] ?? String(r.type)}
              </span>
            ),
          },
          {
            key: "pricePoints",
            header: "Precio",
            sortValue: (r) => Number(r.pricePoints ?? 0),
            render: (r) => <span className="font-semibold text-primary">{String(r.pricePoints ?? "—")} pts</span>,
          },
          {
            key: "stock",
            header: "Stock",
            render: (r) =>
              r.stock != null ? (
                <span className="text-muted">{String(r.remaining)} / {String(r.stock)}</span>
              ) : (
                <span className="text-muted">∞</span>
              ),
          },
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
        getRowKey={(r) => String(r.id)}
        searchText={(r) => `${String(r.name ?? "")} ${String(r.type)}`}
        pageSize={10}
        emptyMessage="No hay recompensas."
      />
    </div>
  );
}

function ImageInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}): React.ReactElement {
  function onFile(file: File | undefined): void {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex items-start gap-2">
      <label className="relative flex h-24 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-white text-center ring-1 ring-border transition hover:ring-primary/40">
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="px-1 text-[10px] text-muted">Subir</span>
        )}
        <input type="file" accept="image/*,video/*" className="absolute inset-0 cursor-pointer opacity-0" onChange={(e) => onFile(e.target.files?.[0])} />
      </label>
      {value && (
        <button type="button" onClick={() => onChange("")} className="text-xs font-semibold text-muted hover:text-red-500">
          Quitar
        </button>
      )}
    </div>
  );
}
