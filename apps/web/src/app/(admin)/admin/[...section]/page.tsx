import { notFound } from "next/navigation";
import { ADMIN_NAV } from "@/components/admin/admin-nav";
import { SectionPlaceholder } from "@/components/admin/section-placeholder";

const DESCRIPTIONS: Record<string, string> = {
  configuracion: "Parámetros globales de la plataforma VYRA.",
  permisos: "Roles y accesos de los usuarios del sistema.",
  "base-de-datos": "Estado y mantenimiento de la base de datos.",
  reportes: "Reportes descargables de actividad y ventas.",
  estadisticas: "Métricas y análisis del ecosistema.",
  mensajes: "Comunicaciones y soporte a usuarios.",
};

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string[] }>;
}): Promise<React.ReactElement> {
  const { section } = await params;
  const slug = section.join("/");

  const item = ADMIN_NAV.flatMap((s) => s.items).find(
    (i) => i.href === `/admin/${slug}`,
  );
  if (!item) {
    notFound();
  }

  return (
    <SectionPlaceholder
      title={item.label}
      description={DESCRIPTIONS[slug] ?? `Gestión de ${item.label.toLowerCase()}.`}
      icon={item.icon}
      color={item.color}
    />
  );
}
