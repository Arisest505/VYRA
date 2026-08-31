"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { dictionary, defaultLocale, type Locale, type Dictionary } from "./dictionaries";

interface I18nContextValue {
  locale: Locale;
  t: Dictionary;
  setLocale: (l: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);

  useEffect(() => {
    const saved = localStorage.getItem("vyra-locale") as Locale | null;
    if (saved && (saved === "en" || saved === "es")) {
      setLocaleState(saved);
      document.documentElement.lang = saved;
      return;
    }
    // default is en, so set html lang
    document.documentElement.lang = defaultLocale;
  }, []);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    localStorage.setItem("vyra-locale", l);
    document.cookie = `vyra_locale=${l}; path=/; max-age=31536000`;
    document.documentElement.lang = l;
  };

  const t = dictionary[locale];

  return <I18nContext.Provider value={{ locale, t, setLocale }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

// Helper for server components where we read cookie
export function getLocaleFromCookie(cookieHeader?: string | null): Locale {
  if (!cookieHeader) return defaultLocale;
  const match = cookieHeader.match(/vyra_locale=(en|es)/);
  if (match) return match[1] as Locale;
  return defaultLocale;
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionary[locale];
}
