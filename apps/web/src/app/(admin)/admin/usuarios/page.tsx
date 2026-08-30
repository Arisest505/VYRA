"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { useToast } from "@/components/dashboard/toast";
import { useConfirm } from "@/components/dashboard/confirm";
import { ROLES, USER_STATUSES, type AdminUser } from "@/lib/admin";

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

export default function UsersPage(): React.ReactElement {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const load = useCallback(async () => {
    const data = (await fetch("/api/v1/admin/users").then((r) => r.json())) as AdminUser[];
    setUsers(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function patchUser(id: string, patch: { role?: string; status?: string }): Promise<void> {
    const res = await fetch(`/api/v1/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const updated = (await res.json()) as AdminUser;
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      showToast({ title: "Usuario actualizado", subtitle: updated.email });
    } else {
      const data = await res.json().catch(() => ({}));
      showToast({ title: "Error al actualizar", subtitle: data.message ?? "Inténtalo de nuevo" });
    }
  }

  async function deleteUser(id: string, email: string): Promise<void> {
    const ok = await confirm({
      title: "Desactivar usuario",
      message: `¿Desactivar al usuario ${email}?`,
      confirmText: "Desactivar",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/admin/users/${id}`, { method: "DELETE" });
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: "DELETED" } : u)));
      showToast({ title: "Usuario desactivado", subtitle: email });
    } else {
      showToast({ title: "Error al desactivar", subtitle: email });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted">Gestión de usuarios</p>
          <h2 className="font-display text-3xl font-bold text-foreground">Usuarios</h2>
        </div>
        <button
          type="button"
          disabled
          className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-2 text-sm font-semibold text-white opacity-60"
        >
          <UserPlus className="h-4 w-4" />
          Nuevo usuario
        </button>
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
            sortValue: (u) => u.username ?? "",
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
          {
            key: "createdAt",
            header: "Creado",
            sortValue: (u) => u.createdAt,
            render: (u) => (
              <span className="text-muted">{new Date(u.createdAt).toLocaleDateString("es-ES")}</span>
            ),
          },
          {
            key: "actions",
            header: "Acciones",
            className: "w-1",
            render: (u) => (
              <div className="flex items-center gap-2">
                <select
                  value={u.role}
                  onChange={(e) => patchUser(u.id, { role: e.target.value })}
                  className="h-8 rounded-lg bg-white px-2 text-xs font-medium text-foreground ring-1 ring-border focus:ring-2 focus:ring-primary/40"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <select
                  value={u.status}
                  onChange={(e) => patchUser(u.id, { status: e.target.value })}
                  className="h-8 rounded-lg bg-white px-2 text-xs font-medium text-foreground ring-1 ring-border focus:ring-2 focus:ring-primary/40"
                >
                  {USER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => deleteUser(u.id, u.email)}
                  aria-label={`Desactivar ${u.email}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-red-500/10 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
        rows={users}
        getRowKey={(u) => u.id}
        searchText={(u) => `${u.email} ${u.username ?? ""} ${u.role} ${u.status}`}
        pageSize={10}
        emptyMessage="No hay usuarios."
      />
    </div>
  );
}
