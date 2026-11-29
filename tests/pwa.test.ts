import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);

describe("pekerjaan offline", () => {
  it("tidak pernah menyimpan respons API ke cache", () => {
    const source = readFileSync(new URL("public/sw.js", root), "utf8");
    expect(source).toContain("self.addEventListener(\"fetch\"");
    expect(source).toContain("url.pathname.startsWith(\"/api/\")");
    expect(source).not.toContain("cache.addAll(SHELL.concat('/api/");
  });

  it("memasang manifest dengan ikon yang tersedia", () => {
    const manifest = readFileSync(new URL("app/manifest.ts", root), "utf8");
    expect(manifest).toContain('display: "standalone"');
    expect(manifest).toContain("/icons/icon-192.png");
    expect(manifest).toContain("/icons/icon-maskable-512.png");
  });
});
