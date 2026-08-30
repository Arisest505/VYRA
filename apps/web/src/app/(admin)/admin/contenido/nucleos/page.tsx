"use client";

import { CrudManager } from "@/components/admin/crud-manager";

export default function CoresContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Núcleos"
      description="Núcleos elementales de las criaturas. El código se genera automáticamente."
      endpoint="/api/v1/content/cores"
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "description", label: "Descripción", type: "textarea", span: "full" },
      ]}
      columns={[
        {
          key: "code",
          header: "Código",
          render: (r) => <span className="font-mono text-xs font-medium text-foreground">{String(r.code)}</span>,
        },
        {
          key: "name",
          header: "Nombre",
          sortValue: (r) => String(r.name),
          render: (r) => <span className="text-foreground">{String(r.name)}</span>,
        },
        { key: "description", header: "Descripción", render: (r) => <span className="text-muted">{String(r.description ?? "—")}</span> },
      ]}
      searchText={(r) => `${String(r.code)} ${String(r.name)}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
