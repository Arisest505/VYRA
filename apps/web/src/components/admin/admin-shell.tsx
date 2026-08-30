"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/dashboard/toast";
import { ConfirmProvider } from "@/components/dashboard/confirm";
import { AdminSidebar } from "./admin-sidebar";
import { AdminHeader } from "./admin-header";
import type { AppUser } from "@/components/app/types";

export function AdminShell({
  user,
  children,
}: {
  user: AppUser;
  children: ReactNode;
}): React.ReactElement {
  return (
    <ConfirmProvider>
      <ToastProvider>
        <div className="min-h-screen">
          <AdminSidebar user={user} />
          <AdminHeader user={user} />
          <main className="px-4 pb-24 pt-24 sm:px-6 lg:pl-72 lg:pr-8">
            <div className="mx-auto max-w-7xl">{children}</div>
          </main>
        </div>
      </ToastProvider>
    </ConfirmProvider>
  );
}
