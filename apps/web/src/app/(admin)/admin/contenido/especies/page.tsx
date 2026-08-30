"use client";

import { CrudManager } from "@/components/admin/crud-manager";

export default function SpeciesContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Especies"
      description="Especies disponibles para las criaturas."
      endpoint="/api/v1/content/species"
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true, placeholder: "Wisp" },
      ]}
      columns={[
        {
          key: "name",
          header: "Nombre",
          sortValue: (r) => String(r.name),
          render: (r) => <span className="font-medium text-foreground">{String(r.name)}</span>,
        },
      ]}
      searchText={(r) => String(r.name)}
      getRowKey={(r) => String(r.id)}
    />
  );
}
