import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { clientIp } from "@/lib/security";

export async function audit(
  action: string,
  options: { userId?: string | null; request?: NextRequest; detail?: string } = {},
) {
  await prisma.auditLog.create({
    data: {
      action,
      userId: options.userId ?? null,
      detail: options.detail?.slice(0, 300) ?? null,
      ip: options.request ? clientIp(options.request) : null,
    },
  });
}
