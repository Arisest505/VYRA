import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { RewardsView } from "./rewards-view";

export const dynamic = "force-dynamic";

export default async function RewardsPage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-5xl pt-6">
      <RewardsView />
    </main>
  );
}
