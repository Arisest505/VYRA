import { hkdfSync } from "node:crypto";
import { jwtDecrypt } from "jose";

export interface SessionPayload {
  sub?: string;
  id?: string;
  email?: string;
  name?: string;
  username?: string | null;
  role?: string;
  [key: string]: unknown;
}

// Replica la derivación de clave de Auth.js (AUTH_SECRET + HKDF) para
// desencriptar el token de sesión (`authjs.session-token`) emitido por NextAuth.
function deriveKey(enc: string, secret: string, salt: string): Uint8Array {
  const length =
    enc === "A256CBC-HS512" ? 64 : enc === "A256GCM" ? 32 : null;
  if (!length) {
    throw new Error(`Algoritmo de cifrado JWE no soportado: ${enc}`);
  }
  const key = hkdfSync(
    "sha256",
    Buffer.from(secret, "utf8"),
    Buffer.from(salt, "utf8"),
    Buffer.from(`Auth.js Generated Encryption Key (${salt})`, "utf8"),
    length,
  );
  return new Uint8Array(key);
}

export async function decryptSessionToken(
  token: string,
  secret: string,
  salt: string,
): Promise<SessionPayload> {
  const { payload } = await jwtDecrypt(
    token,
    ({ enc }) => deriveKey(enc, secret, salt),
    {
      keyManagementAlgorithms: ["dir"],
      contentEncryptionAlgorithms: ["A256CBC-HS512", "A256GCM"],
      clockTolerance: 15,
    },
  );
  return payload as SessionPayload;
}
