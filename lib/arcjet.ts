import arcjet, { shield, slidingWindow, validateEmail, type ArcjetDecision } from "@arcjet/next";
import type { NextRequest } from "next/server";

type Guard = "login" | "register" | "write";

const key = process.env.ARCJET_KEY;
const base = key
  ? arcjet({
      key,
      rules: [shield({ mode: "LIVE" })],
    })
  : null;

const guards = base
  ? {
      login: base.withRule(slidingWindow({ mode: "LIVE", interval: "15m", max: 30 })),
      register: base
        .withRule(validateEmail({ mode: "LIVE", deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"] }))
        .withRule(slidingWindow({ mode: "LIVE", interval: "1h", max: 10 })),
      write: base.withRule(slidingWindow({ mode: "LIVE", interval: "1m", max: 80 })),
    }
  : null;

export async function guardRequest(
  request: NextRequest,
  guard: Guard,
  email?: string,
): Promise<ArcjetDecision | null> {
  if (!guards) return null;
  try {
    if (guard === "register") {
      return await guards.register.protect(request, { email: email ?? "" });
    }
    if (guard === "login") return await guards.login.protect(request);
    return await guards.write.protect(request);
  } catch (error) {
    console.error("[saji] arcjet error", error);
    return null;
  }
}

export function isDenied(decision: ArcjetDecision | null): boolean {
  return Boolean(decision?.isDenied());
}
