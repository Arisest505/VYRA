"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const inputClass =
  "w-full rounded-xl bg-white px-3 py-2.5 text-sm text-foreground ring-1 ring-border outline-none transition placeholder:text-muted focus:ring-2 focus:ring-primary/40";

export default function ResetPasswordForm({
  token,
}: {
  token: string;
}): React.ReactElement {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(
        typeof data.error === "string"
          ? data.error
          : "No se pudo restablecer la contraseña.",
      );
      setLoading(false);
      return;
    }

    router.push("/login?reset=1");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-600">
          {error}
        </p>
      )}
      <input
        className={inputClass}
        type="password"
        placeholder="Nueva contraseña (mín. 8 caracteres)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="new-password"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? "Guardando…" : "Restablecer contraseña"}
      </button>
    </form>
  );
}
