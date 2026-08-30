"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { useToast } from "@/components/dashboard/toast";

interface VariantType {
  id: string;
  code: string;
  name: string;
  order: number;
}

interface CardVariantRow {
  id: string;
  artUrl: string | null;
  animation: string | null;
  probability: string | null;
  variant: VariantType;
}

export function CardVariantsModal({
  cardId,
  cardName,
  onClose,
}: {
  cardId: string;
  cardName: string;
  onClose: () => void;
}): React.ReactElement {
  const [types, setTypes] = useState<VariantType[]>([]);
  const [rows, setRows] = useState<CardVariantRow[]>([]);
  const [selectedType, setSelectedType] = useState("");
  const [art, setArt] = useState("");
  const [probability, setProbability] = useState("");
  const { showToast } = useToast();

  const load = useCallback(async () => {
    const [t, r] = await Promise.all([
      fetch("/api/v1/content/variants").then((res) => res.json()),
      fetch(`/api/v1/content/cards/${cardId}/variants`).then((res) => res.json()),
    ]);
    setTypes(t as VariantType[]);
    setRows(r as CardVariantRow[]);
  }, [cardId]);

  useEffect(() => {
    load();
  }, [load]);

  function onFile(file: File | undefined): void {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setArt(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function add(): Promise<void> {
    if (!selectedType || !art) {
      showToast({ title: "Selecciona el tipo y sube el arte" });
      return;
    }
    const res = await fetch(`/api/v1/content/cards/${cardId}/variants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variantId: selectedType,
        artUrl: art,
        probability: probability ? Number(probability) : undefined,
      }),
    });
    if (res.ok) {
      showToast({ title: "Variante guardada" });
      setSelectedType("");
      setArt("");
      setProbability("");
      load();
    }
  }

  async function remove(id: string): Promise<void> {
    const res = await fetch(`/api/v1/content/cardvariants/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast({ title: "Variante eliminada" });
      load();
    }
  }

  const usedTypeIds = new Set(rows.map((r) => r.variant.id));
  const availableTypes = types.filter((t) => !usedTypeIds.has(t.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.15em] text-foreground">
            Variantes de arte · {cardName}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-foreground/5 hover:text-foreground"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-5">
          <div className="mb-4 flex items-end gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-medium text-muted">Tipo de variante</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="h-10 w-full rounded-lg bg-white px-3 text-sm text-foreground ring-1 ring-border outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="">Seleccionar…</option>
                {availableTypes.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="w-28">
              <label className="mb-1 block text-xs font-medium text-muted">Peso (drop)</label>
              <input
                type="number"
                placeholder="ej. 15"
                value={probability}
                onChange={(e) => setProbability(e.target.value)}
                className="h-10 w-full rounded-lg bg-white px-3 text-sm text-foreground ring-1 ring-border outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Arte</label>
              <label className="relative flex h-16 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-white text-center ring-1 ring-border hover:ring-primary/40">
                {art ? (
                  <img src={art} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="px-1 text-[10px] text-muted">Subir</span>
                )}
                <input
                  type="file"
                  accept="image/*,video/*"
                  className="absolute inset-0 cursor-pointer opacity-0"
                  onChange={(e) => onFile(e.target.files?.[0])}
                />
              </label>
            </div>
            <button
              type="button"
              onClick={add}
              className="flex h-10 items-center gap-1 rounded-lg bg-primary px-3 text-sm font-semibold text-white transition hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" /> Agregar
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {rows.length === 0 && (
              <p className="py-6 text-center text-sm text-muted">
                Esta carta aún no tiene variantes de arte.
              </p>
            )}
            {rows.map((r) => (
              <div key={r.id} className="flex items-center gap-3 rounded-xl bg-white/70 p-2 ring-1 ring-border">
                {r.artUrl ? (
                  <img src={r.artUrl} alt={r.variant.name} className="h-12 w-9 rounded object-cover ring-1 ring-border" />
                ) : (
                  <span className="flex h-12 w-9 items-center justify-center rounded bg-foreground/5 text-[10px] text-muted">—</span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">{r.variant.name}</p>
                  <p className="text-xs text-muted">
                    {r.variant.code}
                    {r.probability != null ? ` · peso ${r.probability}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(r.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-500/10 hover:text-red-500"
                  aria-label="Eliminar"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
