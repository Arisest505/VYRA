import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppHeader } from "@/components/app/app-header";
import { CollectionView } from "./collection-view";

export const dynamic = "force-dynamic";

export default async function CollectionPage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader
        username={session.user.username ?? session.user.email ?? null}
      />
      <main className="mx-auto max-w-7xl px-6 pb-24 pt-12">
        <CollectionView />
      </main>
    </div>
  );
}
