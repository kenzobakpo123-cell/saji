import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { prisma } from "@/lib/db";
import { validOrigin } from "@/lib/security";
import { getCurrentUser } from "@/lib/session";
import { encryptSecret, generateTotpSecret, otpAuthUri } from "@/lib/totp";
import { newRecoveryCodes } from "@/lib/two-factor";

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const user = await getCurrentUser();
  if (!user) return apiError("Belum login.", 401);

  const secret = generateTotpSecret();
  const recovery = newRecoveryCodes();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      twoFactorSecret: encryptSecret(secret),
      twoFactorRecovery: JSON.stringify(recovery.hashes),
      twoFactorEnabledAt: null,
    },
  });

  return NextResponse.json({
    ok: true,
    uri: otpAuthUri(secret, user.email),
    secret,
    recoveryCodes: recovery.codes,
  });
}
