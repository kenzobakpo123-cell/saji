"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type IngredientRow = {
  groupName: string;
  name: string;
  amount: string;
  unit: string;
  note: string;
  shoppingCategory: string;
};

type StepRow = { body: string; tip: string; timerSeconds: string };

const blankIngredient = (): IngredientRow => ({
  groupName: "Bahan utama",
  name: "",
  amount: "",
  unit: "",
  note: "",
  shoppingCategory: "Lainnya",
});

const blankStep = (): StepRow => ({ body: "", tip: "", timerSeconds: "" });

const shoppingCategories = [
  "Sayur & buah",
  "Protein",
  "Bumbu & rempah",
  "Bahan kering",
  "Lainnya",
];

export function RecipeForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("UTAMA");
  const [minutes, setMinutes] = useState("30");
  const [servings, setServings] = useState("2");
  const [cover, setCover] = useState("panci");
  const [ingredients, setIngredients] = useState<IngredientRow[]>([
    blankIngredient(),
    blankIngredient(),
    blankIngredient(),
  ]);
  const [steps, setSteps] = useState<StepRow[]>([blankStep(), blankStep()]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function updateIngredient(index: number, patch: Partial<IngredientRow>) {
    setIngredients((rows) => rows.map((row, position) => (position === index ? { ...row, ...patch } : row)));
  }

  function updateStep(index: number, patch: Partial<StepRow>) {
    setSteps((rows) => rows.map((row, position) => (position === index ? { ...row, ...patch } : row)));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    const payload = {
      title,
      description,
      category,
      minutes: Number(minutes),
      servings: Number(servings),
      cover,
      ingredients: ingredients
        .filter((row) => row.name.trim())
        .map((row) => ({
          groupName: row.groupName.trim() || "Bahan utama",
          name: row.name.trim(),
          amount: row.amount.trim() === "" ? null : Number(row.amount),
          unit: row.unit.trim() || null,
          note: row.note.trim() || null,
          shoppingCategory: row.shoppingCategory,
        })),
      steps: steps
        .filter((row) => row.body.trim())
        .map((row) => ({
          body: row.body.trim(),
          tip: row.tip.trim() || null,
          timerSeconds: row.timerSeconds.trim() === "" ? null : Number(row.timerSeconds),
        })),
    };

    const response = await fetch("/api/recipes", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as { slug?: string; error?: string };
    if (response.ok && data.slug) {
      router.push(`/resep/${data.slug}`);
      router.refresh();
      return;
    }
    setMessage(data.error ?? "Resep gagal diterbitkan. Coba lagi.");
    setBusy(false);
  }

  return (
    <div className="form-page">
      <form className="form-card wide" onSubmit={submit}>
        <span className="eyebrow">Dari dapur kamu</span>
        <h1>Tulis resep.</h1>
        <p>
          Tidak perlu sempurna. Yang paling membantu orang lain adalah takaran yang jelas dan
          langkah yang urut. Resep kamu langsung tampil di katalog.
        </p>
        {message ? <div className="form-message err">{message}</div> : null}

        <div className="field">
          <label htmlFor="title">Judul resep</label>
          <input id="title" value={title} onChange={(event) => setTitle(event.target.value)} required minLength={4} maxLength={100} />
        </div>
        <div className="field">
          <label htmlFor="description">Cerita singkat</label>
          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            minLength={20}
            maxLength={2000}
            required
            placeholder="Misalnya: andalan saat nasi sisa masih banyak…"
          />
        </div>

        <div className="repeat-row">
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="category">Jenis</label>
            <select id="category" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="UTAMA">Makanan utama</option>
              <option value="LAUK">Lauk</option>
              <option value="SAYUR">Sayur</option>
              <option value="SAMBAL">Sambal</option>
              <option value="MINUMAN">Minuman</option>
            </select>
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="minutes">Menit</label>
            <input id="minutes" type="number" min={5} max={480} value={minutes} onChange={(event) => setMinutes(event.target.value)} required />
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="servings">Porsi</label>
            <input id="servings" type="number" min={1} max={24} value={servings} onChange={(event) => setServings(event.target.value)} required />
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="cover">Ilustrasi</label>
            <select id="cover" value={cover} onChange={(event) => setCover(event.target.value)}>
              <option value="panci">Panci</option>
              <option value="wajan">Wajan</option>
              <option value="mangkok">Mangkok</option>
              <option value="ulekan">Ulekan</option>
              <option value="teko">Teko</option>
              <option value="papasan">Papasan</option>
            </select>
          </div>
          <span />
          <span />
        </div>

        <h2 style={{ fontFamily: "var(--serif)", fontWeight: 400, marginTop: 28 }}>Bahan-bahan</h2>
        <div className="repeat-row" style={{ borderBottom: "1px solid var(--ink)", fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase" }}>
          <span>Nama</span><span>Jumlah</span><span>Satuan</span><span>Grup</span><span>Kelompok belanja</span><span />
        </div>
        {ingredients.map((row, index) => (
          <div className="repeat-row" key={index}>
            <input aria-label={`Nama bahan ${index + 1}`} value={row.name} onChange={(event) => updateIngredient(index, { name: event.target.value })} placeholder="nasi dingin" />
            <input aria-label={`Jumlah bahan ${index + 1}`} type="number" step="any" min={0} value={row.amount} onChange={(event) => updateIngredient(index, { amount: event.target.value })} placeholder="400" />
            <input aria-label={`Satuan bahan ${index + 1}`} value={row.unit} onChange={(event) => updateIngredient(index, { unit: event.target.value })} placeholder="gram" />
            <input aria-label={`Grup bahan ${index + 1}`} value={row.groupName} onChange={(event) => updateIngredient(index, { groupName: event.target.value })} />
            <select aria-label={`Kelompok belanja bahan ${index + 1}`} value={row.shoppingCategory} onChange={(event) => updateIngredient(index, { shoppingCategory: event.target.value })}>
              {shoppingCategories.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
            <button type="button" aria-label={`Hapus bahan ${index + 1}`} onClick={() => setIngredients((rows) => rows.filter((_, position) => position !== index))}>×</button>
          </div>
        ))}
        <button type="button" className="row-add" onClick={() => setIngredients((rows) => [...rows, blankIngredient()])}>
          + Tambah bahan
        </button>

        <h2 style={{ fontFamily: "var(--serif)", fontWeight: 400, marginTop: 30 }}>Langkah memasak</h2>
        {steps.map((row, index) => (
          <div className="repeat-row steps-row" key={index}>
            <textarea aria-label={`Langkah ${index + 1}`} value={row.body} onChange={(event) => updateStep(index, { body: event.target.value })} placeholder="Iris tipis bawang…" rows={2} />
            <input aria-label={`Tip langkah ${index + 1}`} value={row.tip} onChange={(event) => updateStep(index, { tip: event.target.value })} placeholder="Tip (opsional)" />
            <input aria-label={`Timer langkah ${index + 1}`} type="number" min={30} max={7200} step={30} value={row.timerSeconds} onChange={(event) => updateStep(index, { timerSeconds: event.target.value })} placeholder="Timer detik" />
            <button type="button" aria-label={`Hapus langkah ${index + 1}`} onClick={() => setSteps((rows) => rows.filter((_, position) => position !== index))}>×</button>
          </div>
        ))}
        <button type="button" className="row-add" onClick={() => setSteps((rows) => [...rows, blankStep()])}>
          + Tambah langkah
        </button>

        <div className="form-footer">
          <button type="submit" className="button" disabled={busy}>
            {busy ? "Menerbitkan…" : "Terbitkan resep"}
          </button>
          <Link href="/resep">Batal</Link>
        </div>
      </form>
    </div>
  );
}
