"use client";

import { CrudManager } from "@/components/admin/crud-manager";
import { LORE_STATUS, toOptions } from "@/components/admin/content-options";

export default function LoreContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Lore"
      description="Capítulos de la historia. El código se genera automáticamente."
      endpoint="/api/v1/content/lore"
      fields={[
        { name: "title", label: "Título", type: "text", required: true },
        { name: "subtitle", label: "Subtítulo", type: "text", span: "full" },
        { name: "coverUrl", label: "Portada", type: "image", span: "full" },
        { name: "content", label: "Contenido", type: "textarea", required: true, span: "full" },
        { name: "order", label: "Orden", type: "number" },
        { name: "status", label: "Estado", type: "select", options: toOptions(LORE_STATUS) },
        { name: "creatureId", label: "Criatura relacionada", type: "select" },
      ]}
      references={{
        creatureId: { endpoint: "/api/v1/content/creatures", valueKey: "id", labelKey: "name" },
      }}
      columns={[
        {
          key: "title",
          header: "Título",
          sortValue: (r) => String(r.title),
          render: (r) => <span className="font-medium text-foreground">{String(r.title)}</span>,
        },
        { key: "subtitle", header: "Subtítulo", render: (r) => <span className="text-muted">{String(r.subtitle ?? "—")}</span> },
        { key: "order", header: "Orden", render: (r) => <span className="text-muted">{String(r.order)}</span> },
        { key: "status", header: "Estado", render: (r) => <span className="text-muted">{String(r.status)}</span> },
        { key: "code", header: "Código", render: (r) => <span className="font-mono text-xs text-muted">{String(r.code)}</span> },
      ]}
      searchText={(r) => `${String(r.title)} ${String(r.subtitle ?? "")} ${String(r.code)}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
