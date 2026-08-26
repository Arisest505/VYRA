"use client";

import { useEffect, useState } from "react";
import type { AdminDashboard, AdminOrder, AdminUser } from "@/lib/admin";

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
    <div className="space-y-12">
      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.3em] text-amber-400">
          Administración
        </span>
        <h1 className="font-display text-4xl font-bold text-white md:text-5xl">
          Panel de control
        </h1>
      </div>

      {dashboard && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          <Stat label="Usuarios" value={String(dashboard.users)} />
          <Stat label="Órdenes" value={String(dashboard.orders)} />
          <Stat label="Ingresos (PEN)" value={`S/ ${Number(dashboard.revenue).toFixed(2)}`} />
          <Stat label="Sobres abiertos" value={String(dashboard.packOpenings)} />
          <Stat label="Cartas" value={String(dashboard.cards)} />
          <Stat label="Órdenes pagadas" value={String(dashboard.paidOrders)} />
        </div>
      )}

      <div>
        <h2 className="mb-4 font-display text-xl font-semibold text-white">
          Usuarios recientes
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-surface text-left text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Username</th>
                <th className="px-4 py-3 font-medium">Rol</th>
                <th className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-surface/50">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 text-white">{u.email}</td>
                  <td className="px-4 py-3 text-muted">{u.username}</td>
                  <td className="px-4 py-3 text-muted">{u.role}</td>
                  <td className="px-4 py-3 text-muted">{u.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="mb-4 font-display text-xl font-semibold text-white">
          Órdenes recientes
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-surface text-left text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Usuario</th>
                <th className="px-4 py-3 font-medium">Monto</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-surface/50">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 text-white">
                    {o.user.username ?? o.user.email}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    S/ {Number(o.totalAmount).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-muted">{o.status}</td>
                  <td className="px-4 py-3 text-muted">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }): React.ReactElement {
  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-5">
      <div className="font-display text-2xl font-bold text-white">{value}</div>
      <div className="mt-1 text-sm text-muted">{label}</div>
    </div>
  );
}
