// Draws this prototype's jewels from the design board. Run from the repo root:
//   node design/prototype/render.mjs <folder that holds sharp>        for the prototype
//   node design/prototype/render.mjs <folder that holds sharp> app    for the app, smaller, with members by number
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";
const sharp = createRequire(import.meta.url)(process.argv[2]);
const app = process.argv[3] === "app";
const out = app ? "apps/mobile/assets/jewels/" : "design/prototype/art/";
const WIDE = app ? 1080 : 1200, BIG_PX = app ? 440 : 480, QUALITY = app ? 74 : 82, BIG_QUALITY = app ? 60 : 80;
const MEMBERS = ["asha", "ravi", "meera", "kabir", "leela", "dev"];
const named = (name) => (app ? name.replace(/asha|ravi|meera|kabir|leela|dev/, (who) => MEMBERS.indexOf(who) + 1) : name);
const seen = new Map();
const board = readFileSync("design/enamel-revised.html", "utf8").match(/<script>([\s\S]*?)<\/script>/)[1];
const d = vm.runInNewContext(`${board.slice(0, board.indexOf("/* ---------- the bangle stack"))}
  EMBLEM.jewellery = '<path d="M20 14h24l12 14-24 26L8 28ZM8 28h48M20 14l4 14 8 26 8-26 4-14M24 28l8-14 8 14"/>';
  ({ household, jewel, emptyJewel, BIG });`, {});
const ns = '<svg xmlns="http://www.w3.org/2000/svg"';
const save = async (name, svg, width) => {
  const b = await sharp(Buffer.from(svg), { density: 216 }).resize(width).webp({ quality: QUALITY, alphaQuality: app ? 75 : 85, effort: 6 }).toBuffer();
  // Some people share an engraving. The app keeps one copy.
  const hash = createHash("md5").update(b).digest("hex");
  if (app && seen.has(hash)) { console.log(`${named(name)} is the same as ${seen.get(hash)}`); return 0; }
  seen.set(hash, named(name));
  writeFileSync(`${out}${named(name)}.webp`, b); return b.length;
};
// The big jewel, in three layers so the engraving can turn. One for the family, one per person.
const ring = (owner, f, g) => ({ owner, f, g, kind: "jewellery" });
const HOMES = {
  all: [ring("Asha", 916, 9), ring("Ravi", 999, 5), ring("Meera", 916, 5)],
  asha: [ring("Asha", 916, 10), ring("Asha", 999, 5)], ravi: [ring("Ravi", 999, 10), ring("Ravi", 916, 5)], meera: [ring("Meera", 916, 10), ring("Meera", 750, 5)],
  kabir: [ring("Kabir", 916, 10), ring("Kabir", 750, 5)], leela: [ring("Leela", 916, 10), ring("Leela", 750, 5)], dev: [ring("Dev", 916, 10), ring("Dev", 750, 5)], six: d.BIG,
};
let total = 0;
for (const [k, list] of Object.entries(HOMES)) {
  const svg = d.household(list, { size: 400, mode: "light" }).replace("<svg", ns);
  const cut = svg.match(/<path fill="none" stroke="#[^>]*\/>/g);
  const lay = (l) => `${ns} viewBox="0 0 400 400" width="400" height="400">${l.join("")}</svg>`;
  total += await save(`home-${k}`, cut.reduce((s, x) => s.replace(x, ""), svg), WIDE);
  total += await save(`outer-${k}`, lay(cut.slice(0, 1)), WIDE);
  total += await save(`inner-${k}`, lay(cut.slice(1)), WIDE);
}
function merge(html, size) {
  const [art, em] = html.match(/<svg[\s\S]*?<\/svg>/g), w = +em.match(/width="(\d+)"/)[1], sw = em.match(/stroke-width:([\d.]+)/)[1];
  const s = (w / size) * 200 / 64, at = (200 - 64 * s) / 2;
  return art.replace("<svg", ns).replace(/<\/svg>$/, `<g transform="translate(${at} ${at}) scale(${s})" fill="none" stroke="#1d2a2c" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${em.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`);
}
// Same order as WHAT in data.js. One strip per person, small for lists and big for a piece's page.
const FORMS = [["necklace", 916], ["bangle", 916], ["chain", 916], ["earrings", 916], ["ring", 916], ["jewellery", 916], ["coin", 999], ["bar", 999], ["digital", 999], ["sgb", 999], ["manual", null]];
for (const owner of ["Asha", "Ravi", "Meera", "Kabir", "Leela", "Dev"]) for (const [tag, size, px] of [["", 64, 200], ["-big", 260, BIG_PX]]) {
  const cells = await Promise.all(FORMS.map(async ([form, f], i) => ({ left: i * px, top: 0, input: await sharp(Buffer.from(merge(d.jewel({ form, f, g: 10, kind: form, owner }, { size }), size)), { density: 216 }).resize(px).png().toBuffer() })));
  // A strip this wide is more than some phones can draw, so the app has a file for each piece.
  if (app) {
    for (const [i, { input }] of cells.entries()) {
      const b = await sharp(input).webp({ quality: tag ? BIG_QUALITY : 80, alphaQuality: 75, effort: 6 }).toBuffer();
      writeFileSync(`${out}${FORMS[i][0]}-${MEMBERS.indexOf(owner.toLowerCase()) + 1}${tag}.webp`, b); total += b.length;
    }
    continue;
  }
  const b = await sharp({ create: { width: px * FORMS.length, height: px, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(cells).webp({ quality: tag ? BIG_QUALITY : 80, alphaQuality: app ? 75 : 85, effort: 6 }).toBuffer();
  writeFileSync(`${out}${named(`pieces-${owner.toLowerCase()}${tag}`)}.webp`, b); total += b.length;
}
total += await save("home-empty", d.emptyJewel(400, "light").replace("<svg", ns).replace('viewBox="0 0 400 400"', 'viewBox="-38 -38 476 476"'), WIDE);
console.log(Math.round(total / 1024) + " KB");
