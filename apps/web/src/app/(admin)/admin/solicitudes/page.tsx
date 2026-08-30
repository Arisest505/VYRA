"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { useToast } from "@/components/dashboard/toast";
import type { AdminRedemption } from "@/lib/admin";

const STATUS_STYLE: Record<string, string> = {
  REQUESTED: "bg-amber-500/15 text-amber-600",
  UNDER_REVIEW: "bg-blue-500/15 text-blue-600",
  APPROVED: "bg-emerald-500/15 text-emerald-600",
  REJECTED: "bg-red-500/15 text-red-600",
  CANCELLED: "bg-foreground/10 text-muted",
};

export default function RequestsPage(): React.ReactElement {
  const [redemptions, setRedemptions] = useState<AdminRedemption[]>([]);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    const data = (await fetch("/api/v1/admin/redemptions").then((r) => r.json())) as AdminRedemption[];
    setRedemptions(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function act(id: string, action: "approve" | "reject"): Promise<void> {
    const res = await fetch(`/api/v1/admin/redemptions/${id}/${action}`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      showToast({
        title: action === "approve" ? "Solicitud aprobada" : "Solicitud rechazada",
        subtitle: action === "reject" ? "Los puntos fueron reembolsados" : "La recompensa fue entregada",
      });
      load();
    } else {
      showToast({ title: "Error", subtitle: data.message ?? "No se pudo procesar" });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted">Gestión de canjes</p>
        <h2 className="font-display text-3xl font-bold text-foreground">
          Solicitudes de Recompensa
        </h2>
        <p className="mt-1 text-sm text-muted">
          Los canjes llegan en estado pendiente. Solo al aprobar se descuenta el stock y se entrega la recompensa.
        </p>
      </div>

      <DataTable
        columns={[
          {
            key: "user",
            header: "Usuario",
            sortValue: (r) => r.user.email,
            render: (r) => (
              <span className="font-medium text-foreground">
                {r.user.username ?? r.user.email}
              </span>
            ),
          },
          { key: "type", header: "Tipo", render: (r) => <span className="text-muted">{String(r.type)}</span> },
          {
            key: "data",
            header: "Datos",
            render: (r) =>
              r.type === "MONEY" && r.data ? (
                <div className="max-w-xs text-xs leading-relaxed text-muted">
                  <p className="font-medium text-foreground">{String((r.data as Record<string, unknown>).fullName ?? "")}</p>
                  <p>{String((r.data as Record<string, unknown>).bank ?? "")}</p>
                  <p className="font-mono">{String((r.data as Record<string, unknown>).accountNumber ?? "")}</p>
                </div>
              ) : (
                <span className="text-xs text-muted">—</span>
              ),
          },
          {
            key: "pointsCost",
            header: "Puntos",
            sortValue: (r) => r.pointsCost,
            render: (r) => <span className="text-muted">{r.pointsCost} pts</span>,
          },
          {
            key: "status",
            header: "Estado",
            render: (r) => (
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[r.status] ?? "bg-foreground/10 text-muted"}`}>
                {r.status}
              </span>
            ),
          },
          {
            key: "requestedAt",
            header: "Fecha",
            sortValue: (r) => r.requestedAt,
            render: (r) => <span className="text-muted">{new Date(r.requestedAt).toLocaleString("es-ES")}</span>,
          },
          {
            key: "actions",
            header: "Acciones",
            className: "w-1",
            render: (r) =>
              r.status === "REQUESTED" ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => act(r.id, "approve")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
                  >
                    <Check className="h-3.5 w-3.5" /> Aprobar
                  </button>
                  <button
                    type="button"
                    onClick={() => act(r.id, "reject")}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-600"
                  >
                    <X className="h-3.5 w-3.5" /> Rechazar
                  </button>
                </div>
              ) : (
                <span className="text-xs text-muted">—</span>
              ),
          },
        ]}
        rows={redemptions}
        getRowKey={(r) => r.id}
        searchText={(r) => `${r.user.email} ${r.status} ${r.type}`}
        pageSize={10}
        emptyMessage="No hay solicitudes de recompensa."
      />
    </div>
  );
}
