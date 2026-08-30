"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { GoogleIcon } from "./google-icon";

const inputClass =
  "w-full rounded-xl bg-white px-3 py-2.5 text-sm text-foreground ring-1 ring-border outline-none transition placeholder:text-muted focus:ring-2 focus:ring-primary/40";

type Messages = Record<string, string | string[] | undefined>;

function statusMessage(messages: Messages): string | null {
  if (messages.verified === "1") return "Email verificado. Ya puedes iniciar sesión.";
  if (messages.registered === "1")
    return "Cuenta creada. Revisa tu email para verificarla.";
  if (messages.error === "invalid_token") return "Token inválido o expirado.";
  if (messages.error === "OAuthAccountNotLinked")
    return "Este email ya está asociado a otro método de acceso.";
  return null;
}

export default function LoginForm({ messages }: { messages: Messages }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const info = statusMessage(messages);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (res?.error) {
      setError("Credenciales incorrectas.");
      setLoading(false);
      return;
    }
    window.location.href = "/";
  }

  return (
    <div className="space-y-4">
      {info && (
        <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-600">
          {info}
        </p>
      )}
      {error && (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl: "/" })}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-foreground ring-1 ring-border transition hover:bg-foreground/5"
      >
        <GoogleIcon className="h-5 w-5" />
        Continuar con Google
      </button>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted">o con email</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        <input
          className={inputClass}
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <input
          className={inputClass}
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_8px_24px_rgba(13,148,136,0.28)] transition hover:bg-primary/90 disabled:opacity-50"
        >
          {loading ? "Entrando…" : "Iniciar sesión"}
        </button>
      </form>

      <div className="flex items-center justify-between text-xs text-muted">
        <Link href="/forgot-password" className="hover:text-foreground">
          ¿Olvidaste tu contraseña?
        </Link>
        <Link href="/register" className="font-semibold text-primary hover:text-primary/80">
          Crear cuenta
        </Link>
      </div>
    </div>
  );
}
