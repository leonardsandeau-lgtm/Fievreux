// La vie politique, sans écran : toutes les réponses de toutes les histoires, puis des parties mal menées pour voir naître et finir les conflits.
// Usage : node essais/politique.mjs [graine]
import * as M from "../js/moteur.js";
import * as V from "../js/vie.js";
import * as P from "../js/politique.js";
import { HIST } from "../js/histoires.js";
import { readFileSync } from "node:fs";
const gr = +(process.argv[2] || 4);
let n = 0,
  ko = 0;
const base = () => {
  M.graine(gr);
  const E = V.territoire(M.neuf(), gr * 7919);
  for (let i = 0; i < 8000 && E.t < 260; i++) {
    M.avance(E, 0.05);
    V.vie(E);
    E.ev = [];
    for (const c of [...E.cartes]) V.repond(E, c, 0, 1);
  }
  return E;
};
const s = M.range(base());
for (const k in HIST)
  HIST[k].c.forEach((o, i) => {
    const E = M.rouvre(s);
    E.cartes = [];
    V.pose(E, k);
    const r = V.repond(E, E.cartes[0], i, 1);
    n++;
    for (const t of [r, o.e])
      if (!t || /undefined|NaN|null/.test(t)) {
        ko++;
        console.log("TEXTE", k, i, t);
      }
    if (!isFinite(E.argent) || Object.values(E.conf).some((v) => !isFinite(v))) {
      ko++;
      console.log("NOMBRE", k, i);
    }
  });
console.log(n, "réponses essayées,", ko, "en défaut");
for (const [nom, f] of Object.entries({ laisse: 0, signe: 1, assigne: 2 })) {
  const E = M.rouvre(s),
    L = [];
  let a = 0;
  while (E.t < 364 * 4.9 && !E.fini) {
    M.avance(E, 0.05);
    V.vie(E);
    for (const e of E.ev) if (e[0] == "dit" && process.env.TOUT) L.push((E.t | 0) + " " + e[1]);
    E.ev = [];
    if ((E.t | 0) != a) {
      a = E.t | 0;
      if (a % 30 == 0 && a < 1500) for (const b of E.bats) if (b.s > 4) b.s--;
      for (const b of E.bats) b.fat = Math.min(96, b.fat + 12);
      E.conf.soi -= 4;
    }
    for (const c of [...E.cartes]) {
      if (c.k == "conflit") {
        const g = E.pol.gr;
        if (!g) continue;
        if (f == 1 && E.t > c.t0 + 3) {
          for (const q of ["repos", "plan", "heures", "postes", "prime"]) if (P.majorite(E) < 50) g.d[q] = 1;
          for (const q of ["repos", "plan", "heures", "postes", "prime"]) if (P.majorite(E) < 50) g.d[q] = 2;
          const k = P.coutAccord(E),
            r = P.signe(E);
          L.push(`${a} signé ${k.u}+${k.a}/an ${r}`);
          continue;
        }
        if (f == 2 && g.ph && g.as != 2) P.assigne(E, 2);
        if (g.ph) continue;
      }
      if (E.t > c.t0 + 2) V.repond(E, c, 0);
    }
    if (!E.pol.dos && P.prets(E).length && a % 200 == 0) P.ouvre(E, P.prets(E)[0]);
  }
  console.log(
    "\n" + nom,
    "jour",
    E.t | 0,
    "caisse",
    E.argent | 0,
    "confiance",
    Object.values(E.conf).map(Math.round).join(),
    "tension",
    E.pol.ten | 0,
    "jours de grève",
    E.passe.map((p) => p.grJ || 0).join(),
    "\n  " + L.join("\n  "),
  );
  console.log("  " + E.pol.jl.map((z) => (z.t | 0) + " " + z.x).join("\n  "));
  console.log(
    "  relations",
    Object.entries(E.pol.g)
      .map(([k, g]) => k + " " + Math.round(g.r))
      .join(", "),
    "| courants",
    Object.entries(E.pol.cp)
      .map(([k, g]) => k + " " + Math.round(g))
      .join(", "),
    "| sièges",
    JSON.stringify(P.sieges(E)),
  );
}
