import { beforeAll, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  clientIp,
  hashToken,
  passwordStrengthError,
  tokensMatch,
  validOrigin,
} from "@/lib/security";

function post(headers: Record<string, string> = {}) {
  return new NextRequest("https://saji-resep.vercel.app/api/auth/login", {
    method: "POST",
    headers,
  });
}

beforeAll(() => {
  process.env.APP_URL = "https://saji-resep.vercel.app";
});

describe("keamanan dasar", () => {
  it("menghindari password lemah", () => {
    expect(passwordStrengthError("pendek")).not.toBeNull();
    expect(passwordStrengthError("saji12345")).not.toBeNull();
    expect(passwordStrengthError("tanpaangka")).not.toBeNull();
    expect(passwordStrengthError("dapur12345")).toBeNull();
  });

  it("mengubah token menjadi hash SHA-256", () => {
    const token = "rahasia-token-yang-panjang";
    const hash = hashToken(token);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(tokensMatch(token, hash)).toBe(true);
    expect(tokensMatch(token + "x", hash)).toBe(false);
  });

  it("hanya menerima origin yang sama", () => {
    expect(validOrigin(post({ origin: "https://saji-resep.vercel.app" }))).toBe(true);
    expect(validOrigin(post({ origin: "https://jahat.example" }))).toBe(false);
    expect(validOrigin(post({ "sec-fetch-site": "same-origin" }))).toBe(true);
    expect(validOrigin(post())).toBe(false);
  });

  it("memakai IP terakhir dari x-forwarded-for", () => {
    expect(clientIp(post({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientIp(post({ "x-vercel-forwarded-for": "9.8.7.6" }))).toBe("9.8.7.6");
    expect(clientIp(post())).toBe("unknown");
  });
});
