"use client";

import { useCallback, useEffect, useReducer, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/components/client-api";
import {
  addRecipeItems,
  loadShopping,
  removeRecipeItems,
} from "@/components/shopping-store";
import { formatMinutes, formatTimer } from "@/lib/format";
import { categoryLabels } from "@/lib/recipe-labels";
import { clampServings, formatIngredient } from "@/lib/recipe-math";
import { normalizeCategory } from "@/lib/shopping";

export type IngredientView = {
  id: string;
  groupName: string;
  name: string;
  amount: number | null;
  unit: string | null;
  note: string | null;
  shoppingCategory: string;
};

export type StepView = {
  id: string;
  body: string;
  tip: string | null;
  timerSeconds: number | null;
};

export type RecipeViewData = {
  slug: string;
  title: string;
  description: string;
  category: keyof typeof categoryLabels;
  minutes: number;
  servings: number;
  cover: string;
  authorName: string | null;
  ingredients: IngredientView[];
  steps: StepView[];
};

type TimerState = { remaining: number; running: boolean };
type TimerAction = { type: "tick" | "toggle" | "reset"; seconds?: number };

function timerReducer(state: TimerState, action: TimerAction): TimerState {
  if (action.type === "tick") {
    if (state.remaining <= 1) return { remaining: 0, running: false };
    return { ...state, remaining: state.remaining - 1 };
  }
  if (action.type === "reset") return { remaining: action.seconds ?? 0, running: false };
  if (action.type === "toggle") {
    const remaining = state.remaining > 0 ? state.remaining : (action.seconds ?? 0);
    return { remaining, running: remaining > 0 && !state.running };
  }
  return state;
}

function subscribeShopping(callback: () => void) {
  window.addEventListener("saji-shopping-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("saji-shopping-change", callback);
    window.removeEventListener("storage", callback);
  };
}

export function RecipeView({
  recipe,
  savedInitially,
}: {
  recipe: RecipeViewData;
  savedInitially: boolean;
}) {
  const router = useRouter();
  const [servings, setServings] = useState(recipe.servings);
  const [saved, setSaved] = useState(savedInitially);
  const [notice, setNotice] = useState("");
  const [cookMode, setCookMode] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [timer, dispatchTimer] = useReducer(timerReducer, {
    remaining: recipe.steps[0]?.timerSeconds ?? 0,
    running: false,
  });

  const getInList = useCallback(
    () => loadShopping().some((item) => item.id.startsWith(`${recipe.slug}:`)),
    [recipe.slug],
  );
  const inList = useSyncExternalStore(subscribeShopping, getInList, () => false);

  useEffect(() => {
    if (!timer.running) return;
    const id = window.setTimeout(() => dispatchTimer({ type: "tick" }), 1000);
    return () => window.clearTimeout(id);
  }, [timer.running, timer.remaining]);

  const goToStep = useCallback(
    (next: number) => {
      const index = Math.max(0, Math.min(recipe.steps.length - 1, next));
      setStepIndex(index);
      dispatchTimer({ type: "reset", seconds: recipe.steps[index]?.timerSeconds ?? 0 });
    },
    [recipe.steps],
  );

  useEffect(() => {
    if (!cookMode) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goToStep(stepIndex + 1);
      if (event.key === "ArrowLeft") goToStep(stepIndex - 1);
      if (event.key === "Escape") setCookMode(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cookMode, goToStep, stepIndex]);

  const groups = recipe.ingredients.reduce<Record<string, IngredientView[]>>((acc, item) => {
    (acc[item.groupName] ??= []).push(item);
    return acc;
  }, {});

  const currentStep = recipe.steps[stepIndex];

  async function toggleSave() {
    setNotice("");
    const response = await api<{ saved?: boolean; error?: string }>(
      `/api/recipes/${recipe.slug}/save`,
      "POST",
    );
    if (response.status === 401) {
      router.push("/masuk");
      return;
    }
    if (response.ok) {
      setSaved(Boolean(response.data.saved));
      setNotice(response.data.saved ? "Resep disimpan ke akun kamu." : "Resep dihapus dari simpanan.");
    } else {
      setNotice(response.data.error ?? "Gagal menyimpan resep.");
    }
  }

  function toggleShopping() {
    if (inList) {
      removeRecipeItems(recipe.slug);
      setNotice("Bahan dihapus dari daftar belanja.");
      return;
    }
    const count = addRecipeItems(
      recipe.slug,
      recipe.ingredients.map((item) => ({
        label: formatIngredient(
          item.amount,
          item.unit,
          item.name,
          recipe.servings,
          servings,
        ),
        category: normalizeCategory(item.shoppingCategory),
      })),
    );
    setNotice(`${count} bahan masuk daftar belanja.`);
  }

  return (
    <div className="shell recipe-page">
      <div className="recipe-intro">
        <div>
          <span className="eyebrow">{categoryLabels[recipe.category]}</span>
          <h1>{recipe.title}</h1>
          <p>{recipe.description}</p>
        </div>
        <div className="recipe-facts">
          <div className="fact">
            <span>Waktu</span>
            <strong>{formatMinutes(recipe.minutes)}</strong>
          </div>
          <div className="fact">
            <span>Porsi awal</span>
            <strong>{recipe.servings} orang</strong>
          </div>
          <div className="fact">
            <span>Langkah</span>
            <strong>{recipe.steps.length} langkah</strong>
          </div>
          {recipe.authorName ? (
            <div className="fact">
              <span>Ditulis oleh</span>
              <strong>{recipe.authorName}</strong>
            </div>
          ) : null}
        </div>
      </div>

      <div className="recipe-columns">
        <aside className="ingredients-panel">
          <h2>Bahan-bahan</h2>
          <p style={{ color: "var(--muted)", fontSize: 13, margin: 0 }}>
            Ubah jumlah porsi, takaran berikutnya ikut menyesuaikan.
          </p>
          <div className="servings-control">
            <span>Jumlah porsi</span>
            <div className="servings-buttons">
              <button
                type="button"
                className="servings-button"
                aria-label="Kurangi porsi"
                onClick={() => setServings((value) => clampServings(value - 1))}
              >
                −
              </button>
              <span className="servings-value">{servings}</span>
              <button
                type="button"
                className="servings-button"
                aria-label="Tambah porsi"
                onClick={() => setServings((value) => clampServings(value + 1))}
              >
                +
              </button>
            </div>
          </div>

          {Object.entries(groups).map(([group, items]) => (
            <div className="ingredient-group" key={group}>
              <h3>{group}</h3>
              {items.map((item) => (
                <div className="ingredient-row" key={item.id}>
                  <span>
                    {item.name}
                    {item.note ? <small className="ingredient-note">{item.note}</small> : null}
                  </span>
                  <span className="ingredient-amount">
                    {formatIngredient(item.amount, item.unit, "", recipe.servings, servings).trim()}
                  </span>
                </div>
              ))}
            </div>
          ))}

          <div className="panel-actions">
            <button type="button" className="button" onClick={toggleShopping}>
              {inList ? "Hapus dari daftar belanja" : "Tambah ke daftar belanja"}
            </button>
            <button type="button" className="button-secondary" onClick={toggleSave}>
              {saved ? "✓ Tersimpan — klik untuk hapus" : "Simpan resep ke akun"}
            </button>
            <span className="save-status" role="status">
              {notice}
            </span>
          </div>
        </aside>

        <section className="steps-panel">
          <div className="cook-toolbar">
            <div>
              <span className="eyebrow">Cara memasak</span>
              <h2 style={{ fontFamily: "var(--serif)", fontWeight: 400, fontSize: 34, margin: "4px 0 0" }}>
                Ikuti satu per satu.
              </h2>
            </div>
            <button type="button" onClick={() => setCookMode((value) => !value)}>
              {cookMode ? "Tutup mode masak" : "Mulai mode masak →"}
            </button>
          </div>

          <div className={`cook-mode${cookMode ? "" : " is-off"}`} aria-live="polite">
            {currentStep ? (
              <>
                <div>
                  <span className="cook-progress">
                    LANGKAH {stepIndex + 1} DARI {recipe.steps.length}
                  </span>
                  <p className="cook-step-text">{currentStep.body}</p>
                  {currentStep.tip ? <p className="cook-step-tip">{currentStep.tip}</p> : null}
                  {currentStep.timerSeconds ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 18 }}>
                      <span className="cook-timer">{formatTimer(timer.remaining)}</span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatchTimer({ type: "toggle", seconds: currentStep.timerSeconds ?? 0 })
                        }
                        style={{
                          border: "1px solid rgba(247,243,234,.35)",
                          background: "none",
                          color: "var(--paper)",
                          padding: "8px 14px",
                          fontSize: 12,
                        }}
                      >
                        {timer.running ? "Jeda" : timer.remaining === 0 ? "Ulang timer" : "Mulai timer"}
                      </button>
                    </div>
                  ) : null}
                </div>
                <div className="cook-nav">
                  <button
                    type="button"
                    disabled={stepIndex === 0}
                    onClick={() => goToStep(stepIndex - 1)}
                  >
                    ← Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={stepIndex === recipe.steps.length - 1}
                    onClick={() => goToStep(stepIndex + 1)}
                  >
                    {stepIndex === recipe.steps.length - 1 ? "Selesai" : "Berikutnya →"}
                  </button>
                  <span style={{ fontSize: 11, color: "rgba(247,243,234,.55)" }}>
                    ← → untuk pindah · Esc untuk keluar
                  </span>
                </div>
              </>
            ) : null}
          </div>

          <ol style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {recipe.steps.map((step, index) => (
              <li className="step" key={step.id}>
                <span className="step-number">{String(index + 1).padStart(2, "0")}</span>
                <div className="step-body">
                  <p style={{ margin: 0 }}>{step.body}</p>
                  {step.tip ? <p className="step-tip">Tip: {step.tip}</p> : null}
                  {step.timerSeconds ? (
                    <span className="timer-chip">⏱ {formatTimer(step.timerSeconds)}</span>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
