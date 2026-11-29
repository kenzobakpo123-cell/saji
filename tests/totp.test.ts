import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret, generateRecoveryCodes, otpAuthUri, totpAt, verifyTotp } from "@/lib/totp";

const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

describe("autentikasi dua langkah", () => {
  it("menghasilkan dan memverifikasi kode Six digit", () => {
    const now = 1111111109_000;
    const code = totpAt(secret, Math.floor(now / 30_000));
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTotp(secret, code, now)).toBe(true);
    expect(verifyTotp(secret, "000000", now + 120_000)).toBe(false);
    expect(verifyTotp(secret, "12345", now)).toBe(false);
  });

  it("mengenkripsi secret dengan JWT_SECRET", () => {
    process.env.JWT_SECRET = "rahasia-2fa-untuk-test-yang-cukup-panjang";
    const stored = encryptSecret(secret);
    expect(stored.startsWith("v1.")).toBe(true);
    expect(decryptSecret(stored)).toBe(secret);
    expect(() => decryptSecret("v2.abc.def.ghi")).toThrow();
  });

  it("menyusun URI authenticator dan kode cadangan unik", () => {
    expect(otpAuthUri(secret, "aku@example.com")).toContain("issuer=Saji");
    const codes = generateRecoveryCodes(8);
    expect(codes).toHaveLength(8);
    expect(new Set(codes).size).toBe(8);
  });
});
