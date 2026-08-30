"use client";

import { useEffect, useState } from "react";
import { Banknote, Package, Trophy } from "lucide-react";
import type { AdminStats, AdminStatBucket } from "@/lib/admin";

export default function StatsPage(): React.ReactElement {
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    fetch("/api/v1/admin/stats")
      .then((r) => r.json())
      .then((d: AdminStats) => setStats(d));
  }, []);

  if (!stats) {
    return <p className="text-sm text-muted">Cargando…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted">Métricas del ecosistema</p>
        <h2 className="font-display text-3xl font-bold text-foreground">
          Estadísticas
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Summary icon={Trophy} color="#d4af37" label="Puntos distribuidos" value={stats.totalPoints} />
        <Summary icon={Banknote} color="#10b981" label="Ingresos (PEN)" value={Number(stats.revenue).toFixed(2)} />
        <Summary icon={Package} color="#3b82f6" label="Sobres abiertos" value={stats.packOpenings} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <BarChart title="Cartas por rareza" data={stats.rarities} colorized />
        <BarChart title="Usuarios por rol" data={stats.usersByRole} />
        <BarChart title="Órdenes por estado" data={stats.ordersByStatus} />
      </div>
    </div>
  );
}

function Summary({
  icon: Icon,
  color,
  label,
  value,
}: {
  icon: typeof Trophy;
  color: string;
  label: string;
  value: string | number;
}): React.ReactElement {
  return (
    <div className="glass-card flex items-center gap-3 rounded-2xl p-5">
      <span
        className="flex h-11 w-11 items-center justify-center rounded-xl"
        style={{ color, backgroundColor: `${color}1f` }}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <div className="font-display text-2xl font-black tabular-nums text-foreground">
          {value}
        </div>
        <div className="text-xs text-muted">{label}</div>
      </div>
    </div>
  );
}

function BarChart({
  title,
  data,
  colorized = false,
}: {
  title: string;
  data: AdminStatBucket[];
  colorized?: boolean;
}): React.ReactElement {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="glass-card rounded-2xl p-5">
      <h3 className="font-display text-sm font-bold uppercase tracking-[0.15em] text-foreground">
        {title}
      </h3>
      <div className="mt-4 flex flex-col gap-3">
        {data.length === 0 && <p className="text-xs text-muted">Sin datos.</p>}
        {data.map((d) => (
          <div key={d.label}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-muted">{d.label}</span>
              <span className="font-semibold text-foreground">{d.value}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-foreground/10">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(d.value / max) * 100}%`,
                  backgroundColor: colorized && d.color ? d.color : "#0d9488",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
