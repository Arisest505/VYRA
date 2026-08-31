"use client";

import Link from "next/link";
import { CollectibleCard } from "@/components/card/collectible-card";
import { VyraLogo } from "@/components/profile/vyra-logo";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { LandingCard } from "@/components/landing/types";
import { useI18n } from "@/i18n/context";

export function AuthShell({
  mode,
  card,
  children,
}: {
  mode: "login" | "register";
  card: LandingCard;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const isLogin = mode === "login";

  return (
    <main className="relative flex min-h-screen flex-col bg-background">
      {/* bg orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-20 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute -right-24 bottom-20 h-96 w-96 rounded-full bg-violet-400/15 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
      </div>

      {/* top bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <Link href="/" className="flex items-center gap-2">
          <VyraLogo color="#0d9488" className="h-8 w-8" />
          <span className="font-display text-lg font-black tracking-tight text-foreground">VYRA</span>
          <span className="hidden text-[10px] font-bold tracking-[0.3em] text-muted md:inline">UNIVERSE</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle variant="ghost" />
          <LanguageSwitcher variant="ghost" />
          <Link href="/" className="hidden text-sm font-medium text-muted hover:text-foreground md:inline">
            ← Home
          </Link>
        </div>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 md:px-6">
        <div
          className={`flex w-full max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-surface shadow-[0_20px_80px_rgba(0,0,0,0.12)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_20px_80px_rgba(0,0,0,0.4)] ${isLogin ? "flex-col md:flex-row" : "flex-col md:flex-row-reverse"}`}
        >
          {/* form side */}
          <div className="flex w-full flex-col justify-center px-8 py-10 md:w-[52%] md:px-10 lg:px-12">
            <div className="mb-8 md:hidden flex flex-col items-center text-center">
              <VyraLogo color="#0d9488" className="h-10 w-10" />
              <h1 className="mt-2 font-display text-2xl font-black text-foreground">VYRA</h1>
            </div>
            {children}
          </div>

          {/* card side */}
          <div className="relative hidden w-[48%] flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-[#0d9488] via-[#0f766e] to-[#1a1a2e] p-8 text-white md:flex dark:from-[#0d1a1a] dark:via-[#0f2a2a] dark:to-[#1a1a3a]">
            {/* pattern */}
            <div
              className="pointer-events-none absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
            />
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-black/[0.04] dark:bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />

            <div className="relative z-10 flex w-full justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
              <span>{t.auth.cardBadge}</span>
              <span className="rounded-full border border-white/20 bg-black/[0.04] dark:bg-white/10 px-2 py-0.5">{card.rarityCode}</span>
            </div>

            <div className="relative z-10 w-56 lg:w-64">
              <div className="animate-float">
                <CollectibleCard
                  name={card.name}
                  code={card.code}
                  rarityCode={card.rarityCode}
                  color={card.rarityColor}
                  image={card.imageUrl ?? null}
                  reveal={false}
                />
              </div>
            </div>

            <div className="relative z-10 text-center">
              <p className="font-display text-lg font-bold leading-tight text-white">
                &ldquo;{isLogin ? t.auth.cardQuoteLogin : t.auth.cardQuoteRegister}&rdquo;
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.2em] text-white/60">
                {card.name} • {card.code}
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="relative z-10 pb-6 text-center text-xs text-muted">© 2026 VYRA — Collect. Discover. Evolve.</p>
    </main>
  );
}
