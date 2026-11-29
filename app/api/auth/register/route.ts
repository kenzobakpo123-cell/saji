import { NextRequest, NextResponse } from "next/server";
import { apiError, conflictMessage, readJson } from "@/lib/api";
import { guardRequest, isDenied } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { sendVerificationEmail } from "@/lib/email";
import { audit } from "@/lib/audit";
import { clientIp, hashPassword, hashToken, passwordStrengthError, randomToken, rateLimit, validOrigin } from "@/lib/security";
import { registerSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);

  const parsed = await readJson(request, registerSchema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const { name, email, password } = parsed.data;
  const decision = await guardRequest(request, "register", email);
  if (isDenied(decision)) return apiError("Terlalu banyak pendaftaran. Coba lagi nanti.", 429);

  const strength = passwordStrengthError(password);
  if (strength) return apiError(strength, 400);

  const limited = await rateLimit(`register:${clientIp(request)}`, 5, 60 * 60 * 1000);
  if (!limited.allowed) return apiError("Terlalu banyak pendaftaran. Coba lagi nanti.", 429, { retryAfter: 3600 });

  let user;
  try {
    user = await prisma.user.create({
      data: { name, email, passwordHash: await hashPassword(password) },
    });
  } catch (error) {
    if (conflictMessage(error)) return apiError("Email ini sudah terdaftar.", 409);
    throw error;
  }

  const token = randomToken();
  await prisma.verificationToken.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
  });
  await sendVerificationEmail(email, token);
  await audit("REGISTER", { userId: user.id, request });

  return NextResponse.json({ ok: true, message: "Akun dibuat. Cek email untuk verifikasi." }, { status: 201 });
}
