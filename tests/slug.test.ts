import { describe, expect, it } from "vitest";
import { isValidSlug, slugify } from "@/lib/slug";

describe("slug resep", () => {
  it("membuat slug dari judul beraksara", () => {
    expect(slugify("Ayam Geprek Sambal Bawang!")).toBe("ayam-geprek-sambal-bawang");
    expect(slugify("Es Teh Manis Jeruk")).toBe("es-teh-manis-jeruk");
  });

  it("memberi slug pengganti kalau input kosong", () => {
    expect(slugify("😄")).toBe("resep");
  });

  it("memvalidasi hanya slug aman", () => {
    expect(isValidSlug("nasi-goreng-kecap")).toBe(true);
    expect(isValidSlug("Nasi Goreng")).toBe(false);
    expect(isValidSlug("--nasi--")).toBe(false);
    expect(isValidSlug("a".repeat(81))).toBe(false);
  });
});
