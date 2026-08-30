import { Construction, type LucideIcon } from "lucide-react";

export function SectionPlaceholder({
  title,
  description,
  icon: Icon,
  color,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
}): React.ReactElement {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <span
          className="flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ color, backgroundColor: `${color}1f` }}
        >
          <Icon className="h-6 w-6" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground md:text-3xl">
            {title}
          </h1>
          <p className="text-sm text-muted">{description}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="glass-card rounded-2xl p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-foreground">
            Nuevo registro
          </h2>
          <div className="mt-4 space-y-3">
            {["Nombre", "Descripción", "Categoría"].map((label) => (
              <div key={label}>
                <label className="mb-1 block text-xs font-medium text-muted">
                  {label}
                </label>
                <input
                  disabled
                  placeholder="Próximamente…"
                  className="h-10 w-full rounded-lg bg-white px-3 text-sm text-foreground ring-1 ring-border placeholder:text-muted/50"
                />
              </div>
            ))}
            <button
              disabled
              className="h-10 w-full rounded-xl text-sm font-semibold text-[#072a26] opacity-60"
              style={{ backgroundColor: color }}
            >
              Crear
            </button>
          </div>
        </div>

        <div className="glass-card flex flex-col items-center justify-center rounded-2xl p-10 text-center">
          <Construction className="h-10 w-10 text-muted" />
          <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
            Módulo en construcción
          </h3>
          <p className="mt-2 max-w-md text-sm text-muted">
            Esta sección está preparada para gestionar {title.toLowerCase()} mediante
            formularios y tablas de datos. El CRUD se habilitará en una próxima
            iteración.
          </p>
        </div>
      </div>
    </div>
  );
}
