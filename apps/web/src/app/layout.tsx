import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Ryses — Todo en su sitio", description: "Descubre Ryses, conecta tu iPhone, configura controles y descarga la aplicación para Windows.", icons: { icon: [{ url: "/ryses-mark.svg?v=20261221", type: "image/svg+xml" }, { url: "/ryses-app.png?v=20261221", type: "image/png" }], shortcut: "/ryses-mark.svg?v=20261221", apple: "/icon.png?v=20261221" } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es"><body>{children}</body></html>; }


