import { NextRequest, NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { validOrigin } from "@/lib/security";
import { getCurrentUser } from "@/lib/session";
import { verifyTotp } from "@/lib/totp";
import { activeSecret } from "@/lib/two-factor";
import { twoFactorSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const viewer = await getCurrentUser();
  if (!viewer) return apiError("Belum login.", 401);

  const parsed = await readJson(request, twoFactorSchema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const user = await prisma.user.findUnique({ where: { id: viewer.id } });
  const secret = user ? activeSecret(user) : null;
  if (!user || !secret || !verifyTotp(secret, parsed.data.code)) {
    return apiError("Kode tidak valid.", 400);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorEnabledAt: new Date() },
  });
  await audit("2FA_ENABLE", { userId: user.id, request });
  return NextResponse.json({ ok: true });
}
