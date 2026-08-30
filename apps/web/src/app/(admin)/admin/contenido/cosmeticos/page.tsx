"use client";

import { CrudManager } from "@/components/admin/crud-manager";
import { COSMETIC_TYPES, TITLE_EFFECTS, toOptions } from "@/components/admin/content-options";

export default function CosmeticsContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Cosméticos"
      description="Avatares, marcos, mini-banners y títulos animados. Sube imágenes o animaciones (GIF, WebM, MP4)."
      endpoint="/api/v1/content/cosmetics"
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "type", label: "Categoría", type: "select", required: true, options: toOptions(COSMETIC_TYPES) },
        { name: "pricePoints", label: "Precio en puntos", type: "number" },
        { name: "animation", label: "Efecto (solo títulos)", type: "select", options: toOptions(TITLE_EFFECTS) },
        { name: "available", label: "Disponible", type: "switch" },
        { name: "imageUrl", label: "Imagen / animación", type: "image", span: "full" },
      ]}
      columns={[
        {
          key: "image",
          header: "Vista",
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
        { key: "type", header: "Categoría", render: (r) => <span className="text-muted">{String(r.type)}</span> },
        {
          key: "pricePoints",
          header: "Precio",
          sortValue: (r) => Number(r.pricePoints ?? 0),
          render: (r) => <span className="font-semibold text-primary">{String(r.pricePoints ?? 0)} pts</span>,
        },
        { key: "animation", header: "Efecto", render: (r) => <span className="text-muted">{String(r.animation ?? "—")}</span> },
        {
          key: "available",
          header: "Estado",
          render: (r) =>
            r.available === false ? (
              <span className="rounded-full bg-foreground/10 px-2.5 py-1 text-xs font-semibold text-muted">Oculto</span>
            ) : (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-600">Visible</span>
            ),
        },
      ]}
      searchText={(r) => `${String(r.name)} ${String(r.type)}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
