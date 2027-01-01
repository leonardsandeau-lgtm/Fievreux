/* Refait icone.icns et icone.ico à partir d'icone.svg. Usage : node outils/appli/icones.mjs   (demande playwright) */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const ICI = import.meta.dirname;
/* icônes : des PNG, précédés d'un code et d'une longueur (icns), ou d'une table (ico) */
const { chromium } = createRequire(import.meta.url)("playwright"),
  nav = await chromium.launch(),
  pg = await nav.newPage(),
  svg = fs.readFileSync(path.join(ICI, "icone.svg"), "utf8"),
  png = {};
for (const t of [16, 32, 48, 128, 256, 512, 1024]) {
  await pg.setViewportSize({ width: t, height: t });
  await pg.setContent(`<style>body{margin:0}svg{display:block;width:${t}px;height:${t}px}</style>${svg}`);
  png[t] = await pg.screenshot({ omitBackground: true });
}
await nav.close();
const parts = [];
for (const [code, t] of [
  ["ic07", 128],
  ["ic08", 256],
  ["ic09", 512],
  ["ic10", 1024],
]) {
  const b = Buffer.alloc(8);
  b.write(code);
  b.writeUInt32BE(png[t].length + 8, 4);
  parts.push(b, png[t]);
}
const corps = Buffer.concat(parts),
  tete = Buffer.alloc(8);
tete.write("icns");
tete.writeUInt32BE(corps.length + 8, 4);
fs.writeFileSync(path.join(ICI, "icone.icns"), Buffer.concat([tete, corps]));
const L = [16, 32, 48, 256],
  h = Buffer.alloc(6 + 16 * L.length);
h.writeUInt16LE(1, 2);
h.writeUInt16LE(L.length, 4);
let o = h.length;
L.forEach((t, i) => {
  const k = 6 + 16 * i;
  h[k] = h[k + 1] = t % 256;
  h.writeUInt16LE(1, k + 4);
  h.writeUInt16LE(32, k + 6);
  h.writeUInt32LE(png[t].length, k + 8);
  h.writeUInt32LE(o, k + 12);
  o += png[t].length;
});
fs.writeFileSync(path.join(ICI, "icone.ico"), Buffer.concat([h, ...L.map((t) => png[t])]));
/* le fond de la fenêtre du .dmg, en taille simple et double */
const nav2 = await chromium.launch();
for (const [e, f] of [
  [1, "fond.png"],
  [2, "fond@2x.png"],
]) {
  const p = await nav2.newPage({ viewport: { width: 680, height: 560 }, deviceScaleFactor: e });
  await p.goto("file://" + path.join(ICI, "fond.html"));
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(ICI, f) });
}
await nav2.close();
