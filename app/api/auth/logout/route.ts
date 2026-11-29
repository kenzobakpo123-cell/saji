import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { validOrigin } from "@/lib/security";
import { destroySession, getCurrentSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const session = await getCurrentSession();
  if (session) await audit("LOGOUT", { userId: session.userId, request });
  await destroySession();
  return NextResponse.json({ ok: true });
}
