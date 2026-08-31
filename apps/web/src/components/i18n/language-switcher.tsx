"use client";

import { useI18n } from "@/i18n/context";
import type { Locale } from "@/i18n/dictionaries";
import { Globe } from "lucide-react";

export function LanguageSwitcher({ variant = "default" }: { variant?: "default" | "ghost" | "landing" }) {
  const { locale, setLocale } = useI18n();

  const toggle = () => {
    const next: Locale = locale === "en" ? "es" : "en";
    setLocale(next);
  };

  if (variant === "landing") {
    return (
      <div className="flex items-center rounded-full bg-black/[0.04] p-0.5 dark:bg-white/[0.06]">
        {(["en", "es"] as Locale[]).map((l) => (
          <button
            key={l}
            onClick={() => setLocale(l)}
            aria-label={`Switch to ${l}`}
            className={`rounded-full px-2.5 py-1 text-[11px] font-black tracking-widest transition ${locale === l ? "bg-white text-black shadow dark:bg-white dark:text-black" : "text-muted hover:text-foreground dark:text-white/60 dark:hover:text-white"}`}
          >
            {l.toUpperCase()}
          </button>
        ))}
        <Globe className="ml-1 mr-1 h-3 w-3 text-muted dark:text-white/30" />
      </div>
    );
  }

  if (variant === "ghost") {
    return (
      <button
        onClick={toggle}
        aria-label="Change language"
        className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/70 px-3 py-1.5 text-xs font-semibold text-foreground backdrop-blur transition hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-white/80"
      >
        <Globe className="h-3.5 w-3.5" />
        {locale.toUpperCase()}
        <span className="opacity-40">/</span>
        <span className="opacity-60">{locale === "en" ? "ES" : "EN"}</span>
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      aria-label="Change language"
      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-sm font-medium text-white/80 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
    >
      <Globe className="h-4 w-4" />
      <span>{locale === "en" ? "English" : "Español"}</span>
      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tracking-widest">{locale === "en" ? "ES" : "EN"}</span>
    </button>
  );
}
