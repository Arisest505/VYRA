import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ProfileView } from "./profile-view";

export const dynamic = "force-dynamic";

export default async function ProfilePage(): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-4xl pt-6">
      <ProfileView />
    </main>
  );
}
