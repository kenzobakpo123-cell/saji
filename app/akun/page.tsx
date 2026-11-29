import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountPanel } from "@/components/account-panel";
import { prisma } from "@/lib/db";
import { deviceLabel } from "@/lib/device";
import { getCurrentSession, getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Akun" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");
  const session = await getCurrentSession();

  const [saved, mine, logs, activeSessions] = await Promise.all([
    prisma.savedRecipe.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { recipe: { select: { slug: true, title: true, category: true } } },
    }),
    prisma.recipe.findMany({
      where: { authorId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { slug: true, title: true, published: true },
    }),
    prisma.auditLog.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, action: true, createdAt: true },
    }),
    prisma.session.findMany({
      where: { userId: user.id, revokedAt: null, refreshExpiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, ip: true, userAgent: true },
    }),
  ]);

  return (
    <div className="shell account-page">
      <span className="eyebrow">Ruang pribadi</span>
      <h1>Halo, {user.name.split(" ")[0]}.</h1>
      <AccountPanel
        initialProfile={{ name: user.name, email: user.email }}
        security={{
          verified: Boolean(user.emailVerifiedAt),
          twoFactor: Boolean(user.twoFactorEnabledAt),
        }}
        currentSessionId={session?.id ?? ""}
        initialSessions={activeSessions.map((item) => ({
          id: item.id,
          label: deviceLabel(item.userAgent),
          ip: item.ip,
          createdAt: "",
          current: item.id === session?.id,
        }))}
        saved={saved.map((item) => item.recipe)}
        mine={mine}
        logs={logs.map((log) => ({
          id: log.id,
          action: log.action,
          createdAt: log.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
