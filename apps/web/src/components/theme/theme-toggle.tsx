"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/theme/context";

export function ThemeToggle({ variant = "default" }: { variant?: "default" | "ghost" | "landing" }) {
  const { theme, toggle } = useTheme();

  if (variant === "landing") {
    return (
      <button
        onClick={toggle}
        aria-label="Toggle theme"
        className="flex items-center gap-2 rounded-full border border-border bg-white/60 backdrop-blur transition hover:bg-white/80 dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/10"
      >
        <div className="flex rounded-full bg-black/[0.06] p-0.5 dark:bg-white/[0.08]">
          <span className={`rounded-full p-1 transition ${theme === "light" ? "bg-white text-black shadow" : "text-muted dark:text-white/50"}`}>
            <Sun className="h-3.5 w-3.5" />
          </span>
          <span className={`rounded-full p-1 transition ${theme === "dark" ? "bg-white text-black shadow" : "text-muted dark:text-white/50"}`}>
            <Moon className="h-3.5 w-3.5" />
          </span>
        </div>
      </button>
    );
  }

  if (variant === "ghost") {
    return (
      <button
        onClick={toggle}
        aria-label="Toggle theme"
        className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white/70 backdrop-blur transition hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-white/80"
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium transition hover:bg-surface-2"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
