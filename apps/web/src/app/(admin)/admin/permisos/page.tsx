"use client";

import { Check, KeyRound, X } from "lucide-react";

const ROLES = [
  { role: "SUPER_ADMIN", desc: "Acceso total al sistema", admin: true, content: true },
  { role: "ADMIN", desc: "Administración completa", admin: true, content: true },
  { role: "MODERATOR", desc: "Moderación de contenido", admin: false, content: true },
  { role: "EDITOR", desc: "Gestión de contenido", admin: false, content: true },
  { role: "SUPPORT", desc: "Soporte a usuarios", admin: false, content: false },
  { role: "FINANCE", desc: "Gestión financiera", admin: false, content: false },
  { role: "USER", desc: "Jugador", admin: false, content: false },
];

export default function PermissionsPage(): React.ReactElement {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d4af37]/15 text-[#d4af37]">
          <KeyRound className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-muted">Administración pura</p>
          <h2 className="font-display text-3xl font-bold text-foreground">Permisos</h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white/70 backdrop-blur">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface text-left text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Rol</th>
                <th className="px-4 py-3 font-semibold">Descripción</th>
                <th className="px-4 py-3 font-semibold">Panel de administración</th>
                <th className="px-4 py-3 font-semibold">Gestión de contenido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ROLES.map((r) => (
                <tr key={r.role} className="transition hover:bg-white/70">
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#d4af37]/15 px-2.5 py-1 text-xs font-semibold text-[#b8961e]">
                      {r.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted">{r.desc}</td>
                  <td className="px-4 py-3">
                    <Access allowed={r.admin} />
                  </td>
                  <td className="px-4 py-3">
                    <Access allowed={r.content} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-muted">
        La matriz refleja los accesos definidos en los guards del backend
        (@Roles). Los roles ADMIN y SUPER_ADMIN acceden al panel completo;
        MODERATOR y EDITOR gestionan contenido; el resto no tiene acceso
        administrativo.
      </p>
    </div>
  );
}

function Access({ allowed }: { allowed: boolean }): React.ReactElement {
  return allowed ? (
    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600">
      <Check className="h-4 w-4" /> Acceso
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-muted">
      <X className="h-4 w-4" /> Sin acceso
    </span>
  );
}
