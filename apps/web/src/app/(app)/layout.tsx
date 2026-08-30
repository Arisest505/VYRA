import type { ReactNode } from "react";
import { auth } from "@/auth";
import { AppShell } from "@/components/app/app-shell";
import type { AppUser } from "@/components/app/types";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: ReactNode;
}): Promise<React.ReactElement> {
  const session = await auth();
  const user: AppUser | null = session?.user
    ? {
        username:
          session.user.username ?? session.user.name ?? "Entrenador",
        image: session.user.image ?? null,
        role: session.user.role,
      }
    : null;

  return <AppShell user={user}>{children}</AppShell>;
}
