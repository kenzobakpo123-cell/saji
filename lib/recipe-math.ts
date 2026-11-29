export type ScaledAmount = {
  text: string;
  value: number | null;
};

const fractions: Array<[number, string]> = [
  [0.125, "⅛"],
  [0.25, "¼"],
  [0.333, "⅓"],
  [0.5, "½"],
  [0.667, "⅔"],
  [0.75, "¾"],
];

function formatQuantity(value: number): string {
  const rounded = Math.round(value * 1000) / 1000;
  const whole = Math.floor(rounded);
  const rest = rounded - whole;

  if (rest < 0.04) return String(whole);
  const fraction = fractions.find(([fractionValue]) => Math.abs(rest - fractionValue) < 0.045);
  if (fraction) return whole > 0 ? `${whole}${fraction[1]}` : fraction[1];
  if (rounded < 10) return String(Math.round(rounded * 10) / 10);
  return String(Math.round(rounded));
}

export function scaleAmount(
  amount: number | null,
  baseServings: number,
  targetServings: number,
): ScaledAmount {
  if (amount === null) return { text: "Secukupnya", value: null };
  if (!Number.isFinite(amount) || amount < 0 || baseServings <= 0 || targetServings <= 0) {
    return { text: "-", value: null };
  }

  const value = (amount * targetServings) / baseServings;
  return { text: formatQuantity(value), value };
}

export function formatIngredient(
  amount: number | null,
  unit: string | null,
  name: string,
  baseServings: number,
  targetServings: number,
): string {
  const scaled = scaleAmount(amount, baseServings, targetServings);
  if (scaled.value === null && amount === null) return `${name} — secukupnya`;
  const measure = scaled.text + (unit ? ` ${unit}` : "");
  return `${measure} ${name}`.trim();
}

export function clampServings(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(24, Math.max(1, Math.round(value)));
}
