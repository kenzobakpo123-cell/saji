import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { clientIp, hashToken, randomToken, tokensMatch } from "@/lib/security";

const ACCESS_COOKIE = "saji_session";
const REFRESH_COOKIE = "saji_refresh";
const ACCESS_MS = 15 * 60 * 1000;
const REFRESH_MS = 30 * 24 * 60 * 60 * 1000;

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function createSession(userId: string, request?: NextRequest) {
  const access = randomToken();
  const refresh = randomToken();
  const now = new Date();
  const record = await prisma.session.create({
    data: {
      userId,
      tokenHash: hashToken(access),
      refreshHash: hashToken(refresh),
      expiresAt: new Date(now.getTime() + ACCESS_MS),
      refreshExpiresAt: new Date(now.getTime() + REFRESH_MS),
      userAgent: request?.headers.get("user-agent")?.slice(0, 300) ?? null,
      ip: request ? clientIp(request) : null,
    },
  });

  const store = await cookies();
  store.set(ACCESS_COOKIE, access, cookieOptions(ACCESS_MS / 1000));
  store.set(REFRESH_COOKIE, refresh, cookieOptions(REFRESH_MS / 1000));
  return record;
}

export async function getCurrentSession() {
  const store = await cookies();
  const access = store.get(ACCESS_COOKIE)?.value;
  if (!access) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(access) },
    include: { user: true },
  });
  if (!session || session.revokedAt || session.expiresAt < new Date()) return null;
  return session;
}

export async function getCurrentUser() {
  const session = await getCurrentSession();
  return session?.user ?? null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");
  if (!user.emailVerifiedAt) redirect("/verifikasi");
  return user;
}

export type RefreshResult = "ok" | "invalid" | "replay";

export async function refreshSession(): Promise<RefreshResult> {
  const store = await cookies();
  const refresh = store.get(REFRESH_COOKIE)?.value;
  if (!refresh) return "invalid";
  const hash = hashToken(refresh);

  const replay = await prisma.session.findFirst({ where: { previousRefresh: hash } });
  if (replay) {
    await prisma.session.update({
      where: { id: replay.id },
      data: { revokedAt: new Date() },
    });
    return "replay";
  }

  const session = await prisma.session.findUnique({ where: { refreshHash: hash } });
  if (!session || session.revokedAt || session.refreshExpiresAt < new Date()) return "invalid";

  const access = randomToken();
  const nextRefresh = randomToken();
  await prisma.session.update({
    where: { id: session.id },
    data: {
      tokenHash: hashToken(access),
      previousRefresh: hash,
      refreshHash: hashToken(nextRefresh),
      expiresAt: new Date(Date.now() + ACCESS_MS),
      refreshExpiresAt: new Date(Date.now() + REFRESH_MS),
    },
  });

  store.set(ACCESS_COOKIE, access, cookieOptions(ACCESS_MS / 1000));
  store.set(REFRESH_COOKIE, nextRefresh, cookieOptions(REFRESH_MS / 1000));
  return "ok";
}

export async function destroySession() {
  const store = await cookies();
  const access = store.get(ACCESS_COOKIE)?.value;
  if (access) {
    await prisma.session.updateMany({
      where: { tokenHash: hashToken(access) },
      data: { revokedAt: new Date() },
    });
  }
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export function sessionCookieNames() {
  return { ACCESS_COOKIE, REFRESH_COOKIE };
}

export function isSessionToken(value: string, hash: string) {
  return tokensMatch(value, hash);
}
