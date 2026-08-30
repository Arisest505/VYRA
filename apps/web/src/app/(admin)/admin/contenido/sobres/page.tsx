"use client";

import { CrudManager } from "@/components/admin/crud-manager";
import { CURRENCIES, PACK_STATUS, toOptions } from "@/components/admin/content-options";

export default function PacksContentPage(): React.ReactElement {
  return (
    <CrudManager
      title="Sobres"
      description="Productos de sobres (1, 3, 5 o 10 sobres) con precio en dólares."
      endpoint="/api/v1/content/packs"
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "priceAmount", label: "Precio (USD)", type: "number", required: true },
        { name: "priceCurrency", label: "Moneda", type: "select", options: toOptions(CURRENCIES) },
        { name: "quantity", label: "Cantidad de sobres", type: "number", required: true },
        { name: "cardCount", label: "Cartas por sobre", type: "number", required: true },
        { name: "generationId", label: "Generación", type: "select" },
        { name: "collectionId", label: "Colección", type: "select" },
        { name: "status", label: "Estado", type: "select", options: toOptions(PACK_STATUS) },
        { name: "imageUrl", label: "Imagen del sobre", type: "image", span: "full" },
        { name: "description", label: "Descripción", type: "textarea", span: "full" },
      ]}
      references={{
        generationId: { endpoint: "/api/v1/content/generations", valueKey: "id", labelKey: "name" },
        collectionId: { endpoint: "/api/v1/content/collections", valueKey: "id", labelKey: "name" },
      }}
      columns={[
        {
          key: "image",
          header: "Img",
          render: (r) =>
            r.imageUrl ? (
              <img src={String(r.imageUrl)} alt="" className="h-10 w-8 rounded object-cover ring-1 ring-border" />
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
        {
          key: "priceAmount",
          header: "Precio",
          sortValue: (r) => Number(r.priceAmount),
          render: (r) => <span className="font-semibold text-primary">${String(r.priceAmount)}</span>,
        },
        {
          key: "quantity",
          header: "Cantidad",
          render: (r) => <span className="text-muted">×{String(r.quantity)}</span>,
        },
        { key: "cardCount", header: "Cartas", render: (r) => <span className="text-muted">{String(r.cardCount)}</span> },
        {
          key: "generation",
          header: "Generación",
          render: (r) => <span className="text-muted">{((r.generation as { name?: string })?.name) ?? "—"}</span>,
        },
        { key: "status", header: "Estado", render: (r) => <span className="text-muted">{String(r.status)}</span> },
      ]}
      searchText={(r) => `${String(r.name)} ${String(r.code ?? "")}`}
      getRowKey={(r) => String(r.id)}
    />
  );
}
