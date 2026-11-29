import Image from "next/image";
import Link from "next/link";
import { RecipeCard } from "@/components/recipe-card";
import { featuredRecipes } from "@/lib/queries";

export default async function HomePage() {
  const recipes = await featuredRecipes(3);

  return (
    <>
      <section className="hero">
        <div className="shell hero-grid">
          <div>
            <span className="eyebrow">Buku resep untuk dapur rumah</span>
            <h1>
              Masak jadi <em>lebih tenang.</em>
            </h1>
            <p className="hero-lede">
              Saji menyimpan resep dengan takaran yang bisa kamu ubah sesuai jumlah porsi,
              langkah yang bisa dicentang satu per satu, dan daftar belanja yang tersusun
              sendiri. Semua bisa dipakai tanpa mendaftar.
            </p>
            <div className="hero-actions">
              <Link href="/resep" className="button">
                Lihat resep <span aria-hidden="true">→</span>
              </Link>
              <Link href="/tentang" className="button-secondary">
                Kenapa dibuat begini?
              </Link>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-art-frame">
              <Image src="/illustrations/wajan.svg" alt="Ilustrasi wajan dan bahan masakan" width={400} height={300} priority />
            </div>
            <span className="hero-art-caption">Dicoba di dapur, bukan di kertas</span>
          </div>
        </div>
        <div className="shell hero-footnote">
          <span>Tanpa iklan. Tanpa resep yang cuma jualan.</span>
          <span>Porsi 1–24 · timer per langkah · bisa dipasang di HP</span>
        </div>
      </section>

      <section className="strip">
        <div className="shell strip-inner">
          <div className="strip-item">
            <div className="strip-number">01</div>
            <h3>Ubah porsi, ukuran ikut berubah</h3>
            <p>Takaran dalam gram, sendok, dan butir disesuaikan otomatis.</p>
          </div>
          <div className="strip-item">
            <div className="strip-number">02</div>
            <h3>Masak tanpa kehilangan tempat</h3>
            <p>Mode masak menampilkan satu langkah saja, lengkap dengan timer.</p>
          </div>
          <div className="strip-item">
            <div className="strip-number">03</div>
            <h3>Belanja tinggal bawa daftar</h3>
            <p>Bahan dikelompokkan supaya tidak bolak-balik di pasar.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="section-index">01 / DARI DAPUR</span>
              <h2>Resep yang paling sering dimasak</h2>
            </div>
            <p className="section-lede">
              Bukan sekadar daftar bahan. Setiap resep ditulis untuk dibaca saat tangan
              masih basah dan api sudah menyala.
            </p>
          </div>
          <div className="recipe-grid">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe.slug} recipe={recipe} />
            ))}
          </div>
          <div style={{ marginTop: 30 }}>
            <Link href="/resep" className="button-secondary">
              Buka semua resep →
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell section-head">
          <div>
            <span className="section-index">02 / CARA PAKAI</span>
            <h2>Tiga kebiasaan kecil yang bikin masak lebih rapi</h2>
          </div>
          <p className="section-lede">
            Tidak ada fitur untuk dipelajari. Buka resepnya, lalu ikuti saja.
          </p>
        </div>
        <div className="shell prose">
          <blockquote>
            “Resep yang bagus bukan yang paling lengkap, tapi yang paling mudah diikuti
            ketika kamu sudah mulai memasak.”
          </blockquote>
          <p>
            Pilih resep, atur jumlah porsi di sebelah daftar bahan, lalu tekan <strong>Mode
            masak</strong>. Layar akan menunjukkan satu langkah dalam satu waktu. Kalau ada
            timer, tekan untuk menghitung mundur—suara tidak akan mengganggu, angkanya saja
            yang berjalan.
          </p>
          <p>
            Bahan yang sudah dipakai bisa dicentang dan disalin sebagai daftar belanja.
            Daftar ini tersimpan di browser kamu sendiri, jadi tidak perlu akun hanya untuk
            melihat atau memasak.
          </p>
        </div>
      </section>
    </>
  );
}
