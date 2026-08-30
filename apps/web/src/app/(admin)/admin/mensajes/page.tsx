"use client";

import { useCallback, useEffect, useState } from "react";
import { Archive, ArchiveRestore, Megaphone, Send, Trash2 } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { useToast } from "@/components/dashboard/toast";
import { useConfirm } from "@/components/dashboard/confirm";
import type { AdminMessage } from "@/lib/admin";

export default function MessagesPage(): React.ReactElement {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const load = useCallback(async () => {
    const data = (await fetch("/api/v1/admin/messages").then((r) => r.json())) as AdminMessage[];
    setMessages(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function send(): Promise<void> {
    if (!title.trim() || !body.trim()) {
      showToast({ title: "Campos incompletos", subtitle: "Título y mensaje son obligatorios" });
      return;
    }
    const res = await fetch("/api/v1/admin/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      showToast({ title: "Mensaje enviado", subtitle: "Todos los jugadores podrán verlo" });
      setTitle("");
      setBody("");
      load();
    } else {
      showToast({ title: "Error", subtitle: data.message ?? "No se pudo enviar" });
    }
  }

  async function toggleArchive(message: AdminMessage): Promise<void> {
    const res = await fetch(`/api/v1/admin/messages/${message.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ archived: !message.archived }),
    });
    if (res.ok) {
      showToast({
        title: message.archived ? "Mensaje desarchivado" : "Mensaje archivado",
        subtitle: message.archived
          ? "Volverá a mostrarse a los jugadores"
          : "Dejará de mostrarse a los jugadores",
      });
      load();
    } else {
      const data = await res.json().catch(() => ({}));
      showToast({ title: "Error", subtitle: data.message ?? "No se pudo archivar" });
    }
  }

  async function remove(message: AdminMessage): Promise<void> {
    const ok = await confirm({
      title: "Eliminar mensaje",
      message: "¿Seguro que quieres eliminar este mensaje? Esta acción no se puede deshacer.",
      confirmText: "Eliminar",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/admin/messages/${message.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast({ title: "Mensaje eliminado" });
      load();
    } else {
      const data = await res.json().catch(() => ({}));
      showToast({ title: "Error", subtitle: data.message ?? "No se pudo eliminar" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/15 text-red-500">
          <Megaphone className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-muted">Comunicación</p>
          <h2 className="font-display text-3xl font-bold text-foreground">Mensajes</h2>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-foreground">
          Nuevo mensaje global
        </h3>
        <p className="mt-1 text-xs text-muted">
          Se mostrará a todos los jugadores en sus notificaciones hasta que lo archives.
        </p>
        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Título</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="¡Nueva colección disponible!"
              className="h-10 w-full rounded-lg bg-white px-3 text-sm text-foreground ring-1 ring-border outline-none transition placeholder:text-muted focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Mensaje</label>
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Escribe el mensaje que recibirán todos los jugadores…"
              className="w-full rounded-lg bg-white px-3 py-2 text-sm text-foreground ring-1 ring-border outline-none transition placeholder:text-muted focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <button
            type="button"
            onClick={send}
            className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 active:scale-[0.98]"
          >
            <Send className="h-4 w-4" />
            Enviar a todos
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          {
            key: "title",
            header: "Título",
            render: (r) => <span className="font-medium text-foreground">{String(r.title)}</span>,
          },
          {
            key: "body",
            header: "Mensaje",
            render: (r) => <span className="text-muted">{String(r.body ?? "—")}</span>,
          },
          {
            key: "status",
            header: "Estado",
            render: (r) =>
              r.archived ? (
                <span className="rounded-full bg-foreground/10 px-2.5 py-0.5 text-xs font-semibold text-muted">
                  Archivado
                </span>
              ) : (
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
                  Activo
                </span>
              ),
          },
          {
            key: "createdAt",
            header: "Fecha",
            sortValue: (r) => String(r.createdAt),
            render: (r) => <span className="text-muted">{new Date(String(r.createdAt)).toLocaleString("es-ES")}</span>,
          },
          {
            key: "actions",
            header: "Acciones",
            className: "w-1",
            render: (r) => (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleArchive(r)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-amber-500/10 hover:text-amber-600"
                  aria-label={r.archived ? "Desarchivar" : "Archivar"}
                  title={r.archived ? "Desarchivar" : "Archivar"}
                >
                  {r.archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => remove(r)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-red-500/10 hover:text-red-500"
                  aria-label="Eliminar"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
        rows={messages}
        getRowKey={(r) => String(r.id)}
        searchText={(r) => `${String(r.title)} ${String(r.body ?? "")}`}
        pageSize={10}
        emptyMessage="Aún no se han enviado mensajes."
      />
    </div>
  );
}
