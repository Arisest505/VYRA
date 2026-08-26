import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import SignOutButton from "@/components/auth/sign-out-button";
import { CollectionView } from "./collection-view";

export const dynamic = "force-dynamic";

export default async function CollectionPage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-white/5 bg-background/70 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="font-display text-xl font-bold text-gradient">
            VYRA
          </Link>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/coleccion" className="text-muted transition hover:text-white">
              Catálogo
            </Link>
            <Link href="/collection" className="font-medium text-white">
              Mi colección
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:inline">
              {session.user.username ?? session.user.email}
            </span>
            <SignOutButton />
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-24 pt-12">
        <CollectionView />
      </main>
    </div>
  );
}
