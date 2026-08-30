"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Banknote,
  CreditCard,
  Package,
  ShoppingBag,
  Ticket,
  Users,
} from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import type { AdminDashboard, AdminOrder, AdminUser } from "@/lib/admin";

const ROLE_STYLE: Record<string, string> = {
  ADMIN: "bg-[#d4af37]/15 text-[#b8961e]",
  SUPER_ADMIN: "bg-[#d4af37]/15 text-[#b8961e]",
  MODERATOR: "bg-violet-500/15 text-violet-600",
  EDITOR: "bg-cyan-500/15 text-cyan-600",
  SUPPORT: "bg-emerald-500/15 text-emerald-600",
  FINANCE: "bg-amber-500/15 text-amber-600",
  USER: "bg-blue-500/15 text-blue-600",
};

const STATUS_STYLE: Record<string, string> = {
  ACTIVE: "bg-emerald-500/15 text-emerald-600",
  SUSPENDED: "bg-amber-500/15 text-amber-600",
  BANNED: "bg-red-500/15 text-red-600",
  DELETED: "bg-foreground/10 text-muted",
};

export function AdminView(): React.ReactElement {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/v1/admin/dashboard").then((r) => r.json()),
      fetch("/api/v1/admin/users").then((r) => r.json()),
      fetch("/api/v1/admin/orders").then((r) => r.json()),
    ]).then(([d, u, o]) => {
      setDashboard(d);
      setUsers(u);
      setOrders(o);
    });
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-muted">Panel de administración</p>
        <h2 className="font-display text-3xl font-bold text-foreground">
          Resumen general
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Stat icon={Users} color="#3b82f6" label="Usuarios" value={dashboard?.users} />
        <Stat icon={ShoppingBag} color="#06b6d4" label="Órdenes" value={dashboard?.orders} />
        <Stat icon={CreditCard} color="#10b981" label="Pagadas" value={dashboard?.paidOrders} />
        <Stat icon={Banknote} color="#8b5cf6" label="Ingresos" value={dashboard ? `S/ ${Number(dashboard.revenue).toFixed(2)}` : null} />
        <Stat icon={Package} color="#f59e0b" label="Sobres abiertos" value={dashboard?.packOpenings} />
        <Stat icon={Ticket} color="#ef4444" label="Cartas" value={dashboard?.cards} />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-foreground">
            Usuarios recientes
          </h3>
          <Link
            href="/admin/usuarios"
            className="text-sm font-semibold text-primary hover:text-primary/80"
          >
            Gestionar usuarios →
          </Link>
        </div>
        <DataTable
          columns={[
            {
              key: "email",
              header: "Email",
              sortValue: (u) => u.email,
              render: (u) => <span className="font-medium text-foreground">{u.email}</span>,
            },
            {
              key: "username",
              header: "Usuario",
              render: (u) => <span className="text-muted">{u.username ?? "—"}</span>,
            },
            {
              key: "role",
              header: "Rol",
              render: (u) => (
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ROLE_STYLE[u.role] ?? "bg-foreground/10 text-muted"}`}>
                  {u.role}
                </span>
              ),
            },
            {
              key: "status",
              header: "Estado",
              render: (u) => (
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[u.status] ?? "bg-foreground/10 text-muted"}`}>
                  {u.status}
                </span>
              ),
            },
          ]}
          rows={users}
          getRowKey={(u) => u.id}
          searchText={(u) => `${u.email} ${u.username ?? ""} ${u.role}`}
          pageSize={5}
          emptyMessage="No hay usuarios."
        />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-foreground">
            Órdenes recientes
          </h3>
          <Link
            href="/admin/ordenes"
            className="text-sm font-semibold text-primary hover:text-primary/80"
          >
            Ver todas →
          </Link>
        </div>
        <DataTable
          columns={[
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
                    o.status === "PAID" ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-600"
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
                  {new Date(o.createdAt).toLocaleDateString("es-ES")}
                </span>
              ),
            },
          ]}
          rows={orders}
          getRowKey={(o) => o.id}
          searchText={(o) => `${o.user.email} ${o.status}`}
          pageSize={5}
          emptyMessage="No hay órdenes."
        />
      </section>
    </div>
  );
}

function Stat({
  icon: Icon,
  color,
  label,
  value,
}: {
  icon: typeof Users;
  color: string;
  label: string;
  value: string | number | null | undefined;
}): React.ReactElement {
  return (
    <div className="glass-card flex items-center gap-3 rounded-2xl p-4">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ color, backgroundColor: `${color}1f` }}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <div className="truncate font-display text-xl font-bold tabular-nums text-foreground">
          {value ?? "…"}
        </div>
        <div className="truncate text-xs text-muted">{label}</div>
      </div>
    </div>
  );
}
