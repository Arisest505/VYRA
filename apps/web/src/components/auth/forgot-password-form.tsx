"use client";

import { useState } from "react";
import Link from "next/link";

const inputClass =
  "w-full rounded-xl bg-white px-3 py-2.5 text-sm text-foreground ring-1 ring-border outline-none transition placeholder:text-muted focus:ring-2 focus:ring-primary/40";

export default function ForgotPasswordForm(): React.ReactElement {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setSent(true);
    setLoading(false);
  }

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-foreground">
          Si el email existe, te enviamos un enlace para restablecer tu
          contraseña.
        </p>
        <Link
          href="/login"
          className="text-sm text-muted hover:text-foreground"
        >
          Volver al inicio de sesión
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input
        className={inputClass}
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? "Enviando…" : "Enviar enlace"}
      </button>
      <p className="text-center text-xs text-muted">
        <Link href="/login" className="hover:text-foreground">
          Volver al inicio de sesión
        </Link>
      </p>
    </form>
  );
}
