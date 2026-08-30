"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { DataTable, type DataTableColumn } from "./data-table";
import { useToast } from "@/components/dashboard/toast";
import { useConfirm } from "@/components/dashboard/confirm";

export type FieldType = "text" | "textarea" | "number" | "select" | "switch" | "image";

export interface CrudField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  createOnly?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  span?: "full" | "half";
}

export interface CrudReference {
  endpoint: string;
  valueKey: string;
  labelKey: string;
}

interface CrudManagerProps {
  title: string;
  description?: string;
  endpoint: string;
  fields: CrudField[];
  columns: DataTableColumn<Record<string, unknown>>[];
  references?: Record<string, CrudReference>;
  searchText: (row: Record<string, unknown>) => string;
  getRowKey: (row: Record<string, unknown>) => string;
  pageSize?: number;
  rowActions?: (row: Record<string, unknown>) => React.ReactNode;
}

type Row = Record<string, unknown>;
type OptionsMap = Record<string, { value: string; label: string }[]>;

export function CrudManager({
  title,
  description,
  endpoint,
  fields,
  columns,
  references = {},
  searchText,
  getRowKey,
  pageSize = 10,
  rowActions,
}: CrudManagerProps): React.ReactElement {
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [options, setOptions] = useState<OptionsMap>({});
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const load = useCallback(async () => {
    try {
      const res = await fetch(endpoint);
      if (res.ok) {
        const data = (await res.json()) as Row[];
        setRows(data);
      }
    } catch {
      /* ignore */
    }
  }, [endpoint]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const entries = Object.entries(references);
    if (entries.length === 0) return;
    let active = true;
    (async () => {
      const next: OptionsMap = {};
      for (const [field, ref] of entries) {
        try {
          const res = await fetch(ref.endpoint);
          if (res.ok) {
            const data = (await res.json()) as Row[];
            next[field] = data.map((d) => ({
              value: String(d[ref.valueKey]),
              label: String(d[ref.labelKey] ?? d[ref.valueKey]),
            }));
          }
        } catch {
          /* ignore */
        }
      }
      if (active) setOptions(next);
    })();
    return () => {
      active = false;
    };
  }, [references]);

  function resetForm(): void {
    setForm({});
    setEditingId(null);
  }

  function startEdit(row: Row): void {
    setEditingId(String(row.id));
    const next: Record<string, unknown> = {};
    for (const field of fields) {
      next[field.name] = row[field.name] ?? "";
    }
    setForm(next);
  }

  function serialize(): Row | null {
    const out: Row = {};
    const isEdit = editingId !== null;
    for (const field of fields) {
      if (isEdit && field.createOnly) continue;
      const raw = form[field.name];
      const empty = raw === undefined || raw === null || raw === "";
      if (empty) {
        if (field.required) {
          showToast({ title: "Campos incompletos", subtitle: `"${field.label}" es obligatorio` });
          return null;
        }
        continue;
      }
      if (field.type === "number") {
        out[field.name] = Number(raw);
      } else if (field.type === "switch") {
        out[field.name] = raw === true || raw === "true";
      } else {
        out[field.name] = raw;
      }
    }
    return out;
  }

  async function submit(): Promise<void> {
    const payload = serialize();
    if (!payload) return;

    const isEdit = editingId !== null;
    const res = await fetch(isEdit ? `${endpoint}/${editingId}` : endpoint, {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      showToast({
        title: isEdit ? "Registro actualizado" : "Registro creado",
        subtitle: title,
      });
      resetForm();
      load();
    } else {
      const data = await res.json().catch(() => ({}));
      showToast({
        title: "Error",
        subtitle: data.message ?? "No se pudo guardar",
      });
    }
  }

  async function remove(row: Row): Promise<void> {
    const ok = await confirm({
      title: "Eliminar registro",
      message: "¿Seguro que quieres eliminar este registro? Esta acción no se puede deshacer.",
      confirmText: "Eliminar",
    });
    if (!ok) return;
    const res = await fetch(`${endpoint}/${String(row.id)}`, { method: "DELETE" });
    if (res.ok) {
      showToast({ title: "Registro eliminado", subtitle: title });
      load();
    } else {
      const data = await res.json().catch(() => ({}));
      showToast({ title: "No se pudo eliminar", subtitle: data.message ?? "" });
    }
  }

  const actionColumn: DataTableColumn<Row> = {
    key: "actions",
    header: "Acciones",
    className: "w-1",
    render: (row) => (
      <div className="flex items-center gap-2">
        {rowActions?.(row)}
        <button
          type="button"
          onClick={() => startEdit(row)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-primary/10 hover:text-primary"
          aria-label="Editar"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => remove(row)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-red-500/10 hover:text-red-500"
          aria-label="Eliminar"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    ),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-3xl font-bold text-foreground">{title}</h2>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-foreground">
            {editingId ? "Editar registro" : "Nuevo registro"}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-sm font-semibold text-muted transition hover:text-foreground"
            >
              <X className="h-4 w-4" />
              Cancelar
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div
              key={field.name}
              className={field.type === "textarea" || field.span === "full" ? "sm:col-span-2" : ""}
            >
              <label className="mb-1 block text-xs font-medium text-muted">
                {field.label}
                {field.required && <span className="text-red-500"> *</span>}
              </label>
              {renderField(field, form, setForm, options, editingId !== null)}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={submit}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_8px_24px_rgba(13,148,136,0.28)] transition hover:bg-primary/90 active:scale-[0.98]"
        >
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingId ? "Guardar cambios" : "Crear"}
        </button>
      </div>

      <DataTable
        columns={[...columns, actionColumn]}
        rows={rows}
        getRowKey={getRowKey}
        searchText={searchText}
        pageSize={pageSize}
        emptyMessage="No hay registros."
      />
    </div>
  );
}

