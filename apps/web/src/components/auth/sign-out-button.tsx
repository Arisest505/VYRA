"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton(): React.ReactElement {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="rounded-lg border border-border px-3 py-2 text-sm text-foreground transition hover:bg-foreground/5"
    >
      Cerrar sesión
    </button>
  );
}
