import type { DefaultSession } from "next-auth";
import type { Role } from "@vyra/database";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      username: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    username: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    username: string | null;
  }
}
