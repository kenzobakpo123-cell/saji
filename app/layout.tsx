import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Saji — Resep yang bisa kamu masak sambil memasak",
    template: "%s · Saji",
  },
  description:
    "Buku resep Indonesia dengan takaran yang bisa disesuaikan, langkah yang bisa dicentang, dan daftar belanja yang tersusun otomatis.",
  applicationName: "Saji",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Saji",
    title: "Saji — Buku resep di dapur",
    description: "Resep yang bisa kamu masak sambil memasak.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#b44e2b",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <SiteHeader />
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="shell footer-inner">
            <div>
              <span className="wordmark footer-wordmark">saji<span className="wordmark-dot">.</span></span>
              <p>Dibuat untuk orang yang masak sambil baca resep, bukan sebaliknya.</p>
            </div>
            <nav aria-label="Tautan kaki halaman">
              <Link href="/resep">Resep</Link>
              <Link href="/tentang">Tentang</Link>
              <a href="https://github.com/kenzobakpo123-cell/saji" rel="noreferrer" target="_blank">
                GitHub
              </a>
            </nav>
          </div>
        </footer>
        <PwaRegister />
      </body>
    </html>
  );
}
