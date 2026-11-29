import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { deviceLabel } from "@/lib/device";
import { prisma } from "@/lib/db";
import { hashToken, validOrigin } from "@/lib/security";
import { getCurrentSession, sessionCookieNames } from "@/lib/session";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return apiError("Belum login.", 401);

  const sessions = await prisma.session.findMany({
    where: { userId: session.userId, revokedAt: null, refreshExpiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  const store = await cookies();
  const currentHash = hashToken(store.get(sessionCookieNames().ACCESS_COOKIE)?.value ?? "");

  return NextResponse.json({
    items: sessions.map((item) => ({
      id: item.id,
      label: deviceLabel(item.userAgent),
      ip: item.ip,
      createdAt: item.createdAt,
      current: item.tokenHash === currentHash,
    })),
  });
}

export async function DELETE(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const session = await getCurrentSession();
  if (!session) return apiError("Belum login.", 401);
  const result = await prisma.session.updateMany({
    where: { userId: session.userId, id: { not: session.id }, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  await audit("SESSIONS_REVOKE_OTHERS", { userId: session.userId, request });
  return NextResponse.json({ ok: true, revoked: result.count });
}
