"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import SignOutButton from "@/components/auth/sign-out-button";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useI18n } from "@/i18n/context";

export function Navbar({
  user,
}: {
  user: { username: string | null } | null;
}): React.ReactElement {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  const LINKS = [
    { href: "#colecciones", label: t.nav.collections },
    { href: "#rareza", label: t.nav.rarities },
    { href: "#lore", label: t.nav.lore },
    { href: "#rewards", label: t.nav.rewards },
    { href: "#vision", label: t.nav.vision },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70 dark:border-white/[0.07] dark:bg-[#08080f]/40 dark:supports-[backdrop-filter]:bg-[#08080f]/30">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="font-display text-xl font-black tracking-tight text-foreground dark:text-white">
          VYRA
          <span className="ml-2 hidden text-[10px] font-bold tracking-[0.3em] text-muted dark:text-white/40 md:inline">UNIVERSE</span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-muted transition hover:text-foreground dark:text-white/60 dark:hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle variant="landing" />
          <div className="rounded-full border border-border bg-black/[0.03] p-1 backdrop-blur dark:border-white/10 dark:bg-white/[0.06]">
            <LanguageSwitcher variant="landing" />
          </div>
          {user ? (
            <>
              <Link href="/dashboard" className="text-sm font-medium text-muted transition hover:text-foreground dark:text-white/70 dark:hover:text-white">
                {t.nav.myCollection}
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-muted hover:bg-black/5 hover:text-foreground dark:text-white/80 dark:hover:bg-white/10 dark:hover:text-white">
                  {t.nav.login}
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 dark:bg-white dark:text-black dark:hover:bg-white/90">
                  {t.nav.register}
                </Button>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle variant="landing" />
          <div className="rounded-full border border-border bg-black/[0.04] p-1 dark:border-white/10 dark:bg-white/10">
            <LanguageSwitcher variant="landing" />
          </div>
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-black/[0.04] text-foreground dark:border-white/10 dark:bg-white/5 dark:text-white"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-border bg-white/95 px-6 py-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#0f0f17]/95 md:hidden">
          <div className="flex flex-col gap-4">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-sm text-muted hover:text-foreground dark:text-white/70 dark:hover:text-white"
              >
                {l.label}
              </Link>
            ))}
            {user ? (
              <SignOutButton />
            ) : (
              <div className="flex gap-3">
                <Link href="/login">
                  <Button variant="outline" size="sm" className="w-full">
                    {t.nav.login}
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="w-full">
                    {t.nav.register}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
