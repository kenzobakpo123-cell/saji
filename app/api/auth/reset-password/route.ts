import { NextRequest, NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { audit } from "@/lib/audit";
import { guardRequest, isDenied } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { sendSecurityNotice } from "@/lib/email";
import { hashPassword, hashToken, validOrigin } from "@/lib/security";
import { verifyTotp } from "@/lib/totp";
import { activeSecret, consumeRecoveryCode } from "@/lib/two-factor";
import { resetSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const decision = await guardRequest(request, "write");
  if (isDenied(decision)) return apiError("Terlalu banyak permintaan.", 429);

  const parsed = await readJson(request, resetSchema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(parsed.data.token) },
    include: { user: true },
  });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return apiError("Tautan tidak valid atau sudah kedaluwarsa.", 400);
  }

  const user = record.user;
  if (user.twoFactorEnabledAt) {
    if (!parsed.data.code) return apiError("Akun ini memakai 2FA. Masukkan kode authenticator.", 400);
    const secret = activeSecret(user);
    const valid =
      (secret && verifyTotp(secret, parsed.data.code)) ||
      (await consumeRecoveryCode(user, parsed.data.code));
    if (!valid) return apiError("Kode 2FA tidak valid.", 400);
  }

  await prisma.$transaction([
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(parsed.data.password) },
    }),
    prisma.session.updateMany({ where: { userId: user.id }, data: { revokedAt: new Date() } }),
  ]);
  await sendSecurityNotice(user.email, "Password Saji berubah", "Password akun kamu baru saja diganti. Semua sesi sudah dicabut.");
  await audit("PASSWORD_RESET", { userId: user.id, request });

  return NextResponse.json({ ok: true });
}
