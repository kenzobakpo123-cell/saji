import { describe, expect, it } from "vitest";
import { clampServings, formatIngredient, scaleAmount } from "@/lib/recipe-math";

describe("skala takaran", () => {
  it("mengubah takaran sesuai porsi", () => {
    expect(scaleAmount(400, 4, 2)).toEqual({ text: "200", value: 200 });
    expect(scaleAmount(1, 2, 3).text).toBe("1½");
    expect(scaleAmount(0.5, 2, 1).text).toBe("¼");
  });

  it("membiarkan bahan secukupnya tetap tanpa angka", () => {
    expect(scaleAmount(null, 2, 4)).toEqual({ text: "Secukupnya", value: null });
    expect(formatIngredient(null, null, "garam", 2, 4)).toBe("garam — secukupnya");
  });

  it("menolak nilai di luar rentang", () => {
    expect(scaleAmount(100, 0, 2).text).toBe("-");
    expect(scaleAmount(-1, 2, 2).text).toBe("-");
    expect(clampServings(0)).toBe(1);
    expect(clampServings(99)).toBe(24);
    expect(clampServings(3.6)).toBe(4);
  });
});
