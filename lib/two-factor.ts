import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/security";
import { decryptSecret, generateRecoveryCodes } from "@/lib/totp";

type RecoveryUser = {
  id: string;
  twoFactorSecret: string | null;
  twoFactorRecovery: string | null;
};

function normalizeCode(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-F0-9]/g, "");
}

export function recoveryHashes(codes: string[]): string[] {
  return codes.map((code) => hashToken(normalizeCode(code)));
}

export function newRecoveryCodes(): { codes: string[]; hashes: string[] } {
  const codes = generateRecoveryCodes(8);
  return { codes, hashes: recoveryHashes(codes) };
}

export async function consumeRecoveryCode(user: RecoveryUser, code: string): Promise<boolean> {
  if (!user.twoFactorRecovery) return false;
  let hashes: string[];
  try {
    hashes = JSON.parse(user.twoFactorRecovery) as string[];
  } catch {
    return false;
  }
  const target = hashToken(normalizeCode(code));
  const index = hashes.indexOf(target);
  if (index < 0) return false;

  const next = hashes.filter((_, position) => position !== index);
  const result = await prisma.user.updateMany({
    where: { id: user.id, twoFactorRecovery: user.twoFactorRecovery },
    data: { twoFactorRecovery: JSON.stringify(next) },
  });
  return result.count === 1;
}

export function activeSecret(user: RecoveryUser): string | null {
  return user.twoFactorSecret ? decryptSecret(user.twoFactorSecret) : null;
}
