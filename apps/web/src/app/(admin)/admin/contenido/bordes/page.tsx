"use client";

import { CrudManager } from "@/components/admin/crud-manager";

export default function BordersContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Bordes de Nivel"
      description="Bordes que se desbloquean automáticamente al subir de nivel (no van a la tienda). El color define el símbolo VYRA."
      endpoint="/api/v1/content/borders"
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "minLevel", label: "Nivel mínimo", type: "number", required: true },
        { name: "maxLevel", label: "Nivel máximo (vacío = sin tope)", type: "number" },
        { name: "color", label: "Color VYRA (hex)", type: "text", placeholder: "#0d9488" },
        { name: "imageUrl", label: "Diseño del borde", type: "image", span: "full" },
      ]}
      columns={[
        {
          key: "image",
          header: "Borde",
          render: (r) =>
            r.imageUrl ? (
              <img src={String(r.imageUrl)} alt="" className="h-10 w-10 rounded-lg object-cover ring-1 ring-border" />
            ) : (
              <span className="text-xs text-muted">—</span>
            ),
        },
        {
          key: "name",
          header: "Nombre",
          sortValue: (r) => String(r.name),
          render: (r) => <span className="font-medium text-foreground">{String(r.name)}</span>,
        },
        { key: "minLevel", header: "Desde", render: (r) => <span className="text-muted">{String(r.minLevel)}</span> },
        { key: "maxLevel", header: "Hasta", render: (r) => <span className="text-muted">{r.maxLevel != null ? String(r.maxLevel) : "∞"}</span> },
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
      searchText={(r) => `${String(r.name)}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
