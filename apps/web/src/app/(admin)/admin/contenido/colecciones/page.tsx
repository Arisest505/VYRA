"use client";

import { CrudManager } from "@/components/admin/crud-manager";
import { COLLECTION_TYPES, PUBLISH_STATUS, toOptions } from "@/components/admin/content-options";

export default function CollectionsContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Colecciones"
      description="Conjuntos de cartas. El código se genera automáticamente."
      endpoint="/api/v1/content/collections"
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "type", label: "Tipo", type: "select", options: toOptions(COLLECTION_TYPES) },
        { name: "generationId", label: "Generación", type: "select" },
        { name: "maxCards", label: "Máx. de cartas", type: "number" },
        { name: "status", label: "Estado", type: "select", options: toOptions(PUBLISH_STATUS) },
        { name: "bannerUrl", label: "Banner", type: "image", span: "full" },
        { name: "description", label: "Descripción", type: "textarea", span: "full" },
      ]}
      references={{
        generationId: { endpoint: "/api/v1/content/generations", valueKey: "id", labelKey: "name" },
      }}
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
          key: "generation",
          header: "Generación",
          render: (r) => <span className="text-muted">{((r.generation as { name?: string })?.name) ?? "—"}</span>,
        },
        {
          key: "cards",
          header: "Cartas",
          render: (r) => (
            <span className="text-muted">
              {String((r._count as { cards?: number })?.cards ?? 0)}
              {r.maxCards ? ` / ${String(r.maxCards)}` : ""}
            </span>
          ),
        },
        { key: "status", header: "Estado", render: (r) => <span className="text-muted">{String(r.status)}</span> },
      ]}
      searchText={(r) => `${String(r.code)} ${String(r.name)} ${String(r.type)}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
