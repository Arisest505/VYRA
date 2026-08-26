import Link from "next/link";
import SignOutButton from "@/components/auth/sign-out-button";

const NAV = [
  { href: "/coleccion", label: "Catálogo" },
  { href: "/packs", label: "Sobres" },
  { href: "/missions", label: "Misiones" },
  { href: "/events", label: "Eventos" },
  { href: "/collection", label: "Colección" },
  { href: "/inventory", label: "Inventario" },
  { href: "/profile", label: "Perfil" },
];

export function AppHeader({
  username,
}: {
  username: string | null;
}): React.ReactElement {
  return (
    <header className="border-b border-white/5 bg-background/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="font-display text-xl font-bold text-gradient">
          VYRA
        </Link>
        <div className="flex items-center gap-6 text-sm">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="text-muted transition hover:text-white"
            >
              {n.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-muted sm:inline">{username}</span>
          <SignOutButton />
        </div>
      </nav>
    </header>
  );
}
