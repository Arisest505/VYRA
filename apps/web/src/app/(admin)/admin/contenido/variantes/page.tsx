"use client";

import { CrudManager } from "@/components/admin/crud-manager";

export default function VariantsContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Variantes de Arte"
      description="Categorías de arte: Normal, Holo, Full Art, etc. El peso determina qué tan rara es (mayor = más común)."
      endpoint="/api/v1/content/variants"
      fields={[
        { name: "code", label: "Código", type: "text", required: true, createOnly: true, placeholder: "HOLO" },
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "order", label: "Orden", type: "number" },
        { name: "probability", label: "Peso de drop (relativo)", type: "number", placeholder: "15" },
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
          sortValue: (r) => String(r.name),
          render: (r) => <span className="text-foreground">{String(r.name)}</span>,
        },
        { key: "order", header: "Orden", render: (r) => <span className="text-muted">{String(r.order)}</span> },
        {
          key: "probability",
          header: "Peso",
          render: (r) => <span className="font-semibold text-primary">{String(r.probability ?? "—")}</span>,
        },
      ]}
      searchText={(r) => `${String(r.code)} ${String(r.name)}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
