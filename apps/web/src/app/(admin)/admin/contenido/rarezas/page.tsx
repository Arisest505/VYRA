"use client";

import { CrudManager } from "@/components/admin/crud-manager";

export default function RaritiesContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Rarezas"
      description="Niveles de rareza. El peso determina qué tan común es en el drop (mayor = más común)."
      endpoint="/api/v1/content/rarities"
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "order", label: "Orden", type: "number", required: true },
        { name: "probability", label: "Peso de drop (relativo)", type: "number", placeholder: "80" },
        { name: "color", label: "Color (hex)", type: "text", placeholder: "#a855f7" },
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
          key: "probability",
          header: "Peso",
          render: (r) => <span className="font-semibold text-primary">{String(r.probability ?? "—")}</span>,
        },
        {
          key: "color",
          header: "Color",
          render: (r) =>
            r.color ? (
              <span className="inline-flex items-center gap-2 text-muted">
                <span className="h-3.5 w-3.5 rounded-full ring-1 ring-border" style={{ backgroundColor: String(r.color) }} />
                {String(r.color)}
              </span>
            ) : (
              <span className="text-muted">—</span>
            ),
        },
      ]}
      searchText={(r) => `${String(r.code)} ${String(r.name)}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
