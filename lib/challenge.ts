import { SignJWT, jwtVerify } from "jose";

type Purpose = "2fa-login";

function key(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET wajib minimal 32 karakter");
  return new TextEncoder().encode(secret);
}

export async function createChallenge(userId: string, purpose: Purpose): Promise<string> {
  return new SignJWT({ purpose })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer("saji")
    .setAudience("saji-challenge")
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(key());
}

export async function verifyChallenge(
  token: string,
  purpose: Purpose,
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, key(), {
      algorithms: ["HS256"],
      issuer: "saji",
      audience: "saji-challenge",
    });
    return payload.purpose === purpose && typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
