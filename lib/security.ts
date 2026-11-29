import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { appUrl } from "@/lib/env";

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function tokensMatch(token: string, expectedHash: string): boolean {
  const a = Buffer.from(hashToken(token), "hex");
  const b = Buffer.from(expectedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

const commonPasswords = new Set([
  "password123", "1234567890", "qwerty123", "admin12345", "iloveyou123",
  "saji12345", "rahasia123", "katasandi123", "abcdefghij", "1122334455",
]);

export function passwordStrengthError(password: string): string | null {
  if (password.length < 10) return "Password minimal 10 karakter.";
  if (password.length > 128) return "Password terlalu panjang.";
  if (commonPasswords.has(password.toLowerCase())) return "Password ini terlalu umum.";
  if (!/[a-z]/i.test(password) || !/[0-9]/.test(password)) {
    return "Password harus berisi huruf dan angka.";
  }
  return null;
}

export function clientIp(request: NextRequest): string {
  const vercel = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercel) return sanitizeIp(vercel);
  const forwarded = request.headers.get("x-forwarded-for")?.split(",");
  if (forwarded?.length) return sanitizeIp(forwarded[forwarded.length - 1]!);
  return sanitizeIp(request.headers.get("x-real-ip") ?? "unknown");
}

function sanitizeIp(value: string): string {
  return value.replace(/[^a-fA-F0-9.:]/g, "").slice(0, 100) || "unknown";
}

export function validOrigin(request: NextRequest): boolean {
  if (request.method === "GET" || request.method === "HEAD" || request.method === "OPTIONS") {
    return true;
  }
  const origin = request.headers.get("origin");
  if (!origin) return request.headers.get("sec-fetch-site") === "same-origin";
  try {
    const allowed = new URL(appUrl()).origin;
    return origin === allowed || origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<{ allowed: boolean; remaining: number }> {
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMs);
  const record = await prisma.rateLimit.findUnique({ where: { key } });

  if (!record || record.windowStart.getTime() < windowStart.getTime()) {
    await prisma.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, windowStart: now },
      update: { count: 1, windowStart: now },
    });
    return { allowed: true, remaining: limit - 1 };
  }

  if (record.count >= limit) return { allowed: false, remaining: 0 };

  const updated = await prisma.rateLimit.update({
    where: { key },
    data: { count: { increment: 1 } },
  });
  return { allowed: true, remaining: Math.max(0, limit - updated.count) };
}
