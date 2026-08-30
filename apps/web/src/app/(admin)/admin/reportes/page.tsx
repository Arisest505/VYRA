"use client";

import { useState } from "react";
import { Download, FileDown } from "lucide-react";
import type { AdminOrder, AdminUser } from "@/lib/admin";

function downloadCsv(filename: string, rows: string[][]): void {
  const content = rows
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage(): React.ReactElement {
  const [busy, setBusy] = useState<string | null>(null);

  async function exportUsers(): Promise<void> {
    setBusy("users");
    const users = (await fetch("/api/v1/admin/users").then((r) => r.json())) as AdminUser[];
    const rows = [["Email", "Usuario", "Rol", "Estado", "Creado"], ...users.map((u) => [u.email, u.username ?? "", u.role, u.status, u.createdAt])];
    downloadCsv("usuarios.csv", rows);
    setBusy(null);
  }

  async function exportOrders(): Promise<void> {
    setBusy("orders");
    const orders = (await fetch("/api/v1/admin/orders").then((r) => r.json())) as AdminOrder[];
    const rows = [["ID", "Usuario", "Monto", "Estado", "Fecha"], ...orders.map((o) => [o.id, o.user.email, o.totalAmount, o.status, o.createdAt])];
    downloadCsv("ordenes.csv", rows);
    setBusy(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted">Exportación de datos</p>
        <h2 className="font-display text-3xl font-bold text-foreground">Reportes</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={exportUsers}
          disabled={busy === "users"}
          className="glass-card flex items-center gap-4 rounded-2xl p-6 text-left transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(35,38,58,0.12)] disabled:opacity-60"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-600">
            <FileDown className="h-6 w-6" />
          </span>
          <div className="flex-1">
            <h3 className="font-display text-lg font-semibold text-foreground">
              Usuarios
            </h3>
            <p className="text-sm text-muted">Descarga el listado completo en CSV.</p>
          </div>
          <Download className="h-5 w-5 text-muted" />
        </button>

        <button
          type="button"
          onClick={exportOrders}
          disabled={busy === "orders"}
          className="glass-card flex items-center gap-4 rounded-2xl p-6 text-left transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(35,38,58,0.12)] disabled:opacity-60"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-600">
            <FileDown className="h-6 w-6" />
          </span>
          <div className="flex-1">
            <h3 className="font-display text-lg font-semibold text-foreground">
              Órdenes
            </h3>
            <p className="text-sm text-muted">Descarga las transacciones en CSV.</p>
          </div>
          <Download className="h-5 w-5 text-muted" />
        </button>
      </div>
    </div>
  );
}
