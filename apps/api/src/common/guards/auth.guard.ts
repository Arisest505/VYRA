import {
  CanActivate,
  Injectable,
  UnauthorizedException,
  type ExecutionContext,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";
import { decryptSessionToken } from "../auth-token";
import { getAuthConfig } from "../../config/auth.config";
import type { AuthenticatedUser } from "../types";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<
      Request & { user?: AuthenticatedUser }
    >();
    const user = await this.extractUser(request);
    if (!user) {
      throw new UnauthorizedException("No autenticado");
    }
    request.user = user;
    return true;
  }

  private async extractUser(
    request: Request,
  ): Promise<AuthenticatedUser | null> {
    const { secret, cookieName } = getAuthConfig();
    const token = this.getToken(request, cookieName);
    if (!token) {
      return null;
    }
    try {
      const payload = await decryptSessionToken(token, secret, cookieName);
      const id = payload.sub ?? payload.id;
      if (!id) {
        return null;
      }
      return {
        id,
        email: payload.email,
        name: payload.name,
        username: payload.username ?? null,
        role: (payload.role as AuthenticatedUser["role"]) ?? "USER",
      };
    } catch {
      return null;
    }
  }

  private getToken(request: Request, cookieName: string): string | null {
    const authHeader = request.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      try {
        return decodeURIComponent(authHeader.slice("Bearer ".length));
      } catch {
        return null;
      }
    }
    const cookieHeader = request.headers.cookie;
    if (!cookieHeader) {
      return null;
    }
    const match = cookieHeader.match(
      new RegExp(`(?:^|;\\s*)${cookieName}=([^;]+)`),
    );
    return match?.[1] ? decodeURIComponent(match[1]) : null;
  }
}
