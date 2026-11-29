const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const i = (groupName, name, amount, unit, shoppingCategory, note = null) => ({
  groupName, name, amount, unit, shoppingCategory, note,
});
const s = (body, timerSeconds = null, tip = null) => ({ body, timerSeconds, tip });

const recipes = [
  {
    slug: "nasi-goreng-kecap",
    title: "Nasi goreng kecap",
    description: "Andalan saat nasi sisa masih banyak. Kecapnya masuk belakangan supaya tidak hangus, telurnya tetap lembut, dan bawangnya tercium sampai ke ruang depan.",
    category: "UTAMA", minutes: 20, servings: 2, cover: "wajan",
    ingredients: [
      i("Bahan utama", "nasi dingin", 400, "gram", "Bahan kering", "Lebih enak kalau sudah menginap di kulkas"),
      i("Bahan utama", "telur", 2, "butir", "Protein"),
      i("Bahan utama", "kecap manis", 2, "sdm", "Bahan kering"),
      i("Bumbu iris", "bawang merah", 3, "butir", "Bumbu & rempah"),
      i("Bumbu iris", "bawang putih", 2, "siung", "Bumbu & rempah"),
      i("Bumbu iris", "cabai merah", 1, "butir", "Sayur & buah", "Bisa dikurangi kalau tidak suka pedas"),
      i("Bumbu iris", "garam", null, null, "Bumbu & rempah", "Secukupnya"),
      i("Bumbu iris", "merica bubuk", 0.25, "sdt", "Bumbu & rempah"),
      i("Bahan utama", "minyak goreng", 2, "sdm", "Bahan kering"),
    ],
    steps: [
      s("Iris tipis bawang merah, bawang putih, dan cabai. Siapkan nasi dalam mangkuk besar supaya tidak menggumpal."),
      s("Panaskan minyak di wajan dengan api sedang. Masukkan telur, orak-arik sampai setengah matang, lalu sisihkan.", 90, "Jangan terlalu matang—nanti dimasak lagi bareng nasi."),
      s("Tumis bawang dan cabai sampai wangi dan mulai keemasan.", 120),
      s("Masukkan nasi, aduk dari bawah supaya panasnya merata. Tambahkan garam dan merica."),
      s("Tuang kecap manis, aduk cepat sekitar satu menit sampai warnanya merata. Masukkan kembali telur.", 60, "Kecap yang terlalu lama di api panas mudah pahit."),
      s("Cicipi, koreksi rasa, lalu sajikan hangat dengan kerupuk atau acar."),
    ],
  },
  {
    slug: "ayam-geprek-sambal-bawang",
    title: "Ayam geprek sambal bawang",
    description: "Kulit ayamnya tetap renyah walaupun sudah digeprek, karena sambalnya disiram di akhir. Sambal bawangnya sengaja dibuat kasar supaya ada gigitan.",
    category: "LAUK", minutes: 45, servings: 4, cover: "papasan",
    ingredients: [
      i("Bahan utama", "paha ayam atas", 4, "potong", "Protein"),
      i("Bahan utama", "tepung serbaguna", 150, "gram", "Bahan kering"),
      i("Bahan utama", "air es", 200, "ml", "Lainnya"),
      i("Bumbu marinasi", "bawang putih", 2, "siung", "Bumbu & rempah"),
      i("Bumbu marinasi", "garam", 1, "sdt", "Bumbu & rempah"),
      i("Sambal bawang", "cabai rawit merah", 10, "butir", "Sayur & buah", "Sesuaikan selera"),
      i("Sambal bawang", "bawang putih", 3, "siung", "Bumbu & rempah"),
      i("Sambal bawang", "mentega", 50, "gram", "Protein"),
      i("Sambal bawang", "garam", 0.5, "sdt", "Bumbu & rempah"),
      i("Bahan utama", "minyak goreng", 500, "ml", "Bahan kering", "Untuk menggoreng"),
    ],
    steps: [
      s("Haluskan bawang putih dan garam, lumuri ayam, lalu diamkan 15 menit.", 900),
      s("Celup ayam ke air es, lalu balur ke tepung. Diamkan 5 menit supaya tepung menempel.", 300, "Air es bikin kulit lebih renyah."),
      s("Goreng dalam minyak sedang sampai kuning keemasan dan matang bagian dalam.", 900),
      s("Ulek kasar cabai, bawang putih, dan garam. Jangan sampai benar-benar halus."),
      s("Lelehkan mentega, tumis sambal sampai wangi dan berubah warna.", 180),
      s("Geprek ayam perlahan dengan ulekan, lalu siram sambal di atasnya. Sajikan segera."),
    ],
  },
  {
    slug: "soto-ayam-kuning",
    title: "Soto ayam kuning",
    description: "Kuahnya bening tapi berwarna, rempahnya terasa tanpa berat. Cocok untuk hari hujan atau ketika ingin sesuatu yang hangat tapi tidak pedas.",
    category: "UTAMA", minutes: 60, servings: 4, cover: "panci",
    ingredients: [
      i("Bahan utama", "ayam kampung", 1, "ekor", "Protein", "Potong 4 bagian"),
      i("Bahan utama", "air", 1500, "ml", "Lainnya"),
      i("Bumbu halus", "bawang merah", 5, "butir", "Bumbu & rempah"),
      i("Bumbu halus", "bawang putih", 3, "siung", "Bumbu & rempah"),
      i("Bumbu halus", "kunyit", 2, "cm", "Bumbu & rempah", "Atau 1 sdt bubuk"),
      i("Bumbu halus", "kemiri", 3, "butir", "Bumbu & rempah"),
      i("Bumbu halus", "ketumbar", 1, "sdt", "Bumbu & rempah"),
      i("Rempah", "daun salam", 2, "lembar", "Bumbu & rempah"),
      i("Rempah", "serai", 1, "batang", "Bumbu & rempah", "Geprek"),
      i("Rempah", "lengkuas", 2, "cm", "Bumbu & rempah", "Geprek"),
      i("Pelengkap", "soun", 100, "gram", "Bahan kering"),
      i("Pelengkap", "kol", 0.25, "buah", "Sayur & buah", "Iris halus"),
      i("Pelengkap", "telur rebus", 4, "butir", "Protein"),
      i("Pelengkap", "jeruk nipis", 1, "buah", "Sayur & buah"),
    ],
    steps: [
      s("Rebus ayam dengan air sampai mendidih, buang buihnya, lalu kecilkan api.", 600),
      s("Ulek bawang merah, bawang putih, kunyit, kemiri, dan ketumbar sampai halus."),
      s("Tumis bumbu halus dengan sedikit minyak sampai wangi, lalu masukkan ke dalam rebusan ayam.", 180),
      s("Tambahkan daun salam, serai, dan lengkuas. Masak pelan sampai ayam lunak dan kuah berwarna kuning.", 1800, "Jangan tutup rapat supaya kuah tetap bening."),
      s("Angkat ayam, suwir dagingnya, lalu saring kuah kalau perlu."),
      s("Tata soun, kol, ayam, dan telur di mangkuk. Siram kuah panas, beri perasan jeruk nipis."),
    ],
  },
  {
    slug: "tumis-kangkung-bawang-putih",
    title: "Tumis kangkung bawang putih",
    description: "Lima belas menit dari talenan ke meja makan. Kuncinya api besar dan kangkung benar-benar kering setelah dicuci.",
    category: "SAYUR", minutes: 12, servings: 2, cover: "wajan",
    ingredients: [
      i("Bahan utama", "kangkung", 1, "ikat", "Sayur & buah"),
      i("Bumbu", "bawang putih", 4, "siung", "Bumbu & rempah", "Iris tipis"),
      i("Bumbu", "cabai merah", 1, "butir", "Sayur & buah", "Iris serong"),
      i("Bumbu", "terasi", 0.5, "sdt", "Bumbu & rempah", "Opsional"),
      i("Bumbu", "garam", null, null, "Bumbu & rempah", "Secukupnya"),
      i("Bahan utama", "minyak goreng", 2, "sdm", "Bahan kering"),
      i("Bahan utama", "air", 50, "ml", "Lainnya"),
    ],
    steps: [
      s("Cuci kangkung sampai bersih, tiriskan, lalu potong batangnya sekitar 4 cm."),
      s("Panaskan minyak sampai agak berasap. Tumis bawang putih, cabai, dan terasi sampai wangi.", 60),
      s("Masukkan kangkung, aduk cepat. Tambahkan air dan garam.", 90, "Aduk terus supaya tidak layu tidak merata."),
      s("Angkat begitu kangkung berubah warna masih segar. Jangan sampai terlalu lama di wajan."),
    ],
  },
  {
    slug: "sambal-bawang-mentega",
    title: "Sambal bawang mentega",
    description: "Sambal yang jadi teman nasi hangat, ayam goreng, atau telur rebus. Mentega bikin pedasnya jadi lebih lembut dan wangi.",
    category: "SAMBAL", minutes: 10, servings: 4, cover: "ulekan",
    ingredients: [
      i("Bahan utama", "cabai rawit merah", 15, "butir", "Sayur & buah"),
      i("Bahan utama", "bawang merah", 4, "butir", "Bumbu & rempah"),
      i("Bahan utama", "bawang putih", 2, "siung", "Bumbu & rempah"),
      i("Bahan utama", "mentega", 60, "gram", "Protein"),
      i("Bumbu", "garam", 0.5, "sdt", "Bumbu & rempah"),
      i("Bumbu", "gula pasir", 0.25, "sdt", "Bahan kering"),
    ],
    steps: [
      s("Ulek cabai, bawang merah, dan bawang putih dengan garam serta gula. Biarkan agak kasar."),
      s("Lelehkan mentega di wajan kecil dengan api kecil."),
      s("Masukkan sambal, tumis perlahan sampai minyak keluar dan warnanya merah tua.", 240, "Api besar bikin mentega cepat coklat dan pahit."),
      s("Matikan api, pindah ke mangkuk. Tahan di kulkas sampai 3 hari."),
    ],
  },
  {
    slug: "rendang-daging-sapi",
    title: "Rendang daging sapi",
    description: "Dimasak pelan sampai kuah mengering dan bumbu mengikat daging. Ini resep untuk akhir pekan—asal sabar, hasilnya jauh lebih enak dari yang cepat.",
    category: "LAUK", minutes: 180, servings: 6, cover: "panci",
    ingredients: [
      i("Bahan utama", "daging sapi sandung lamur", 750, "gram", "Protein", "Potong 3 cm"),
      i("Bahan utama", "santan kental", 700, "ml", "Lainnya", "Dari 2 butir kelapa"),
      i("Bumbu halus", "bawang merah", 8, "butir", "Bumbu & rempah"),
      i("Bumbu halus", "bawang putih", 5, "siung", "Bumbu & rempah"),
      i("Bumbu halus", "cabai merah", 8, "butir", "Sayur & buah"),
      i("Bumbu halus", "kunyit", 3, "cm", "Bumbu & rempah"),
      i("Bumbu halus", "jahe", 2, "cm", "Bumbu & rempah"),
      i("Bumbu halus", "lengkuas", 3, "cm", "Bumbu & rempah"),
      i("Bumbu halus", "kemiri", 5, "butir", "Bumbu & rempah"),
      i("Bumbu halus", "ketumbar", 1.5, "sdt", "Bumbu & rempah"),
      i("Rempah", "daun salam", 3, "lembar", "Bumbu & rempah"),
      i("Rempah", "serai", 2, "batang", "Bumbu & rempah", "Geprek"),
      i("Rempah", "daun jeruk", 5, "lembar", "Bumbu & rempah"),
      i("Bumbu", "gula pasir", 1, "sdt", "Bahan kering"),
      i("Bumbu", "garam", 1.5, "sdt", "Bumbu & rempah"),
    ],
    steps: [
      s("Haluskan semua bumbu halus. Siapkan rempah utuh dan daging yang sudah dipotong."),
      s("Tumis bumbu halus bersama daun salam, serai, dan daun jeruk sampai wangi dan minyak keluar.", 600, "Ini tahap yang menentukan aroma rendang."),
      s("Masukkan daging, aduk sampai permukaannya berubah warna."),
      s("Tuang santan, tambahkan gula dan garam. Masak dengan api kecil, aduk sesekali.", 3600),
      s("Lanjutkan memasak sampai santan menyusut dan mengering mengelilingi daging.", 3600, "Aduk lebih sering menjelang kering supaya tidak hangus."),
      s("Cicipi, koreksi rasa, lalu angkat. Rendang lebih enak dimakan setelah sehari."),
    ],
  },
  {
    slug: "es-teh-manis-jeruk",
    title: "Es teh manis jeruk",
    description: "Minuman sederhana yang sering terlalu manis. Ini versinya: tehnya agak kuat, jeruknya banyak, gulanya cukup sampai terasa, bukan sampai pening.",
    category: "MINUMAN", minutes: 5, servings: 2, cover: "teko",
    ingredients: [
      i("Bahan utama", "air panas", 400, "ml", "Lainnya"),
      i("Bahan utama", "teh hitam", 2, "sdt", "Bahan kering"),
      i("Bahan utama", "gula pasir", 3, "sdm", "Bahan kering", "Sesuaikan selera"),
      i("Bahan utama", "jeruk nipis", 1, "buah", "Sayur & buah"),
      i("Bahan utama", "es batu", 10, "keping", "Lainnya"),
      i("Bahan utama", "air dingin", 200, "ml", "Lainnya"),
    ],
    steps: [
      s("Seduh teh dengan air panas selama 3 menit, lalu angkat daunnya.", 180),
      s("Tambahkan gula selagi teh masih panas, aduk sampai larut."),
      s("Peras jeruk nipis, masukkan ke dalam teh."),
      s("Tuang air dingin, koreksi rasa, lalu sajikan dengan es batu."),
    ],
  },
];

async function main() {
  for (const recipe of recipes) {
    const { ingredients, steps, ...fields } = recipe;
    await prisma.recipe.upsert({
      where: { slug: recipe.slug },
      create: {
        ...fields,
        ingredients: { create: ingredients.map((item, position) => ({ ...item, position })) },
        steps: { create: steps.map((item, position) => ({ ...item, position })) },
      },
      update: {
        ...fields,
        ingredients: { deleteMany: {}, create: ingredients.map((item, position) => ({ ...item, position })) },
        steps: { deleteMany: {}, create: steps.map((item, position) => ({ ...item, position })) },
      },
    });
    console.log(`✓ ${recipe.title}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
