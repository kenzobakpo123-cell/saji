import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiError, readJson } from "@/lib/api";
import { guardRequest, isDenied } from "@/lib/arcjet";
import { audit } from "@/lib/audit";
import { verifyChallenge } from "@/lib/challenge";
import { prisma } from "@/lib/db";
import { clientIp, rateLimit, validOrigin } from "@/lib/security";
import { createSession } from "@/lib/session";
import { verifyTotp } from "@/lib/totp";
import { activeSecret, consumeRecoveryCode } from "@/lib/two-factor";

const schema = z.object({
  challenge: z.string().min(10).max(500),
  code: z.string().min(6).max(32),
});

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const decision = await guardRequest(request, "write");
  if (isDenied(decision)) return apiError("Terlalu banyak permintaan.", 429);
  const limited = await rateLimit(`2fa:${clientIp(request)}`, 10, 15 * 60 * 1000);
  if (!limited.allowed) return apiError("Terlalu banyak percobaan. Coba lagi nanti.", 429);

  const parsed = await readJson(request, schema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const userId = await verifyChallenge(parsed.data.challenge, "2fa-login");
  if (!userId) return apiError("Tantangan login kedaluwarsa. Silakan login lagi.", 400);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.twoFactorEnabledAt) return apiError("Akun tidak valid.", 400);

  const secret = activeSecret(user);
  const valid =
    (secret && /^\d{6}$/.test(parsed.data.code) && verifyTotp(secret, parsed.data.code)) ||
    (await consumeRecoveryCode(user, parsed.data.code));
  if (!valid) return apiError("Kode 2FA tidak valid.", 400);

  await createSession(user.id, request);
  await audit("2FA_LOGIN", { userId: user.id, request });
  return NextResponse.json({ ok: true });
}
