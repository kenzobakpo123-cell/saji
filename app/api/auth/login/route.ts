import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { apiError, readJson } from "@/lib/api";
import { guardRequest, isDenied } from "@/lib/arcjet";
import { audit } from "@/lib/audit";
import { createChallenge } from "@/lib/challenge";
import { prisma } from "@/lib/db";
import { sendSecurityNotice } from "@/lib/email";
import { clientIp, rateLimit, validOrigin, verifyPassword } from "@/lib/security";
import { createSession } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

const dummyHash = bcrypt.hashSync("saji-dummy-password-untuk-waktu-konstan", 12);

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const decision = await guardRequest(request, "login");
  if (isDenied(decision)) return apiError("Terlalu banyak percobaan login.", 429);

  const parsed = await readJson(request, loginSchema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const { email, password } = parsed.data;
  const ipLimit = await rateLimit(`login:${clientIp(request)}`, 20, 15 * 60 * 1000);
  if (!ipLimit.allowed) return apiError("Terlalu banyak percobaan login.", 429);

  const user = await prisma.user.findUnique({ where: { email } });
  const passwordOk = await verifyPassword(password, user?.passwordHash ?? dummyHash);

  if (!user || !passwordOk) {
    if (user) {
      const failures = await rateLimit(`login-fail:${user.id}`, 3, 15 * 60 * 1000);
      if (!failures.allowed) {
        await prisma.session.updateMany({
          where: { userId: user.id },
          data: { revokedAt: new Date() },
        });
        await sendSecurityNotice(
          email,
          "Sesi Saji dicabut",
          "Ada terlalu banyak percobaan password gagal. Semua sesi pada akun ini sudah dicabut.",
        );
        await audit("LOGIN_LOCKOUT", { userId: user.id, request });
      }
    }
    return apiError("Email atau password salah.", 401);
  }

  if (!user.emailVerifiedAt) {
    return apiError("Email belum diverifikasi.", 403, { unverified: true });
  }

  if (user.twoFactorEnabledAt) {
    const challenge = await createChallenge(user.id, "2fa-login");
    return NextResponse.json({ ok: true, twoFactorRequired: true, challenge });
  }

  await createSession(user.id, request);
  await audit("LOGIN", { userId: user.id, request });
  return NextResponse.json({ ok: true });
}
