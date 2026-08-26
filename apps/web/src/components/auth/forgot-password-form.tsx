"use client";

import { useState } from "react";
import Link from "next/link";

const inputClass =
  "w-full rounded-lg border border-white/10 bg-neutral-800/60 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 outline-none transition focus:border-violet-400";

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
        <p className="text-sm text-neutral-300">
          Si el email existe, te enviamos un enlace para restablecer tu
          contraseña.
        </p>
        <Link
          href="/login"
          className="text-sm text-neutral-400 hover:text-neutral-200"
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
        className="w-full rounded-lg bg-violet-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:opacity-50"
      >
        {loading ? "Enviando…" : "Enviar enlace"}
      </button>
      <p className="text-center text-xs text-neutral-400">
        <Link href="/login" className="hover:text-neutral-200">
          Volver al inicio de sesión
        </Link>
      </p>
    </form>
  );
}
