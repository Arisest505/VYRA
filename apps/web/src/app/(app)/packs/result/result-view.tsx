"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

type ConfirmState = "idle" | "loading" | "paid" | "notpaid";

export function ResultView(): React.ReactElement {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const paymentId = searchParams.get("payment_id");
  const orderId = searchParams.get("external_reference");
  const [confirm, setConfirm] = useState<ConfirmState>("idle");

  useEffect(() => {
    if (status === "success" && paymentId && orderId) {
      setConfirm("loading");
      fetch(`/api/v1/orders/${orderId}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId }),
      })
        .then((r) => r.json())
        .then((d) => setConfirm(d.status === "PAID" ? "paid" : "notpaid"))
        .catch(() => setConfirm("notpaid"));
    }
  }, [status, paymentId, orderId]);

  function render() {
    if (status === "failure") {
      return (
        <StateCard
          icon={<XCircle className="h-10 w-10 text-red-400" />}
          title="Pago rechazado"
          desc="El pago no se pudo completar. Inténtalo de nuevo."
        />
      );
    }
    if (status === "pending") {
      return (
        <StateCard
          icon={<Clock className="h-10 w-10 text-amber-600" />}
          title="Pago pendiente"
          desc="Tu pago está siendo procesado. Te avisaremos cuando se confirme."
        />
      );
    }
    if (status === "success") {
      if (confirm === "paid") {
        return (
          <StateCard
            icon={<CheckCircle2 className="h-10 w-10 text-emerald-400" />}
            title="¡Pago aprobado!"
            desc="El sobre ya está en tu inventario."
          />
        );
      }
      return (
        <StateCard
          icon={<Clock className="h-10 w-10 text-amber-600" />}
          title="Confirmando pago…"
          desc="Verificando el estado de tu pago."
        />
      );
    }
    return (
      <StateCard
        icon={<Clock className="h-10 w-10 text-muted" />}
        title="Resultado del pago"
        desc="No hay información de pago disponible."
      />
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">{render()}</div>
    </main>
  );
}

function StateCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}): React.ReactElement {
  return (
    <div className="rounded-3xl border border-border bg-surface p-8 text-center">
      <div className="mb-4 flex justify-center">{icon}</div>
      <h1 className="font-display text-2xl font-bold text-foreground">{title}</h1>
      <p className="mt-2 text-muted">{desc}</p>
      <Link
        href="/packs"
        className="mt-6 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
      >
        Volver a sobres
      </Link>
    </div>
  );
}
