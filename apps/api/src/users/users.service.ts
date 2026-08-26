import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { User } from "@vyra/database";

export type SafeUser = Omit<User, "passwordHash">;

@Injectable()
export class UsersService {
  async getMe(userId: string): Promise<SafeUser> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) {
      throw new NotFoundException("Usuario no encontrado");
    }
    const { passwordHash: _passwordHash, ...safe } = user;
    return safe;
  }
}
