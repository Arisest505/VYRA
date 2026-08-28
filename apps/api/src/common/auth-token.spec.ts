import { decryptSessionToken } from "./auth-token";

jest.mock("jose", () => ({
  jwtDecrypt: jest.fn(),
}));

import { jwtDecrypt } from "jose";

describe("decryptSessionToken", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("deriva una clave de 64 bytes para A256CBC-HS512", async () => {
    (jwtDecrypt as jest.Mock).mockResolvedValue({ payload: { sub: "u1" } });

    await decryptSessionToken("token", "secret", "salt");

    const resolver = (jwtDecrypt as jest.Mock).mock.calls[0][1] as (
      header: { enc: string },
    ) => Uint8Array;

    const key = resolver({ enc: "A256CBC-HS512" });
    expect(key).toBeInstanceOf(Uint8Array);
    expect(key.byteLength).toBe(64);
  });

  it("deriva una clave de 32 bytes para A256GCM", async () => {
    (jwtDecrypt as jest.Mock).mockResolvedValue({ payload: {} });

    await decryptSessionToken("token", "secret", "salt");

    const resolver = (jwtDecrypt as jest.Mock).mock.calls[0][1] as (
      header: { enc: string },
    ) => Uint8Array;

    expect(resolver({ enc: "A256GCM" }).byteLength).toBe(32);
  });

  it("rechaza algoritmos de cifrado no soportados", async () => {
    (jwtDecrypt as jest.Mock).mockResolvedValue({ payload: {} });

    await decryptSessionToken("token", "secret", "salt");

    const resolver = (jwtDecrypt as jest.Mock).mock.calls[0][1] as (
      header: { enc: string },
    ) => Uint8Array;

    expect(() => resolver({ enc: "UNKNOWN" })).toThrow();
  });

  it("configura las opciones de descifrado correctas", async () => {
    (jwtDecrypt as jest.Mock).mockResolvedValue({ payload: { sub: "u1" } });

    const payload = await decryptSessionToken("token", "secret", "salt");

    expect(payload).toEqual({ sub: "u1" });
    const [, , options] = (jwtDecrypt as jest.Mock).mock.calls[0];
    expect(options).toMatchObject({
      keyManagementAlgorithms: ["dir"],
      contentEncryptionAlgorithms: ["A256CBC-HS512", "A256GCM"],
      clockTolerance: 15,
    });
  });
});
