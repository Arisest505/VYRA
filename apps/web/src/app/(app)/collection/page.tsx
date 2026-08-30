import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CollectionView } from "./collection-view";

export const dynamic = "force-dynamic";

export default async function CollectionPage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-7xl pt-6">
      <CollectionView />
    </main>
  );
}
