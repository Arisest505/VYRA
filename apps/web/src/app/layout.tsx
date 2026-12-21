import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Ryses — Todo en su sitio", description: "Descubre Ryses, conecta tu iPhone, configura controles y descarga la aplicación para Windows.", icons: { icon: "/favicon.ico", shortcut: "/favicon.ico", apple: "/icon.png" } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es"><body>{children}</body></html>; }

