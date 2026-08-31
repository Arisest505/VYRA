"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { GoogleIcon } from "./google-icon";
import { useI18n } from "@/i18n/context";

const inputClass =
  "w-full rounded-xl bg-surface border border-border px-3 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary/40 focus:ring-2 focus:ring-primary/20 dark:bg-white/[0.06] dark:border-white/10 dark:text-white dark:placeholder:text-white/40";

type Messages = Record<string, string | string[] | undefined>;

function statusMessage(messages: Messages, t: ReturnType<typeof useI18n>["t"]): string | null {
  if (messages.verified === "1") return t.auth.verified;
  if (messages.registered === "1") return t.auth.registered;
  if (messages.error === "invalid_token") return t.auth.invalidToken;
  if (messages.error === "OAuthAccountNotLinked") return t.auth.oauthLinked;
  return null;
}

export default function LoginForm({ messages }: { messages: Messages }) {
  const { t } = useI18n();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const info = statusMessage(messages, t);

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
      setError(t.auth.credentialsError);
      setLoading(false);
      return;
    }
    startTransition(() => {
      router.push("/dashboard");
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-black tracking-tight text-foreground">{t.auth.loginTitle}</h2>
        <p className="mt-1 text-sm text-muted">{t.auth.loginSubtitle}</p>
      </div>

      {info && <p className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-2.5 text-sm text-emerald-600 dark:text-emerald-300">{info}</p>}
      {error && <p className="rounded-xl bg-red-500/10 border border-red-500/20 px-3 py-2.5 text-sm text-red-600 dark:text-red-300">{error}</p>}

      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-surface border border-border px-3 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-2 dark:bg-white dark:text-black dark:border-transparent dark:hover:bg-white/90"
      >
        <GoogleIcon className="h-5 w-5" />
        {t.auth.google}
      </button>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted">{t.auth.or}</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted">{t.auth.email}</label>
          <input
            className={inputClass}
            type="email"
            placeholder={t.auth.emailPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-muted">{t.auth.password}</label>
            <Link href="/forgot-password" className="text-xs font-medium text-primary hover:text-primary/80">
              {t.auth.forgot}
            </Link>
          </div>
          <div className="relative">
            <input
              className={`${inputClass} pr-10`}
              type={show ? "text" : "password"}
              placeholder={t.auth.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-lg text-muted hover:text-foreground transition"
              aria-label={show ? t.auth.hide : t.auth.show}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-primary px-3 py-2.5 text-sm font-bold text-primary-foreground shadow-[0_8px_24px_rgba(13,148,136,0.28)] transition hover:bg-primary/90 disabled:opacity-50"
        >
          {loading ? t.auth.loginLoading : t.auth.loginBtn}
        </button>
      </form>

      <p className="text-center text-sm text-muted">
        {t.auth.noAccount}{" "}
        <Link href="/register" className="font-bold text-primary hover:text-primary/80">
          {t.auth.create}
        </Link>
      </p>
    </div>
  );
}
