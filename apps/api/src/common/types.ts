import type { Role } from "@vyra/database";

export interface AuthenticatedUser {
  id: string;
  email?: string;
  name?: string;
  username?: string | null;
  role: Role;
}
