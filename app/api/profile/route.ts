import { NextRequest, NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { validOrigin } from "@/lib/security";
import { getCurrentUser } from "@/lib/session";
import { profileSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return apiError("Belum login.", 401);
  return NextResponse.json({
    profile: { id: user.id, name: user.name, email: user.email },
    security: {
      emailVerified: Boolean(user.emailVerifiedAt),
      twoFactor: Boolean(user.twoFactorEnabledAt),
    },
  });
}

export async function PATCH(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const viewer = await getCurrentUser();
  if (!viewer) return apiError("Belum login.", 401);
  const parsed = await readJson(request, profileSchema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  await prisma.user.update({ where: { id: viewer.id }, data: { name: parsed.data.name } });
  await audit("PROFILE_UPDATE", { userId: viewer.id, request });
  return NextResponse.json({ ok: true });
}
