"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const inputClass =
  "w-full rounded-lg border border-white/10 bg-neutral-800/60 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 outline-none transition focus:border-violet-400";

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
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true";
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
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {info && (
        <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
          {info}
        </p>
      )}
      {error && (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}

      {googleEnabled && (
        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl: "/" })}
          className="w-full rounded-lg border border-white/10 bg-white px-3 py-2 text-sm font-medium text-neutral-900 transition hover:bg-neutral-200"
        >
          Continuar con Google
        </button>
      )}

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
          className="w-full rounded-lg bg-violet-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:opacity-50"
        >
          {loading ? "Entrando…" : "Iniciar sesión"}
        </button>
      </form>

      <div className="flex items-center justify-between text-xs text-neutral-400">
        <Link href="/forgot-password" className="hover:text-neutral-200">
          ¿Olvidaste tu contraseña?
        </Link>
        <Link href="/register" className="hover:text-neutral-200">
          Crear cuenta
        </Link>
      </div>
    </div>
  );
}
