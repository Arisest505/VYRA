import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { InventoryView } from "./inventory-view";

export const dynamic = "force-dynamic";

export default async function InventoryPage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-4xl pt-6">
      <InventoryView />
    </main>
  );
}
