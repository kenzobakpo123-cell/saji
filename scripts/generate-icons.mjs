/**
 * Generator ikon PWA tanpa dependency tambahan.
 * Jalankan: node scripts/generate-icons.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let crc = -1;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const rowBytes = width * 4;
  const raw = Buffer.alloc(height * (rowBytes + 1));
  for (let y = 0; y < height; y += 1) {
    raw[y * (rowBytes + 1)] = 0;
    rgba.copy(raw, y * (rowBytes + 1) + 1, y * rowBytes, (y + 1) * rowBytes);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const CLAY = [180, 78, 43];
const CREAM = [250, 245, 234];
const GOLD = [231, 199, 122];

const rounded = (x, y, w, h, r) => {
  const nx = Math.min(Math.max(x, r), w - r);
  const ny = Math.min(Math.max(y, r), h - r);
  const dx = x - nx;
  const dy = y - ny;
  return dx * dx + dy * dy <= r * r;
};
const rect = (x, y, x1, y1, x2, y2) => x >= x1 && x < x2 && y >= y1 && y < y2;

function pixelAt(px, py, size, mode) {
  const maskable = mode === "maskable";
  const fullBleed = maskable || mode === "apple";
  if (!rounded(px, py, size, size, fullBleed ? 0 : size * 0.22)) return [0, 0, 0, 0];

  const scale = (maskable ? size * 0.78 : size) / 512;
  const offset = maskable ? size * 0.11 : 0;
  const x = (px - offset) / scale;
  const y = (py - offset) / scale;

  const steam =
    rect(x, y, 194, 150, 212, 248) ||
    rect(x, y, 256, 128, 274, 232) ||
    rect(x, y, 326, 152, 344, 248);
  const rim = rect(x, y, 96, 272, 416, 304);
  const bowl = Math.pow(x - 256, 2) + Math.pow(y - 316, 2) <= Math.pow(150, 2) && y >= 292;

  if (steam || rim || bowl) return [...CREAM, 255];
  if (Math.pow(x - 372, 2) + Math.pow(y - 208, 2) <= 18 * 18) return [...GOLD, 255];
  return [...CLAY, 255];
}

function render(size, mode) {
  const internal = size * 2;
  const output = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const samples = [
        pixelAt(x * 2 + 0.5, y * 2 + 0.5, internal, mode),
        pixelAt(x * 2 + 1.5, y * 2 + 0.5, internal, mode),
        pixelAt(x * 2 + 0.5, y * 2 + 1.5, internal, mode),
        pixelAt(x * 2 + 1.5, y * 2 + 1.5, internal, mode),
      ];
      const out = (y * size + x) * 4;
      for (let c = 0; c < 4; c += 1) {
        output[out + c] = Math.round(samples.reduce((sum, sample) => sum + sample[c], 0) / samples.length);
      }
    }
  }
  return encodePng(size, size, output);
}

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "icons");
fs.mkdirSync(outDir, { recursive: true });
for (const [name, size, mode] of [
  ["icon-32.png", 32, "normal"],
  ["icon-192.png", 192, "normal"],
  ["icon-512.png", 512, "normal"],
  ["apple-touch-icon.png", 180, "apple"],
  ["icon-maskable-512.png", 512, "maskable"],
]) {
  fs.writeFileSync(path.join(outDir, name), render(size, mode));
  console.log(`${name} (${size}x${size})`);
}
