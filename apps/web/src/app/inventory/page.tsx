import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppHeader } from "@/components/app/app-header";
import { InventoryView } from "./inventory-view";

export const dynamic = "force-dynamic";

export default async function InventoryPage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader
        username={session.user.username ?? session.user.email ?? null}
      />
      <main className="mx-auto max-w-4xl px-6 pb-24 pt-12">
        <InventoryView />
      </main>
    </div>
  );
}
