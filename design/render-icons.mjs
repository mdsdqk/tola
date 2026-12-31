// Draws the app icon and splash picture from the design board's jewel.
// Run from the repo root: node design/render-icons.mjs
// Needs sharp. Set SHARP to its folder if it isn't installed here.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const sharp = require(process.env.SHARP ? resolve(process.env.SHARP) : "sharp");
const out = "apps/mobile/assets";
const GROUND = "#0c0c0d";
const SIZE = 1024;

const board = readFileSync("design/enamel-revised.html", "utf8").match(/<script>([\s\S]*?)<\/script>/)[1];
const start = board.indexOf("/* ---------- the bangle stack");
const jewel = vm.runInNewContext(`${board.slice(0, start)}; jewel;`, {});

// The first <svg> is the jewel. The second is the emblem, which is too fine for an icon.
const [art] = jewel({ form: "coin", f: 916, g: 10, kind: "coin", owner: "Asha" }, { size: 260, mode: "dark" }).match(/<svg[\s\S]*?<\/svg>/);
const picture = Buffer.from(art.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));

// Android's themed icon uses only the shape: a wide ring, a gap and a centre.
const mono = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="76" fill="none" stroke="#fff" stroke-width="44"/><circle cx="100" cy="100" r="34" fill="#fff"/></svg>',
);

async function draw(name, svg, share, { ground, size = SIZE } = {}) {
  const width = Math.round(size * share);
  const input = await sharp(svg, { density: 600 }).resize(width, width).png().toBuffer();
  const image = sharp({
    create: { width: size, height: size, channels: 4, background: ground ?? "#00000000" },
  }).composite([{ input }]);
  // Apple refuses an icon with an alpha channel.
  const flat = ground ? sharp(await image.png().toBuffer()).removeAlpha() : image;
  await flat.png({ compressionLevel: 9 }).toFile(`${out}/${name}.png`);
}

await draw("icon", picture, 0.8, { ground: GROUND });
// Android may crop an adaptive icon to the middle 61%.
await draw("android-icon-foreground", picture, 0.58);
await draw("android-icon-monochrome", mono, 0.5);
await draw("splash-icon", picture, 1);
await draw("favicon", picture, 1, { size: 48 });
