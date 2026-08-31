const API_URL = process.env.API_INTERNAL_URL ?? "http://localhost:4000/api";

function getLocaleSync(): string {
  if (typeof document !== "undefined") {
    const m = document.cookie.match(/vyra_locale=(en|es)/);
    if (m && m[1]) return m[1];
    try {
      const ls = localStorage.getItem("vyra-locale");
      if (ls === "en" || ls === "es") return ls;
    } catch {}
    return "en";
  }
  return "en";
}

async function getLocaleAsync(): Promise<string> {
  if (typeof document !== "undefined") return getLocaleSync();
  try {
    // next/headers cookies() is async in Next 15
    const { cookies } = await import("next/headers");
    const store = await cookies();
    const c = store.get("vyra_locale")?.value;
    if (c === "en" || c === "es") return c;
  } catch {}
  return "en";
}

async function withLang(path: string, lang?: string): Promise<string> {
  const l = lang ?? (await getLocaleAsync());
  const sep = path.includes("?") ? "&" : "?";
  if (path.includes("lang=")) return path;
  return `${path}${sep}lang=${l}`;
}

export async function apiGet<T>(path: string, lang?: string): Promise<T> {
  const url = `${API_URL}${await withLang(path, lang)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API error ${res.status} on ${path}`);
  }
  return (await res.json()) as T;
}

// Client-side fetch helper that goes through Next.js proxy /api/v1/*
export async function clientFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const locale = getLocaleSync();
  const sep = path.includes("?") ? "&" : "?";
  const url = path.includes("lang=") ? path : `${path}${sep}lang=${locale}`;
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return (await res.json()) as T;
}
