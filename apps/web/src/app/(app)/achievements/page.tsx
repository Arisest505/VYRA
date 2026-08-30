import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AchievementsView } from "./achievements-view";

export const dynamic = "force-dynamic";

export default async function AchievementsPage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-3xl pt-6">
      <AchievementsView />
    </main>
  );
}
