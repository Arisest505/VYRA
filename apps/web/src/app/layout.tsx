import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "VYRA",
  description:
    "Plataforma de coleccionismo digital: cartas, recompensas y lore.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}): ReactNode {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
