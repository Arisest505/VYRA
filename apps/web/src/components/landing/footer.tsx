"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/context";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export function Footer(): React.ReactElement {
  const { t } = useI18n();
  return (
    <footer className="relative border-t border-border dark:border-white/5">
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <h2 className="font-display text-3xl font-bold text-foreground dark:text-white md:text-5xl">
          {t.footer.ctaTitle}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted dark:text-white/60">
          {t.footer.ctaDesc}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/register">
            <Button size="lg">{t.footer.ctaPrimary}</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="border-border dark:border-white/15 bg-black/[0.02] dark:bg-white/5 text-foreground dark:text-white hover:bg-black/[0.04] dark:bg-white/10">
              {t.footer.ctaSecondary}
            </Button>
          </Link>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <LanguageSwitcher />
          <ThemeToggle variant="landing" />
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-border dark:border-white/5 pt-8 text-sm text-muted dark:text-white/40 md:flex-row">
          <span className="font-display font-bold text-foreground dark:text-white">VYRA — {t.footer.vision}</span>
          <span>{t.footer.rights}</span>
        </div>
        <div className="mt-2 text-xs text-foreground dark:text-white/30">{t.footer.built}</div>
      </div>
    </footer>
  );
}
