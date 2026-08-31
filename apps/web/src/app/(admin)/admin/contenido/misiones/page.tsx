"use client";

import { CrudManager } from "@/components/admin/crud-manager";
import { MISSION_STATUS, MISSION_TYPES, toOptions } from "@/components/admin/content-options";

export default function MisionesContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Misiones"
      description="Crea y gestiona misiones. Se muestran en /missions con su progresión e historial. Activa/desactiva cambiando el estado."
      endpoint="/api/v1/content/missions"
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "type", label: "Tipo", type: "select", required: true, options: toOptions(MISSION_TYPES) },
        { name: "target", label: "Objetivo (target)", type: "number", required: true, placeholder: "Ej: 1, 5, 10" },
        { name: "rewardPoints", label: "Recompensa (pts)", type: "number", placeholder: "Ej: 100" },
        { name: "status", label: "Estado", type: "select", options: toOptions(MISSION_STATUS) },
        { name: "description", label: "Descripción", type: "textarea", span: "full", placeholder: "Descripción visible para el usuario" },
      ]}
      columns={[
        {
          key: "code",
          header: "Código",
          sortValue: (r) => String(r.code),
          render: (r) => <span className="font-mono text-xs font-medium text-foreground">{String(r.code)}</span>,
        },
        {
          key: "name",
          header: "Nombre",
          render: (r) => <span className="text-foreground">{String(r.name)}</span>,
        },
        { key: "type", header: "Tipo", render: (r) => <span className="text-muted">{String(r.type)}</span> },
        {
          key: "target",
          header: "Objetivo",
          render: (r) => {
            const obj = r.objective as { target?: number } | null;
            return <span className="text-muted">{String(obj?.target ?? (r as Record<string, unknown>).target ?? "—")}</span>;
          },
        },
        { key: "rewardPoints", header: "Pts", render: (r) => <span className="text-muted">{String(r.rewardPoints ?? 0)}</span> },
        {
          key: "status",
          header: "Estado",
          render: (r) => {
            const s = String(r.status);
            const active = s === "ACTIVE";
            return (
              <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${active ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/15 text-amber-600 dark:text-amber-400"}`}>
                {s}
              </span>
            );
          },
        },
        {
          key: "progresses",
          header: "Progresos",
          render: (r) => <span className="text-muted">{String((r._count as { progresses?: number })?.progresses ?? 0)}</span>,
        },
      ]}
      searchText={(r) => `${String(r.code)} ${String(r.name)} ${String(r.type)} ${String(r.description ?? "")}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
