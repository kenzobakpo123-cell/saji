import { NextRequest, NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { guardRequest, isDenied } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/email";
import { clientIp, hashToken, randomToken, rateLimit, validOrigin } from "@/lib/security";
import { forgotSchema } from "@/lib/validation";

const generic = () =>
  NextResponse.json({
    ok: true,
    message: "Kalau email ini terdaftar, kami sudah mengirim tautan pengganti password.",
  });

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const decision = await guardRequest(request, "write");
  if (isDenied(decision)) return apiError("Terlalu banyak permintaan.", 429);

  const parsed = await readJson(request, forgotSchema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const email = parsed.data.email;
  const limited = await rateLimit(`forgot:${email}`, 3, 15 * 60 * 1000);
  const ipLimited = await rateLimit(`forgot-ip:${clientIp(request)}`, 10, 15 * 60 * 1000);
  if (!limited.allowed || !ipLimited.allowed) return generic();

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return generic();

  const token = randomToken();
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  });
  await sendPasswordResetEmail(email, token);
  return generic();
}
