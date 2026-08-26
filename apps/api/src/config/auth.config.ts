export interface AuthConfig {
  secret: string;
  cookieName: string;
}

export function getAuthConfig(): AuthConfig {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET no está configurado");
  }
  const useSecureCookies = process.env.NODE_ENV === "production";
  const cookieName =
    process.env.AUTH_COOKIE_NAME ??
    (useSecureCookies
      ? "__Secure-authjs.session-token"
      : "authjs.session-token");
  return { secret, cookieName };
}
