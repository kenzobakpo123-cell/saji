import { NextRequest, NextResponse } from "next/server";
import { appUrl } from "@/lib/env";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/security";
import { createSession } from "@/lib/session";

async function page(message: string, ok: boolean) {
  const html = `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${ok ? "Email terverifikasi" : "Tautan tidak valid"} · Saji</title><style>body{background:#f7f3ea;color:#211e1a;font-family:Georgia,serif;display:grid;place-items:center;min-height:100vh;margin:0;padding:2rem;text-align:center}a{color:#b44e2b}</style><main><p style="letter-spacing:.2em;font-size:.75rem">SAJI</p><h1>${message}</h1><p><a href="${appUrl()}">Kembali ke Saji</a></p></main></html>`;
  return new NextResponse(html, {
    status: ok ? 200 : 400,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export async function GET(request: NextRequest) {
  // Hindari konsumsi token oleh prefetch.
  if (request.headers.get("sec-fetch-dest") === "empty") return page("Tautan tidak sah.", false);

  const token = request.nextUrl.searchParams.get("token");
  if (!token || token.length < 20) return page("Tautan verifikasi tidak valid.", false);

  const record = await prisma.verificationToken.findUnique({
    where: { tokenHash: hashToken(token) },
  });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return page("Tautan verifikasi sudah kedaluwarsa.", false);
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } }),
    prisma.verificationToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
  ]);
  await createSession(record.userId, request);
  return page("Email kamu aktif. Selamat memasak!", true);
}
