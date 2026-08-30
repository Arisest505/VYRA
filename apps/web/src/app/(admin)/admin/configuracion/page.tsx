"use client";

import { CrudManager } from "@/components/admin/crud-manager";

export default function ConfigPage(): React.ReactElement {
  return (
    <CrudManager
      title="Configuración Global"
      description="Parámetros del sistema editables sin tocar el código fuente."
      endpoint="/api/v1/admin/settings"
      fields={[
        { name: "key", label: "Clave", type: "text", required: true, createOnly: true, placeholder: "platform.name" },
        { name: "value", label: "Valor", type: "text", required: true },
        { name: "description", label: "Descripción", type: "textarea", span: "full" },
      ]}
      columns={[
        {
          key: "key",
          header: "Clave",
          sortValue: (r) => String(r.key),
          render: (r) => <span className="font-mono text-xs font-medium text-foreground">{String(r.key)}</span>,
        },
        {
          key: "value",
          header: "Valor",
          render: (r) => <span className="text-foreground">{String(r.value)}</span>,
        },
        {
          key: "description",
          header: "Descripción",
          render: (r) => <span className="text-muted">{String(r.description ?? "—")}</span>,
        },
      ]}
      searchText={(r) => `${String(r.key)} ${String(r.value)} ${String(r.description ?? "")}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
