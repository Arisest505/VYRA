import type { ReactNode } from "react";
import { VyraLogo } from "@/components/profile/vyra-logo";

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}): ReactNode {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-1/4 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl" />

      <div className="glass-card relative w-full max-w-sm rounded-[2rem] p-8">
        <div className="mb-8 flex flex-col items-center text-center">
          <VyraLogo color="#0d9488" className="h-12 w-12 drop-shadow" />
          <h1 className="mt-3 font-display text-3xl font-black tracking-tight text-gradient">
            VYRA
          </h1>
          <p className="mt-2 text-sm text-muted">
            Colecciona. Descubre. Evoluciona.
          </p>
        </div>
        {children}
      </div>
    </main>
  );
}
