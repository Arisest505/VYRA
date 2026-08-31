import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
import { cookies } from "next/headers";
import { Analytics } from "@vercel/analytics/next";
import { I18nProvider } from "@/i18n/context";
import { ThemeProvider, type Theme } from "@/theme/context";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VYRA — Collect. Discover. Evolve. | Real Rewards",
  description:
    "Digital collectible universe: cards, packs, rewards, events and lore. Real money, gift cards & physical cards. Funding the dream game.",
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}): Promise<React.ReactNode> {
  const store = await cookies();
  const themeCookie = store.get("vyra_theme")?.value as Theme | undefined;
  const localeCookie = store.get("vyra_locale")?.value;
  const lang = localeCookie === "es" ? "es" : "en";
  const initialTheme: Theme | undefined = themeCookie === "light" || themeCookie === "dark" ? themeCookie : undefined;

  return (
    <html lang={lang} suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="font-sans" suppressHydrationWarning>
        <ThemeProvider initialTheme={initialTheme}>
          <I18nProvider>{children}</I18nProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
