"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children, initialTheme }: { children: ReactNode; initialTheme?: Theme }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme ?? "dark");

  useEffect(() => {
    // apply initial theme on mount (handles SSR initialTheme)
    apply(theme);
    // if no initialTheme from server, fallback to localStorage/prefers
    if (!initialTheme) {
      const saved = localStorage.getItem("vyra-theme") as Theme | null;
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const resolved: Theme = saved ?? (prefersDark ? "dark" : "light");
      if (resolved !== theme) {
        setThemeState(resolved);
        apply(resolved);
      }
    }
  }, []);

  const apply = (t: Theme) => {
    document.documentElement.setAttribute("data-theme", t);
    document.documentElement.classList.toggle("dark", t === "dark");
    document.documentElement.style.colorScheme = t;
  };

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem("vyra-theme", t);
    document.cookie = `vyra_theme=${t}; path=/; max-age=31536000`;
    apply(t);
  };

  const toggle = () => setTheme(theme === "dark" ? "light" : "dark");

  return <ThemeContext.Provider value={{ theme, setTheme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

// for inline script to avoid FOUC
export const themeScript = `
(function(){
  try{
    var s=localStorage.getItem('vyra-theme');
    var m=window.matchMedia('(prefers-color-scheme: dark)').matches;
    var t=s||(m?'dark':'light');
    document.documentElement.setAttribute('data-theme',t);
    if(t==='dark') document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme=t;
  }catch(e){}
})();
`;
