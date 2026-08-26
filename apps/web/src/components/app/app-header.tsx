import Link from "next/link";
import { auth } from "@/auth";
import SignOutButton from "@/components/auth/sign-out-button";

const NAV = [
  { href: "/packs", label: "Sobres" },
  { href: "/missions", label: "Misiones" },
  { href: "/events", label: "Eventos" },
  { href: "/coleccion", label: "Catálogo" },
  { href: "/collection", label: "Colección" },
  { href: "/inventory", label: "Inventario" },
  { href: "/rankings", label: "Rankings" },
  { href: "/achievements", label: "Logros" },
  { href: "/profile", label: "Perfil" },
];

export async function AppHeader(): Promise<React.ReactElement> {
  const session = await auth();
  const username = session?.user?.username ?? session?.user?.email ?? null;
  const isAdmin = session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN";

  return (
    <header className="border-b border-white/5 bg-background/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-6">
        <Link href="/" className="font-display text-xl font-bold text-gradient">
          VYRA
        </Link>
        <div className="flex flex-1 items-center gap-5 overflow-x-auto whitespace-nowrap text-sm">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="text-muted transition hover:text-white"
            >
              {n.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" className="text-amber-400 transition hover:text-amber-300">
              Admin
            </Link>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-sm text-muted lg:inline">{username}</span>
          <SignOutButton />
        </div>
      </nav>
    </header>
  );
}
