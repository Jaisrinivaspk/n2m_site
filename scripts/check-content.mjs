/**
 * Lists every placeholder still waiting on real business details.
 * Run with: npm run check
 *
 * Exits 0 always — this is a checklist, not a gate. It is here so nobody has
 * to remember which fields were left as samples.
 */
import { readFileSync } from "node:fs";

const files = ["content/config.json", "content/services.json", "content/offers.json"];

const todos = [];

function walk(node, path, file) {
  if (typeof node === "string") {
    if (node.trimStart().startsWith("TODO:")) {
      todos.push({ file, path, text: node.replace(/^TODO:\s*/, "") });
    }
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((v, i) => walk(v, `${path}[${i}]`, file));
    return;
  }
  if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith("_")) continue; // editor notes, not content
      walk(v, path ? `${path}.${k}` : k, file);
    }
  }
}

for (const f of files) walk(JSON.parse(readFileSync(f, "utf8")), "", f);

/* Demo pricing is a separate class of placeholder — it looks real. */
const services = JSON.parse(readFileSync("content/services.json", "utf8")).services;
const priced = services.filter((s) => s.pricingType !== "quote");
const offers = JSON.parse(readFileSync("content/offers.json", "utf8")).offers;
const demoOffers = offers.filter((o) => /DEMO/i.test(o.terms));

const B = "\x1b[1m";
const Y = "\x1b[33m";
const D = "\x1b[2m";
const R = "\x1b[0m";

console.log(`\n${B}N2M Automotive — content checklist${R}\n`);

if (todos.length === 0) {
  console.log("  No TODO placeholders left.\n");
} else {
  console.log(`${Y}${todos.length} placeholder${todos.length === 1 ? "" : "s"} still to fill in:${R}\n`);
  let current = "";
  for (const t of todos) {
    if (t.file !== current) {
      current = t.file;
      console.log(`  ${B}${current}${R}`);
    }
    console.log(`    ${t.path}`);
    console.log(`      ${D}${t.text}${R}`);
  }
  console.log();
}

if (priced.length) {
  console.log(`${Y}${priced.length} service${priced.length === 1 ? " has a" : "s have"} demo price${priced.length === 1 ? "" : "s"} to confirm:${R}\n`);
  for (const s of priced) {
    const value =
      s.pricingType === "fixed"
        ? `₹${s.fixedPrice}`
        : s.pricingType === "range"
          ? `₹${s.startingPrice} – ₹${s.maxPrice}`
          : `from ₹${s.startingPrice}`;
    console.log(`    ${s.id.padEnd(26)} ${value}`);
  }
  console.log();
}

if (demoOffers.length) {
  console.log(`${Y}${demoOffers.length} offer${demoOffers.length === 1 ? " is" : "s are"} still marked DEMO in their terms:${R}\n`);
  for (const o of demoOffers) console.log(`    ${o.id}`);
  console.log();
}

const cfg = JSON.parse(readFileSync("content/config.json", "utf8"));
if (cfg.showDemoNotice) {
  console.log(`${D}  The amber demo banner is on. Set showDemoNotice to false in`);
  console.log(`  content/config.json once the real content is in.${R}\n`);
}
