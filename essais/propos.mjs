/* Relit tout ce que le jeu dit pendant des parties sans bloc, sans radio, sans maternité, et refuse un texte qui parle d'un service absent.
   Usage : node essais/propos.mjs [dernière graine] [première graine], pour partager le travail */
import * as V from "../js/vie.js";
import * as CS from "../js/crises.js";
import * as M from "../js/moteur.js";
import * as P from "../js/politique.js";
import { requis, existe } from "../js/propos.js";
/* ces textes parlent exprès d'un service qui manque : ils proposent de le bâtir, ou annoncent une autorisation */
const EXPRES = { maire: ["mat"], vide: ["bloc", "chir"], dchambre: ["mort"], dseuil: ["mort"], dvoir: [] },
  LIBRES = /autorise|dossiers pendant|date promise|chambre mortuaire n'est pas/;
const PLANS = [
    ["med"],
    ["med", "ima", "lab"],
    ["med", "ger", "smr", "ima"],
    ["med", "chir", "ima"],
    ["med", "lab", "ger", "chir", "rh", "dim", "log"],
  ],
  n = +process.argv[2] || 6,
  g0 = +process.argv[3] || 1;
const vuL = new Set(),
  vus = new Map();
let lus = 0;
const lit = (E, ou, t, perm = []) => {
  lus++;
  if (LIBRES.test(t)) return;
  const L = requis(t).filter((k) => !existe(E, k) && !perm.includes(k) && !E.bats.some((b) => b.k == k));
  if (L.length) {
    const c = ou + "|" + t.slice(0, 140);
    if (!vus.has(c)) vus.set(c, L.join());
  }
};
for (let p = 0; p < PLANS.length; p++)
  for (let g = g0; g <= n; g++) {
    M.graine(g * 31 + p);
    const E = V.territoire(M.neuf(), g * 977 + p * 13);
    const plan = [...PLANS[p]];
    E.argent += 9000;
    let vuC = new Set();
    while (E.t < 364 * 5 - 4 && !E.fini) {
      M.avance(E, 0.1);
      V.vie(E);
      if (E.argent < 2000) E.argent += 4000;
      if (E.cs) {
        const c = E.cs,
          ou = "crise " + c.k;
        for (const z of c.lg)
          if (!vuL.has(z[2])) {
            vuL.add(z[2]);
            lit(E, ou, z[2]);
          }
        for (const z of c.S) lit(E, ou, z.n + " " + (z.ac || ""));
        for (const m of ["prop", "aide"]) {
          const x = CS.mesure(E, m);
          if (x?.t && (!x.si || x.si(E))) lit(E, ou, x.t + " " + x.e);
        }
        const C = CS.choixEn(c);
        if (C) lit(E, ou, V.texte(C.t, E) + " " + C.c.map((o) => o[0] + " " + o[1]).join(" "));
        CS.robot(E, g % 3);
      }
      if (plan.length && Math.floor(E.t) % 12 == 0) {
        const k = plan[0];
        let ok = 0;
        for (let z = E.ile.z0; z <= E.ile.z1 && !ok; z++)
          for (let x = E.ile.x0; x <= E.ile.x1 && !ok; x++)
            if (M.peutPoser(E, k, x, z) && M.trace(E, k, x, z)) ok = M.construit(E, k, x, z);
        if (ok || E.t > 400) plan.shift();
      }
      if (E.nuit?.q) {
        const o = V.gardes(E)[E.nuit.i];
        lit(E, "garde", V.texte(o.t, E) + " " + V.texte(o.x, E));
        o.c.forEach((c) => {
          if (!c.si || c.si(E)) lit(E, "garde", V.texte(c.t, E) + " " + V.texte(c.e, E));
        });
        V.decideNuit(E, o.c[g % 3] && (!o.c[g % 3].si || o.c[g % 3].si(E)) ? g % 3 : o.c.length - 1);
      }
      for (const c of [...E.cartes]) {
        if (vuC.has(c.id) && E.t < c.t0 + 2) continue;
        const C = V.CARTES[c.k],
          pe = EXPRES[c.k];
        if (!vuC.has(c.id)) {
          vuC.add(c.id);
          lit(E, c.k, V.texte(C.t, E) + " " + V.texte(C.txt, E), pe);
          C.c.forEach((o) => {
            if (!o.si || o.si(E)) lit(E, c.k, V.texte(o.t, E) + " " + (V.texte(o.e, E) || ""), pe);
          });
          continue;
        }
        if (c.k == "conflit" && E.pol?.gr) continue;
        const O = C.c.map((o, i) => i).filter((i) => !C.c[i].si || C.c[i].si(E)),
          i = O.length ? O[(g + c.id) % O.length] : C.d,
          r = V.repond(E, c, i, 1);
        if (r) lit(E, c.k + " réponse", String(r), pe);
      }
      for (const e of E.ev) if (e[0] == "dit" && !/Ce qui a pesé|il vous manque/.test(e[1])) lit(E, "annonce", e[1]);
      E.ev = [];
      if (Math.floor(E.t) % 30 == 0)
        for (const k in E.pol?.g || {}) {
          if (E.pol.ag > 0 && g % 2) {
            const r = P.rencontre(E, k);
            if (r) lit(E, "rencontre", r);
          }
          E.pol.g[k].r = (k.length * 37 + g * 41 + Math.floor(E.t / 200) * 53) % 100;
        }
    }
  }
console.log(`${lus} textes relus, ${vus.size} hors de propos`);
for (const [t, k] of vus) console.log(k, "|", t);
process.exit(vus.size ? 1 : 0);
