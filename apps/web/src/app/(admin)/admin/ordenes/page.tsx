"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/admin/data-table";
import type { AdminOrder } from "@/lib/admin";

export default function OrdersPage(): React.ReactElement {
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  useEffect(() => {
    fetch("/api/v1/admin/orders")
      .then((r) => r.json())
      .then((data: AdminOrder[]) => setOrders(data));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted">Gestión de comercio</p>
        <h2 className="font-display text-3xl font-bold text-foreground">Órdenes</h2>
      </div>

      <DataTable
        columns={[
          {
            key: "id",
            header: "ID",
            render: (o) => (
              <span className="font-mono text-xs text-muted">{o.id.slice(0, 8)}…</span>
            ),
          },
          {
            key: "user",
            header: "Usuario",
            sortValue: (o) => o.user.email,
            render: (o) => (
              <span className="font-medium text-foreground">
                {o.user.username ?? o.user.email}
              </span>
            ),
          },
          {
            key: "totalAmount",
            header: "Monto",
            sortValue: (o) => Number(o.totalAmount),
            render: (o) => <span className="text-muted">S/ {Number(o.totalAmount).toFixed(2)}</span>,
          },
          {
            key: "status",
            header: "Estado",
            render: (o) => (
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  o.status === "PAID"
                    ? "bg-emerald-500/15 text-emerald-600"
                    : o.status === "FAILED" || o.status === "CANCELLED"
                      ? "bg-red-500/15 text-red-600"
                      : "bg-amber-500/15 text-amber-600"
                }`}
              >
                {o.status}
              </span>
            ),
          },
          {
            key: "createdAt",
            header: "Fecha",
            sortValue: (o) => o.createdAt,
            render: (o) => (
              <span className="text-muted">
                {new Date(o.createdAt).toLocaleString("es-ES")}
              </span>
            ),
          },
        ]}
        rows={orders}
        getRowKey={(o) => o.id}
        searchText={(o) => `${o.user.email} ${o.status} ${o.id}`}
        pageSize={10}
        emptyMessage="No hay órdenes."
      />
    </div>
  );
}
