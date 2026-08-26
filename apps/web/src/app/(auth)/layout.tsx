import type { ReactNode } from "react";

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}): ReactNode {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-4 text-neutral-100">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-neutral-900/60 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-3xl font-black tracking-tight text-transparent">
            VYRA
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            Colecciona. Descubre. Evoluciona.
          </p>
        </div>
        {children}
      </div>
    </main>
  );
}
