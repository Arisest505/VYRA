"use client";

import { CrudManager } from "@/components/admin/crud-manager";

export default function CreaturesContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Criaturas"
      description="Las criaturas que habitan el universo VYRA (base del bestiario)."
      endpoint="/api/v1/content/creatures"
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "species", label: "Especie", type: "select" },
        { name: "biome", label: "Bioma", type: "select" },
        { name: "coreId", label: "Núcleo", type: "select" },
        { name: "imageUrl", label: "Imagen de la criatura", type: "image", span: "full" },
        { name: "description", label: "Descripción", type: "textarea", span: "full" },
      ]}
      references={{
        species: { endpoint: "/api/v1/content/species", valueKey: "name", labelKey: "name" },
        biome: { endpoint: "/api/v1/content/biomes", valueKey: "name", labelKey: "name" },
        coreId: { endpoint: "/api/v1/content/cores", valueKey: "id", labelKey: "name" },
      }}
      columns={[
        {
          key: "image",
          header: "Img",
          render: (r) =>
            r.imageUrl ? (
              <img src={String(r.imageUrl)} alt="" className="h-9 w-9 rounded-lg object-cover ring-1 ring-border" />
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
        { key: "species", header: "Especie", render: (r) => <span className="text-muted">{String(r.species ?? "—")}</span> },
        { key: "biome", header: "Bioma", render: (r) => <span className="text-muted">{String(r.biome ?? "—")}</span> },
        {
          key: "core",
          header: "Núcleo",
          render: (r) => <span className="text-muted">{((r.core as { name?: string })?.name) ?? "—"}</span>,
        },
        {
          key: "cards",
          header: "Cartas",
          render: (r) => <span className="text-muted">{String((r._count as { cards?: number })?.cards ?? 0)}</span>,
        },
      ]}
      searchText={(r) =>
        `${String(r.name)} ${String(r.species ?? "")} ${String(r.biome ?? "")}`
      }
      getRowKey={(r) => String(r.id)}
    />
  );
}
