"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/dashboard/toast";
import { ConfirmProvider } from "@/components/dashboard/confirm";
import { ProfileProvider } from "@/context/profile-context";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import type { AppUser } from "./types";

export function AppShell({
  user,
  children,
}: {
  user: AppUser | null;
  children: ReactNode;
}): React.ReactElement {
  return (
    <ConfirmProvider>
      <ToastProvider>
        <ProfileProvider>
          <div className="relative min-h-screen">
            <Sidebar user={user} />
            <div className="mx-auto w-full max-w-[1500px] px-4 pb-24 sm:px-6 lg:pl-28">
              <Topbar user={user} />
              {children}
            </div>
          </div>
        </ProfileProvider>
      </ToastProvider>
    </ConfirmProvider>
  );
}
