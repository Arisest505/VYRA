import Link from "next/link";
import { auth } from "@/auth";
import SignOutButton from "@/components/auth/sign-out-button";

export default async function Home(): Promise<React.ReactElement> {
  const session = await auth();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 text-neutral-50">
      <h1 className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-5xl font-black tracking-tight text-transparent">
        VYRA
      </h1>
      <p className="text-neutral-400">Colecciona. Descubre. Evoluciona.</p>

      {session?.user ? (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-neutral-200">
            Hola, {session.user.username ?? session.user.email} · rol{" "}
            {session.user.role}
          </p>
          <SignOutButton />
        </div>
      ) : (
        <div className="flex gap-3">
          <Link
            href="/login"
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-neutral-200 transition hover:bg-white/10"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-400"
          >
            Registrarse
          </Link>
        </div>
      )}
    </main>
  );
}
