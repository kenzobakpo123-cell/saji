import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Tentang Saji",
  description: "Kenapa Saji dibuat, dan bagaimana cara memakainya.",
};

export default function AboutPage() {
  return (
    <div className="shell" style={{ padding: "70px 28px 100px" }}>
      <span className="eyebrow">Tentang</span>
      <h1 style={{ fontFamily: "var(--serif)", fontWeight: 400, fontSize: "clamp(2.8rem,5.6vw,4.6rem)", letterSpacing: "-.045em", maxWidth: 800, lineHeight: 1.02, margin: "14px 0 28px" }}>
        Saji lahir dari kebiasaan lupa baca resep di tengah masak.
      </h1>
      <div className="prose">
        <p>
          Suatu hari saya memasak soto, tangan sudah memegang ulekan, dan resepnya ada di
          layar yang terus mati. Sejak itu resep yang saya pakai selalu punya dua syarat:
          bisa dibaca sekilas, dan bisa diikuti tanpa perlu mengingat langkah sebelumnya.
        </p>
        <p>
          Saji bukan perpustakaan resep terbesar. Isinya sengaja sedikit: masakan yang
          sering dibuat di rumah, dengan ukuran yang masuk akal dan langkah yang sudah
          dicoba. Kamu bisa mengubah jumlah porsi, menyimpan resep ke akun, dan membawa
          bahannya ke pasar lewat daftar belanja yang tersusun otomatis.
        </p>
        <blockquote>
          “ Kalau resepnya perlu dibaca tiga kali sebelum mulai, resep itu belum siap dipakai. ”
        </blockquote>
        <h2>Bisa dipakai tanpa akun</h2>
        <p>
          Membaca resep, mengatur porsi, memakai timer, dan menyusun daftar belanja tidak
          memerlukan pendaftaran. Akun hanya dipakai kalau kamu mau menyimpan resep,
          menerbitkan resep sendiri, atau mengamankan akun dengan authenticator.
        </p>
        <h2>Dibuat untuk layar kecil</h2>
        <p>
          Saji bisa dipasang di layar utama ponsel. Mode masak menampilkan satu langkah
          saja dan bisa dipindah dengan tombol panah. Halaman yang sudah dibuka tetap
          bisa dilihat saat koneksi putus; data pribadi tidak pernah disimpan di cache.
        </p>
        <p style={{ marginTop: 36 }}>
          <Link href="/resep" className="button">
            Mulai dari resep →
          </Link>
        </p>
      </div>
    </div>
  );
}
