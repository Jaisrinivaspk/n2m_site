/**
 * The supplied logo.png is RGB with a solid black background baked in, which
 * shows as a visible rectangle anywhere the page behind it is not pure black.
 *
 * This decodes it, converts luminance to alpha (so the black field becomes
 * transparent while the artwork keeps its colour), and writes an RGBA PNG.
 * Run with: node scripts/make-logo-transparent.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { inflateSync, deflateSync } from "node:zlib";

const SRC = "public/assets/logo.png";
const OUT = "public/assets/logo-transparent.png";

/* ---------- read chunks ---------- */
const buf = readFileSync(SRC);
if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a png");

let pos = 8;
let ihdr = null;
const idat = [];
while (pos < buf.length) {
  const len = buf.readUInt32BE(pos);
  const type = buf.toString("ascii", pos + 4, pos + 8);
  const data = buf.subarray(pos + 8, pos + 8 + len);
  if (type === "IHDR") ihdr = data;
  if (type === "IDAT") idat.push(data);
  if (type === "IEND") break;
  pos += 12 + len;
}

const width = ihdr.readUInt32BE(0);
const height = ihdr.readUInt32BE(4);
const bitDepth = ihdr[8];
const colorType = ihdr[9];
const interlace = ihdr[12];

if (bitDepth !== 8 || colorType !== 2 || interlace !== 0) {
  throw new Error(`unsupported png: depth=${bitDepth} color=${colorType} interlace=${interlace}`);
}

/* ---------- un-filter scanlines ---------- */
const raw = inflateSync(Buffer.concat(idat));
const bpp = 3;
const stride = width * bpp;
const rgb = Buffer.alloc(height * stride);

const paeth = (a, b, c) => {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};

for (let y = 0; y < height; y++) {
  const filter = raw[y * (stride + 1)];
  const line = raw.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride);
  const out = rgb.subarray(y * stride, (y + 1) * stride);
  const prev = y > 0 ? rgb.subarray((y - 1) * stride, y * stride) : null;

  for (let i = 0; i < stride; i++) {
    const a = i >= bpp ? out[i - bpp] : 0;
    const b = prev ? prev[i] : 0;
    const c = prev && i >= bpp ? prev[i - bpp] : 0;
    let v = line[i];
    if (filter === 1) v += a;
    else if (filter === 2) v += b;
    else if (filter === 3) v += (a + b) >> 1;
    else if (filter === 4) v += paeth(a, b, c);
    out[i] = v & 0xff;
  }
}

/* ---------- key black out to alpha ---------- */
// Luminance drives alpha. Pixels brighter than KNEE stay fully opaque; below
// FLOOR they vanish. Colour is un-premultiplied so edges keep their hue
// instead of going grey.
const FLOOR = 10;
const KNEE = 70;

const rgba = Buffer.alloc(width * height * 4);
for (let i = 0, j = 0; i < rgb.length; i += 3, j += 4) {
  const r = rgb[i];
  const g = rgb[i + 1];
  const b = rgb[i + 2];
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;

  let a;
  if (lum <= FLOOR) a = 0;
  else if (lum >= KNEE) a = 255;
  else a = Math.round(((lum - FLOOR) / (KNEE - FLOOR)) * 255);

  if (a === 0) {
    rgba[j] = rgba[j + 1] = rgba[j + 2] = 0;
  } else {
    const k = 255 / a;
    rgba[j] = Math.min(255, Math.round(r * k));
    rgba[j + 1] = Math.min(255, Math.round(g * k));
    rgba[j + 2] = Math.min(255, Math.round(b * k));
  }
  rgba[j + 3] = a;
}

/* ---------- re-encode ---------- */
const outStride = width * 4;
const filtered = Buffer.alloc(height * (outStride + 1));
for (let y = 0; y < height; y++) {
  filtered[y * (outStride + 1)] = 0; // filter: none
  rgba.copy(filtered, y * (outStride + 1) + 1, y * outStride, (y + 1) * outStride);
}

const crcTable = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(b) {
  let c = -1;
  for (let i = 0; i < b.length; i++) c = crcTable[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

const newIhdr = Buffer.alloc(13);
newIhdr.writeUInt32BE(width, 0);
newIhdr.writeUInt32BE(height, 4);
newIhdr[8] = 8;
newIhdr[9] = 6; // RGBA
newIhdr[10] = 0;
newIhdr[11] = 0;
newIhdr[12] = 0;

writeFileSync(
  OUT,
  Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", newIhdr),
    chunk("IDAT", deflateSync(filtered, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ])
);

let opaque = 0;
for (let j = 3; j < rgba.length; j += 4) if (rgba[j] > 0) opaque++;
console.log(
  `${OUT}: ${width}x${height} RGBA, ${((opaque / (width * height)) * 100).toFixed(1)}% non-transparent`
);
