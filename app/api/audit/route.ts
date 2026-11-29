import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const labels: Record<string, string> = {
  LOGIN: "Masuk",
  LOGOUT: "Keluar",
  LOGIN_LOCKOUT: "Sesi dicabut otomatis",
  REGISTER: "Akun dibuat",
  PASSWORD_RESET: "Password diganti",
  PROFILE_UPDATE: "Profil diubah",
  RECIPE_CREATE: "Resep diterbitkan",
  RECIPE_DELETE: "Resep dihapus",
  "2FA_ENABLE": "2FA dipasang",
  "2FA_DISABLE": "2FA dilepas",
  "2FA_LOGIN": "Masuk dengan 2FA",
  SESSION_REUSE: "Refresh token dipakai ulang",
  SESSIONS_REVOKE_OTHERS: "Sesi lain dicabut",
};

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return apiError("Belum login.", 401);
  const cursor = request.nextUrl.searchParams.get("cursor");

  const logs = await prisma.auditLog.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  return NextResponse.json({
    items: logs.map((log) => ({
      id: log.id,
      action: log.action,
      label: labels[log.action] ?? log.action,
      detail: log.detail,
      createdAt: log.createdAt,
    })),
    nextCursor: logs.length === 20 ? logs[logs.length - 1]!.id : null,
  });
}
