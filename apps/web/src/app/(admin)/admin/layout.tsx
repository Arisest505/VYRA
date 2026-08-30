import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import type { AppUser } from "@/components/app/types";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}): Promise<React.ReactElement> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    redirect("/");
  }

  const user: AppUser = {
    username: session.user.username ?? session.user.name ?? "Administrador",
    image: session.user.image ?? null,
    role: session.user.role,
  };

  return <AdminShell user={user}>{children}</AdminShell>;
}
