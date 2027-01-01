// Le niveau -1 rapporte-t-il ? La même partie, avec et sans. Usage : node essais/sousSol.mjs partie.json [jours]
import * as V from "../js/vie.js";
import * as M from "../js/moteur.js";
import * as R from "../js/reseau.js";
import { readFileSync } from "node:fs";
const [, , f, J = 364] = process.argv,
  s = readFileSync(f, "utf8");
/* une galerie droite vers le nord, une branche par service, puis chaque local contre une galerie */
export function equipe(E, L) {
  for (let z = E.ile.z1; z >= E.ile.z0; z--) R.creuse(E, 12, z);
  for (const b of E.bats)
    if (b.k != "arb")
      for (let x = 12; x != b.x + (b.x < 12 ? SERVT(b) - 2 : 1); x += b.x < 12 ? -1 : 1) R.creuse(E, x, b.z + 1);
  for (const k of L) {
    let m = null;
    for (let z = E.ile.z0; z <= E.ile.z1; z++)
      for (let x = E.ile.x0; x <= E.ile.x1; x++)
        if (R.peutLocal(E, k, x, z)) {
          const D = R.LOC[k];
          let ok = 0;
          for (let j = -1; j <= D.h; j++)
            for (let i = -1; i <= D.w; i++)
              if ((i < 0 || i >= D.w) != (j < 0 || j >= D.h) && R.galerieEn(E, (z + j) * 24 + x + i)) ok = 1;
          const v = Math.abs(x - 12) + Math.abs(z - 19);
          if (ok && (!m || v < m[0])) m = [v, x, z];
        }
    if (m) R.poseLocal(E, k, m[1], m[2]);
    else console.log("pas de place", k);
  }
}
const SERVT = (b) => ({ urg: 3, med: 3, ger: 3, chir: 3, bloc: 3, smr: 3 })[b.k] || 2;
for (const [nom, L, F] of [
  ["sans", null, {}],
  ["livraisons de nuit", null, { liv: 2 }],
  ["armoires", null, { arm: 1 }],
  ["visites libres", null, { vis: 0 }],
  ["quai et vestiaires", ["quai", "vet"], {}],
  ["tout", Object.keys(R.LOC), {}],
]) {
  M.graine(5);
  const E = M.rouvre(s);
  E.cartes = [];
  Object.assign(R.regl(E), { vus: ["pat", "soi", "pub", "logi"] }, F);
  let c = 0;
  if (L) {
    const a = E.argent;
    E.argent = 3e4;
    equipe(E, L);
    c = 3e4 - E.argent;
    E.argent = a;
    E.ss.pat = 1;
  }
  const a0 = E.argent,
    s0 = E.sorties,
    p0 = E.partis,
    t0 = E.transf;
  let ms = 0;
  for (let i = 0; i < J * 20; i++) {
    M.avance(E, 0.05);
    V.vie(E);
    if (E.nuit?.q) V.decideNuit(E, 0);
    E.ev = [];
  }
  const n = R.net(E);
  console.log(
    nom.padEnd(20),
    "travaux",
    Math.round(c),
    "caisse",
    Math.round(E.argent - a0),
    "soignés",
    E.sorties - s0,
    "partis",
    E.partis - p0,
    "transf",
    E.transf - t0,
    "fatigue",
    E.fm.toFixed(1),
    "conf",
    Object.values(E.conf)
      .map((v) => v | 0)
      .join(),
    "pleines",
    n.nc,
    "reliés",
    Object.keys(n.P2).length,
    "bas",
    n.st.logi.bas.toFixed(2),
    n.st.vet.toFixed(2),
  );
}
{
  const E = M.rouvre(s),
    t = performance.now();
  R.regl(E).vus = ["pat", "soi", "pub", "logi"];
  for (let i = 0; i < 50; i++) {
    E.netV = i;
    R.net(E);
  }
  console.log("un calcul du réseau :", ((performance.now() - t) / 50).toFixed(1), "ms");
}
