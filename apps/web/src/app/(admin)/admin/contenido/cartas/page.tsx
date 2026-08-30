"use client";

import { useCallback, useEffect, useState } from "react";
import { Layers, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { CardVariantsModal } from "@/components/admin/card-variants-modal";
import { useToast } from "@/components/dashboard/toast";
import { useConfirm } from "@/components/dashboard/confirm";
import { CARD_STATUS } from "@/components/admin/content-options";

interface RefOption {
  id: string;
  label: string;
}

interface VariantEntry {
  id?: string;
  variantId: string;
  artUrl: string;
  probability: string;
}

export default function CardsContentPage(): React.ReactElement {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [creatures, setCreatures] = useState<RefOption[]>([]);
  const [generations, setGenerations] = useState<RefOption[]>([]);
  const [collections, setCollections] = useState<RefOption[]>([]);
  const [rarities, setRarities] = useState<RefOption[]>([]);
  const [variantTypes, setVariantTypes] = useState<RefOption[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});
  const [variants, setVariants] = useState<VariantEntry[]>([]);
  const [initialVariantIds, setInitialVariantIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [variantCard, setVariantCard] = useState<{ id: string; name: string } | null>(null);
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const load = useCallback(async () => {
    const [c, g, co, r, v, cards] = await Promise.all([
      fetch("/api/v1/content/creatures").then((x) => x.json()),
      fetch("/api/v1/content/generations").then((x) => x.json()),
      fetch("/api/v1/content/collections").then((x) => x.json()),
      fetch("/api/v1/content/rarities").then((x) => x.json()),
      fetch("/api/v1/content/variants").then((x) => x.json()),
      fetch("/api/v1/content/cards").then((x) => x.json()),
    ]);
    setCreatures((c as { id: string; name: string }[]).map((x) => ({ id: x.id, label: x.name })));
    setGenerations((g as { id: string; name: string }[]).map((x) => ({ id: x.id, label: x.name })));
    setCollections((co as { id: string; name: string }[]).map((x) => ({ id: x.id, label: x.name })));
    setRarities((r as { id: string; code: string }[]).map((x) => ({ id: x.id, label: x.code })));
    setVariantTypes((v as { id: string; name: string }[]).map((x) => ({ id: x.id, label: x.name })));
    setRows(cards as Record<string, unknown>[]);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function set(name: string, value: string): void {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function reset(): void {
    setForm({});
    setVariants([]);
    setInitialVariantIds([]);
    setEditingId(null);
  }

  async function startEdit(row: Record<string, unknown>): Promise<void> {
    setEditingId(String(row.id));
    setForm({
      creatureId: String(row.creatureId ?? ""),
      generationId: String(row.generationId ?? ""),
      collectionId: String(row.collectionId ?? ""),
      rarityId: String(row.rarityId ?? ""),
      number: String(row.number ?? ""),
      pricePoints: String(row.pricePoints ?? ""),
      status: String(row.status ?? "DRAFT"),
      isSecret: row.isSecret ? "true" : "",
      imageUrl: String(row.imageUrl ?? ""),
    });

    try {
      const res = await fetch(`/api/v1/content/cards/${String(row.id)}/variants`);
      if (res.ok) {
        const data = (await res.json()) as {
          id: string;
          variantId: string;
          artUrl: string | null;
          probability: string | null;
        }[];
        setVariants(
          data.map((x) => ({
            id: x.id,
            variantId: x.variantId,
            artUrl: x.artUrl ?? "",
            probability: x.probability != null ? String(x.probability) : "",
          })),
        );
        setInitialVariantIds(data.map((x) => x.id));
      } else {
        setVariants([]);
        setInitialVariantIds([]);
      }
    } catch {
      setVariants([]);
      setInitialVariantIds([]);
    }
  }

  function addVariant(): void {
    setVariants((prev) => [...prev, { variantId: "", artUrl: "", probability: "" }]);
  }

  function setVariant(i: number, patch: Partial<VariantEntry>): void {
    setVariants((prev) => prev.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));
  }

  function removeVariant(i: number): void {
    setVariants((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function submit(): Promise<void> {
    if (!form.creatureId || !form.generationId || !form.collectionId || !form.rarityId || !form.number) {
      showToast({ title: "Campos incompletos", subtitle: "Criatura, generación, colección, rareza y número son obligatorios" });
      return;
    }
    const payload = {
      creatureId: form.creatureId,
      generationId: form.generationId,
      collectionId: form.collectionId,
      rarityId: form.rarityId,
      number: Number(form.number),
      pricePoints: form.pricePoints ? Number(form.pricePoints) : undefined,
      status: form.status || "DRAFT",
      isSecret: form.isSecret === "true",
      imageUrl: form.imageUrl || undefined,
    };

    if (editingId) {
      const res = await fetch(`/api/v1/content/cards/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast({ title: "Error", subtitle: err.message ?? "No se pudo guardar" });
        return;
      }

      const currentIds = new Set(variants.map((v) => v.id).filter(Boolean) as string[]);
      const removed = initialVariantIds.filter((id) => !currentIds.has(id));
      for (const id of removed) {
        await fetch(`/api/v1/content/cardvariants/${id}`, { method: "DELETE" });
      }
      for (const v of variants) {
        if (!v.variantId) continue;
        await fetch(`/api/v1/content/cards/${editingId}/variants`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            variantId: v.variantId,
            artUrl: v.artUrl || undefined,
            probability: v.probability ? Number(v.probability) : undefined,
          }),
        });
      }

      showToast({ title: "Carta actualizada" });
      reset();
      load();
      return;
    }

    const res = await fetch("/api/v1/content/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast({ title: "Error", subtitle: err.message ?? "No se pudo crear la carta" });
      return;
    }
    const card = await res.json();

    for (const v of variants) {
      if (v.variantId) {
        await fetch(`/api/v1/content/cards/${card.id}/variants`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            variantId: v.variantId,
            artUrl: v.artUrl || undefined,
            probability: v.probability ? Number(v.probability) : undefined,
          }),
        });
      }
    }

    showToast({ title: "Carta creada", subtitle: variants.length ? `${variants.length} variantes añadidas` : undefined });
    reset();
    load();
  }

  async function remove(row: Record<string, unknown>): Promise<void> {
    const ok = await confirm({
      title: "Eliminar carta",
      message: "¿Seguro que quieres eliminar esta carta?",
      confirmText: "Eliminar",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/content/cards/${String(row.id)}`, { method: "DELETE" });
    if (res.ok) {
      showToast({ title: "Carta eliminada" });
      load();
    }
  }

  const base =
    "h-10 w-full rounded-lg bg-white px-3 text-sm text-foreground outline-none ring-1 ring-border transition placeholder:text-muted focus:ring-2 focus:ring-primary/40";

  const usedTypeIds = new Set(variants.map((v) => v.variantId).filter(Boolean));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold text-foreground">Cartas</h2>
        <p className="text-sm text-muted">
          El código se genera automáticamente. Añade variantes de arte (Holo, Full Art, etc.) con su peso de drop.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-foreground">
            {editingId ? "Editar carta" : "Nueva carta"}
          </h3>
          {editingId && (
            <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-foreground">
              <X className="h-4 w-4" /> Cancelar
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Criatura *</label>
            <select value={form.creatureId ?? ""} onChange={(e) => set("creatureId", e.target.value)} className={base}>
              <option value="">Seleccionar…</option>
              {creatures.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Generación *</label>
            <select value={form.generationId ?? ""} onChange={(e) => set("generationId", e.target.value)} className={base}>
              <option value="">Seleccionar…</option>
              {generations.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Colección *</label>
            <select value={form.collectionId ?? ""} onChange={(e) => set("collectionId", e.target.value)} className={base}>
              <option value="">Seleccionar…</option>
              {collections.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Rareza *</label>
            <select value={form.rarityId ?? ""} onChange={(e) => set("rarityId", e.target.value)} className={base}>
              <option value="">Seleccionar…</option>
              {rarities.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Número *</label>
            <input type="number" value={form.number ?? ""} onChange={(e) => set("number", e.target.value)} className={base} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Precio en puntos</label>
            <input type="number" value={form.pricePoints ?? ""} onChange={(e) => set("pricePoints", e.target.value)} className={base} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Estado</label>
            <select value={form.status ?? "DRAFT"} onChange={(e) => set("status", e.target.value)} className={base}>
              {CARD_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Secreta</label>
            <button
              type="button"
              onClick={() => set("isSecret", form.isSecret === "true" ? "" : "true")}
              className={`flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium ring-1 ring-border transition ${
                form.isSecret === "true" ? "bg-primary/15 text-primary" : "bg-white text-muted"
              }`}
            >
              <span className={`h-4 w-7 rounded-full p-0.5 transition ${form.isSecret === "true" ? "bg-primary" : "bg-foreground/20"}`}>
                <span className={`block h-3 w-3 rounded-full bg-white transition ${form.isSecret === "true" ? "translate-x-3" : ""}`} />
              </span>
              {form.isSecret === "true" ? "Sí" : "No"}
            </button>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted">Imagen base (Normal)</label>
            <ImageInput value={form.imageUrl ?? ""} onChange={(v) => set("imageUrl", v)} />
          </div>

          <div className="sm:col-span-2 rounded-xl bg-white/60 p-4 ring-1 ring-border">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Variantes de arte</p>
              <button type="button" onClick={addVariant} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary/80">
                <Plus className="h-4 w-4" /> Agregar variante
              </button>
            </div>
            {variants.length === 0 && (
              <p className="text-xs text-muted">Sin variantes. Añade Holo, Full Art, etc. con su arte y peso.</p>
            )}
            <div className="flex flex-col gap-2">
              {variants.map((v, i) => (
                <div key={i} className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className="mb-1 block text-xs font-medium text-muted">Tipo</label>
                    <select
                      value={v.variantId}
                      onChange={(e) => setVariant(i, { variantId: e.target.value })}
                      className={base}
                    >
                      <option value="">Seleccionar…</option>
                      {variantTypes
                        .filter((t) => !usedTypeIds.has(t.id) || t.id === v.variantId)
                        .map((t) => (
                          <option key={t.id} value={t.id}>{t.label}</option>
                        ))}
                    </select>
                  </div>
                  <div className="w-32">
                    <label className="mb-1 block text-xs font-medium text-muted">Peso (drop)</label>
                    <input
                      type="number"
                      placeholder="ej. 15"
                      value={v.probability}
                      onChange={(e) => setVariant(i, { probability: e.target.value })}
                      className={base}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted">Arte</label>
                    <ImageInput value={v.artUrl} onChange={(val) => setVariant(i, { artUrl: val })} />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeVariant(i)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-red-500/10 hover:text-red-500"
                    aria-label="Quitar"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={submit}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98]"
        >
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? "Guardar cambios" : "Crear carta"}
        </button>
      </div>

      <DataTable
        columns={[
          {
            key: "code",
            header: "Código",
            sortValue: (r) => String(r.code),
            render: (r) => <span className="font-mono text-xs font-medium text-foreground">{String(r.code)}</span>,
          },
          {
            key: "image",
            header: "Img",
            render: (r) =>
              r.imageUrl ? (
                <img src={String(r.imageUrl)} alt="" className="h-9 w-7 rounded object-cover ring-1 ring-border" />
              ) : (
                <span className="text-xs text-muted">—</span>
              ),
          },
          {
            key: "creature",
            header: "Criatura",
            render: (r) => <span className="text-foreground">{((r.creature as { name?: string })?.name) ?? "—"}</span>,
          },
          {
            key: "variants",
            header: "Variantes",
            render: (r) => {
              const count = Number((r._count as { variants?: number })?.variants ?? 0);
              return count > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/15 px-2.5 py-1 text-xs font-semibold text-violet-600">
                  <Layers className="h-3 w-3" /> {count}
                </span>
              ) : (
                <span className="text-xs text-muted">—</span>
              );
            },
          },
          { key: "number", header: "N°", sortValue: (r) => Number(r.number), render: (r) => <span className="text-muted">{String(r.number)}</span> },
          { key: "status", header: "Estado", render: (r) => <span className="text-muted">{String(r.status)}</span> },
          {
            key: "actions",
            header: "Acciones",
            className: "w-1",
            render: (r) => (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setVariantCard({ id: String(r.id), name: String(((r.creature as { name?: string })?.name) ?? String(r.code)) })
                  }
                  className="flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-primary ring-1 ring-primary/30 transition hover:bg-primary/10"
                >
                  <Layers className="h-3.5 w-3.5" /> Variantes
                </button>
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
        searchText={(r) => `${String(r.code)} ${((r.creature as { name?: string })?.name) ?? ""}`}
        pageSize={10}
        emptyMessage="No hay cartas."
      />

      {variantCard && (
        <CardVariantsModal
          cardId={variantCard.id}
          cardName={variantCard.name}
          onClose={() => setVariantCard(null)}
        />
      )}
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
      <label className="relative flex h-20 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-white text-center ring-1 ring-border transition hover:ring-primary/40">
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
