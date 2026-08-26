import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppHeader } from "@/components/app/app-header";
import { AchievementsView } from "./achievements-view";

export const dynamic = "force-dynamic";

export default async function AchievementsPage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-6 pb-24 pt-12">
        <AchievementsView />
      </main>
    </div>
  );
}
