import { NextRequest, NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { sendVerificationEmail } from "@/lib/email";
import { clientIp, hashToken, randomToken, rateLimit, validOrigin } from "@/lib/security";
import { forgotSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const parsed = await readJson(request, forgotSchema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const email = parsed.data.email;
  const limited = await rateLimit(`verify-resend:${email}`, 3, 15 * 60 * 1000);
  const ipLimited = await rateLimit(`verify-resend-ip:${clientIp(request)}`, 10, 15 * 60 * 1000);
  if (!limited.allowed || !ipLimited.allowed) {
    return NextResponse.json({ ok: true, message: "Kalau email terdaftar, tautan baru sudah dikirim." });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (user && !user.emailVerifiedAt) {
    const token = randomToken();
    await prisma.verificationToken.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
    });
    await sendVerificationEmail(email, token);
  }
  return NextResponse.json({ ok: true, message: "Kalau email terdaftar, tautan baru sudah dikirim." });
}
