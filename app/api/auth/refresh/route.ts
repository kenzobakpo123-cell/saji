import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit, validOrigin } from "@/lib/security";
import { refreshSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const limited = await rateLimit(`refresh:${clientIp(request)}`, 60, 60 * 1000);
  if (!limited.allowed) return apiError("Terlalu sering. Coba lagi sebentar.", 429);

  const result = await refreshSession();
  if (result === "replay") {
    await audit("SESSION_REUSE", { request });
    return apiError("Sesi tidak valid. Silakan login lagi.", 401);
  }
  if (result === "invalid") return apiError("Sesi berakhir.", 401);
  return NextResponse.json({ ok: true });
}