function renderField(
  field: CrudField,
  form: Record<string, unknown>,
  setForm: (updater: (prev: Record<string, unknown>) => Record<string, unknown>) => void,
  options: OptionsMap,
  editing: boolean,
): React.ReactNode {
  const value = form[field.name];
  const disabled = Boolean(editing && field.createOnly);
  const base =
    "h-10 w-full rounded-lg bg-white px-3 text-sm text-foreground outline-none ring-1 ring-border transition placeholder:text-muted focus:ring-2 focus:ring-primary/40";

  if (field.type === "image") {
    return <ImageField field={field} value={value} disabled={disabled} setForm={setForm} />;
  }

  if (field.type === "textarea") {
    return (
      <textarea
        rows={3}
        disabled={disabled}
        value={String(value ?? "")}
        placeholder={field.placeholder}
        onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
        className={`${base} h-auto py-2 disabled:cursor-not-allowed disabled:bg-foreground/5 disabled:text-muted`}
      />
    );
  }

  if (field.type === "number") {
    return (
      <input
        type="number"
        disabled={disabled}
        value={value === undefined || value === null ? "" : String(value)}
        placeholder={field.placeholder}
        onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
        className={`${base} disabled:cursor-not-allowed disabled:bg-foreground/5 disabled:text-muted`}
      />
    );
  }

  if (field.type === "switch") {
    const checked = value === true || value === "true";
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => setForm((prev) => ({ ...prev, [field.name]: !checked }))}
        className={`flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium ring-1 ring-border transition ${
          checked ? "bg-primary/15 text-primary" : "bg-white text-muted"
        } disabled:cursor-not-allowed disabled:opacity-60`}
      >
        <span
          className={`h-4 w-7 rounded-full p-0.5 transition ${
            checked ? "bg-primary" : "bg-foreground/20"
          }`}
        >
          <span
            className={`block h-3 w-3 rounded-full bg-white transition ${
              checked ? "translate-x-3" : ""
            }`}
          />
        </span>
        {checked ? "Sí" : "No"}
      </button>
    );
  }

  if (field.type === "select") {
    const opts = options[field.name] ?? field.options ?? [];
    return (
      <select
        disabled={disabled}
        value={String(value ?? "")}
        onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
        className={`${base} disabled:cursor-not-allowed disabled:bg-foreground/5 disabled:text-muted`}
      >
        <option value="">Seleccionar…</option>
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }

  return (
    <input
      type="text"
      disabled={disabled}
      value={String(value ?? "")}
      placeholder={field.placeholder}
      onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
      className={`${base} disabled:cursor-not-allowed disabled:bg-foreground/5 disabled:text-muted`}
    />
  );
}

function ImageField({
  field,
  value,
  disabled,
  setForm,
}: {
  field: CrudField;
  value: unknown;
  disabled: boolean;
  setForm: (updater: (prev: Record<string, unknown>) => Record<string, unknown>) => void;
}): React.ReactElement {
  const src = typeof value === "string" && value ? value : null;

  function onFile(file: File | undefined): void {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, [field.name]: reader.result as string }));
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex items-start gap-4">
      <label className="group relative flex h-24 w-20 shrink-0 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl bg-white text-center ring-1 ring-border transition hover:ring-primary/40">
        {src ? (
          <img src={src} alt="Vista previa" className="h-full w-full object-cover" />
        ) : (
          <span className="px-2 text-xs text-muted">Subir imagen</span>
        )}
        <input
          type="file"
          accept="image/*,video/*"
          disabled={disabled}
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </label>
      {src && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => setForm((prev) => ({ ...prev, [field.name]: "" }))}
          className="text-xs font-semibold text-muted underline-offset-2 hover:text-red-500 hover:underline"
        >
          Quitar
        </button>
      )}
    </div>
  );
}
