// Draws the app's jewel pictures from the design board, as WebP.
// Run from the repo root: node design/render-art.mjs
// Needs sharp. Set SHARP to its folder if it isn't installed here.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const sharp = require(process.env.SHARP ? resolve(process.env.SHARP) : "sharp");
const out = "apps/mobile/assets/jewels";
mkdirSync(out, { recursive: true });

// The board's drawing code, up to the point where it starts building pages.
const board = readFileSync("design/enamel-revised.html", "utf8").match(/<script>([\s\S]*?)<\/script>/)[1];
const start = board.indexOf("/* ---------- the bangle stack");
const draw = vm.runInNewContext(`${board.slice(0, start)}
  EMBLEM.jewellery = '<path d="M20 14h24l12 14-24 26L8 28ZM8 28h48M20 14l4 14 8 26 8-26 4-14M24 28l8-14 8 14"/>';
  ({ HOME, household, emptyJewel, jewel });`, {});

const FORMS = {
  jewellery: 916, necklace: 916, bangle: 916, chain: 916, earrings: 916, ring: 916,
  coin: 999, bar: 999, digital: 999, sgb: 999, manual: null,
};
const INK = { light: "#1d2a2c", dark: "#1d1913" };

// The first <svg> is the jewel, the second the emblem. Merge them into one picture.
function merge(html, size, ink) {
  const [art, em] = html.match(/<svg[\s\S]*?<\/svg>/g);
  if (!em) return art.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  const w = Number(em.match(/width="(\d+)"/)[1]);
  const sw = em.match(/stroke-width:([\d.]+)/)[1];
  const inner = em.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const s = (w / size) * 200 / 64, at = (200 - 64 * s) / 2;
  return art
    .replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')
    .replace(/<\/svg>$/, `<g transform="translate(${at} ${at}) scale(${s})" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`);
}

async function save(name, svg, width) {
  const buf = await sharp(Buffer.from(svg), { density: 288 }).resize(width).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toBuffer();
  writeFileSync(`${out}/${name}.webp`, buf);
  console.log(name, Math.round(buf.length / 1024) + " KB");
}

// In both big pictures the jewel is centred and 83.5% of the width. The rest is shadow.
for (const mode of ["light", "dark"]) {
  await save(`household-${mode}`, merge(draw.household(draw.HOME, { size: 400, mode })), 1200);
  await save(`empty-${mode}`, merge(draw.emptyJewel(400, mode)).replace('viewBox="0 0 400 400"', 'viewBox="-30 -30 460 460"'), 1000);
  for (const [form, f] of Object.entries(FORMS)) {
    const piece = { form, f, g: 10, kind: form, owner: "Asha" };
    await save(`${form}-${mode}`, merge(draw.jewel(piece, { size: 64, mode }), 64, INK[mode]), 240);
    await save(`${form}-large-${mode}`, merge(draw.jewel(piece, { size: 260, mode }), 260, INK[mode]), 780);
  }
}
