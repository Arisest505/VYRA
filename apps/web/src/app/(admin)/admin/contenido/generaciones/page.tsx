"use client";

import { CrudManager } from "@/components/admin/crud-manager";

export default function GenerationsContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Generaciones"
      description="El código se genera automáticamente."
      endpoint="/api/v1/content/generations"
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "order", label: "Orden", type: "number" },
        { name: "description", label: "Descripción", type: "textarea", span: "full" },
      ]}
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
        { key: "order", header: "Orden", render: (r) => <span className="text-muted">{String(r.order)}</span> },
        {
          key: "collections",
          header: "Colecciones",
          render: (r) => <span className="text-muted">{String((r._count as { collections?: number })?.collections ?? 0)}</span>,
        },
        {
          key: "cards",
          header: "Cartas",
          render: (r) => <span className="text-muted">{String((r._count as { cards?: number })?.cards ?? 0)}</span>,
        },
      ]}
      searchText={(r) => `${String(r.code)} ${String(r.name)}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
