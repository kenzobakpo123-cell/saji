import { Resend } from "resend";
import { appUrl } from "@/lib/env";

let client: Resend | null = null;

function resend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  client ??= new Resend(process.env.RESEND_API_KEY);
  return client;
}

async function deliver(to: string, subject: string, html: string, text: string) {
  const provider = resend();
  if (!provider) {
    console.info(`[saji] email ke ${to}: ${subject}\n${text}`);
    return;
  }
  try {
    await provider.emails.send({
      from: process.env.EMAIL_FROM ?? "Saji <onboarding@resend.dev>",
      to,
      subject,
      html,
      text,
    });
  } catch (error) {
    console.error("[saji] gagal mengirim email", error);
  }
}

export async function sendVerificationEmail(to: string, token: string) {
  const link = `${appUrl()}/api/auth/verify?token=${token}`;
  await deliver(
    to,
    "Verifikasi email kamu di Saji",
    `<div style="font-family:Georgia,serif;line-height:1.6"><h1>Selamat datang di Saji.</h1><p>Klik tautan ini untuk mengaktifkan akunmu:</p><p><a href="${link}">Verifikasi email</a></p><p>Tautan ini berlaku 24 jam.</p></div>`,
    `Verifikasi email kamu: ${link}\n\nBerlaku 24 jam.`,
  );
}

export async function sendPasswordResetEmail(to: string, token: string) {
  const link = `${appUrl()}/reset-password?token=${token}`;
  await deliver(
    to,
    "Atur ulang password Saji",
    `<div style="font-family:Georgia,serif;line-height:1.6"><h1>Atur ulang password</h1><p><a href="${link}">Buat password baru</a></p><p>Tautan ini berlaku 1 jam. Kalau kamu tidak memintanya, abaikan email ini.</p></div>`,
    `Buat password baru: ${link}\n\nBerlaku 1 jam.`,
  );
}

export async function sendSecurityNotice(to: string, title: string, detail: string) {
  await deliver(
    to,
    title,
    `<div style="font-family:Georgia,serif;line-height:1.6"><h1>${title}</h1><p>${detail}</p></div>`,
    `${title}\n\n${detail}`,
  );
}
