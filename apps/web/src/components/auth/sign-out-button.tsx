"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton(): React.ReactElement {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="rounded-lg border border-white/10 px-3 py-2 text-sm text-neutral-200 transition hover:bg-white/10"
    >
      Cerrar sesión
    </button>
  );
}
