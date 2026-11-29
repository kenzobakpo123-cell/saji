import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { validOrigin } from "@/lib/security";
import { getCurrentSession } from "@/lib/session";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(request: NextRequest, context: Context) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const session = await getCurrentSession();
  if (!session) return apiError("Belum login.", 401);

  const { id } = await context.params;
  const result = await prisma.session.updateMany({
    where: { id: { equals: id, not: session.id }, userId: session.userId },
    data: { revokedAt: new Date() },
  });
  if (!result.count) return apiError("Sesi tidak ditemukan.", 404);
  await audit("SESSION_REVOKE", { userId: session.userId, request, detail: id });
  return NextResponse.json({ ok: true });
}
