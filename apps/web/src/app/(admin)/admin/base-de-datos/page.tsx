"use client";

import { useEffect, useState } from "react";
import { Database } from "lucide-react";

const LABELS: Record<string, string> = {
  users: "Usuarios",
  cards: "Cartas",
  creatures: "Criaturas",
  collections: "Colecciones",
  generations: "Generaciones",
  rarities: "Rarezas",
  loreChapters: "Capítulos de lore",
  rewards: "Recompensas",
  packs: "Sobres",
  events: "Eventos",
  missions: "Misiones",
  achievements: "Logros",
  cosmetics: "Cosméticos",
  orders: "Órdenes",
  notifications: "Notificaciones",
  auditLogs: "Registros de auditoría",
  packOpenings: "Sobres abiertos",
  pointsLedger: "Movimientos de puntos",
};

export default function DatabasePage(): React.ReactElement {
  const [data, setData] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    fetch("/api/v1/admin/database")
      .then((r) => r.json())
      .then((d: Record<string, number>) => setData(d));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d4af37]/15 text-[#d4af37]">
          <Database className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-muted">Administración pura</p>
          <h2 className="font-display text-3xl font-bold text-foreground">
            Base de Datos
          </h2>
        </div>
      </div>

      {!data ? (
        <p className="text-sm text-muted">Cargando…</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Object.entries(LABELS).map(([key, label]) => (
            <div
              key={key}
              className="glass-card rounded-2xl p-4 text-center"
            >
              <div className="font-display text-3xl font-black tabular-nums text-foreground">
                {data[key] ?? 0}
              </div>
              <div className="mt-1 text-xs font-medium text-muted">{label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
