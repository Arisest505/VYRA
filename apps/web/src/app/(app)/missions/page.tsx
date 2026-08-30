import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { MissionsView } from "./missions-view";

export const dynamic = "force-dynamic";

export default async function MissionsPage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-3xl pt-6">
      <MissionsView />
    </main>
  );
}
