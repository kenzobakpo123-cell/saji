import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { LogoutButton } from "@/components/logout-button";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" className="wordmark" aria-label="Saji, halaman utama">
          saji<span className="wordmark-dot">.</span>
        </Link>
        <nav className="main-nav" aria-label="Navigasi utama">
          <Link href="/resep">Resep</Link>
          <Link href="/daftar-belanja">Daftar belanja</Link>
          <Link href="/tentang">Tentang</Link>
        </nav>
        <div className="header-account">
          {user ? (
            <>
              <Link href="/akun" className="header-account-name">
                {user.name.split(" ")[0]}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <Link href="/masuk" className="header-cta">
              Masuk <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
