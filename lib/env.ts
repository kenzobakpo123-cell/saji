import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().url().startsWith("mysql://"),
  JWT_SECRET: z.string().min(32),
  APP_URL: z.string().url().refine((value) => {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  }, "APP_URL harus HTTPS dan tanpa kredensial"),
});

export function assertProdEnv() {
  if (process.env.NODE_ENV !== "production") return;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Environment wajib belum benar: ${parsed.error.issues.map((issue) => issue.path.join(".")).join(", ")}`);
  }
}

export function appUrl() {
  const configured = process.env.APP_URL;
  if (configured) return configured.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") {
    throw new Error("APP_URL wajib diisi di production");
  }
  return "http://localhost:3000";
}
