import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiError, readJson } from "@/lib/api";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { sendSecurityNotice } from "@/lib/email";
import { validOrigin, verifyPassword } from "@/lib/security";
import { destroySession, getCurrentUser } from "@/lib/session";
import { verifyTotp } from "@/lib/totp";
import { activeSecret } from "@/lib/two-factor";

const schema = z.object({ password: z.string().min(1), code: z.string().regex(/^\d{6}$/) });

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const viewer = await getCurrentUser();
  if (!viewer) return apiError("Belum login.", 401);

  const parsed = await readJson(request, schema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const user = await prisma.user.findUnique({ where: { id: viewer.id } });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return apiError("Password salah.", 400);
  }
  const secret = activeSecret(user);
  if (!secret || !verifyTotp(secret, parsed.data.code)) return apiError("Kode 2FA salah.", 400);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { twoFactorSecret: null, twoFactorRecovery: null, twoFactorEnabledAt: null },
    }),
    prisma.session.updateMany({ where: { userId: user.id }, data: { revokedAt: new Date() } }),
  ]);
  await sendSecurityNotice(user.email, "2FA dinonaktifkan", "Authenticator sudah dilepas dari akun Saji kamu.");
  await audit("2FA_DISABLE", { userId: user.id, request });
  await destroySession();
  return NextResponse.json({ ok: true });
}
