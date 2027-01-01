/* Mesure des crises : combien de familles différentes en une partie, combien de retours, et ce que valent quatre conduites (rien, au plus pressé, renforcer là où c'est annoncé, attentive).
   Usage : node essais/crises.mjs [parties] ; node essais/crises.mjs fam [taille 0 à 3] : chaque famille, sur un hôpital type */
import * as V from "../js/vie.js";
import * as M from "../js/moteur.js";
import * as CS from "../js/crises.js";
const place = (E, k) => {
  for (let z = E.ile.z0; z <= E.ile.z1; z++)
    for (let x = E.ile.x0; x <= E.ile.x1; x++)
      if (M.peutPoser(E, k, x, z) && M.trace(E, k, x, z) && M.construit(E, k, x, z)) return 1;
  return 0;
};
export function maison(g, n, jusqua) {
  M.graine(g);
  const E = V.territoire(M.neuf(), g * 911);
  const P = [
    ["med"],
    ["med", "ima", "lab"],
    ["med", "ima", "lab", "ger", "log", "chir", "bloc"],
    ["med", "ima", "lab", "ger", "log", "chir", "bloc", "med", "hdj", "rh", "smr", "med", "rea"],
  ][n];
  let i = 0;
  while (E.t < jusqua && !E.fini) {
    E.argent = Math.max(E.argent, 9000);
    if (i < P.length && Math.floor(E.t) % 6 == 0 && place(E, P[i])) i++;
    M.avance(E, 0.1);
    V.vie(E);
    E.ev = [];
    if (E.nuit?.q) V.decideNuit(E, 1);
    for (const c of [...E.cartes]) if (c.k != "conflit" && E.t > c.t0 + 1) V.repond(E, c, V.CARTES[c.k].d, 1);
    if (E.cs) CS.robot(E, 2);
  }
  return E;
}
const N = ["Maîtrisée", "Contenue", "Subie", "Débordée"];
if (process.argv[2] == "fam") {
  const n = +(process.argv[3] ?? 2),
    t0 = [330, 420, 560, 760][n],
    bases = [1, 2, 3].map((g) => M.range(maison(g, n, t0)));
  const T = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
  for (const k in CS.FAM) {
    const L = [];
    for (const niv of [0, 1, 3, 2]) {
      const R = [0, 0, 0, 0];
      let mo = 0,
        co = 0;
      for (const b of bases)
        for (let v = 0; v < 4; v++) {
          const E = M.rouvre(b);
          E.cs = null;
          E.csP = null;
          E.inc = null;
          (E.csH ??= { n: 0, L: [], vu: [], gu: {}, eq: 0 }).n = v * 7 + 1;
          E.csH.eq = 0;
          E.csH.gu = {};
          E.exo = {};
          E.cartes = [];
          if (!CS.commence(E, k)) continue;
          let z = 0;
          while (E.cs && !E.cs.fini && z++ < 4000) {
            E.argent = Math.max(E.argent, 6000);
            CS.robot(E, niv);
            M.avance(E, 0.02);
            if (E.cs) CS.pas(E);
            E.ev = [];
          }
          R[E.cs.g]++;
          T[niv][E.cs.g]++;
          mo += E.cs.mo;
          co += E.cs.co2;
        }
      L.push(R.join(" ").padEnd(10) + ` †${mo} ${Math.round(co / 12)}k€`.padEnd(14));
    }
    console.log(k.padEnd(11), L.join(" | "));
  }
  console.log(
    "rien, pressé, cadres, attentif",
    [0, 1, 3, 2]
      .map((i) => T[i])
      .map((r) => r.join(" "))
      .join(" | "),
  );
} else {
  const n = +process.argv[2] || 4;
  let tot = 0,
    fam = new Set(),
    ret = 0,
    md = {};
  for (let g = 1; g <= n; g++) {
    const E = maison(g, 1 + (g % 3), 364 * 5 - 20),
      L = E.csH?.L || [];
    tot += L.length;
    const S = new Set(L.map((z) => z.k));
    ret += L.length - S.size;
    S.forEach((k) => fam.add(k));
    for (const z of L) md[CS.FAM[z.k].m] = (md[CS.FAM[z.k].m] || 0) + 1;
    console.log(
      g,
      E.fini ? "fini" : "",
      L.map((z) => `${z.k}@${z.t}:${N[z.g][0]}`).join(" "),
      "feu",
      E.fait.crfeu || 0,
    );
  }
  console.log("crises par partie", tot / n, "retours", ret, "familles vues", fam.size, md);
}
