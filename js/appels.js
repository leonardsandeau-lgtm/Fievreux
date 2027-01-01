/* Les mêmes patients pour deux hôpitaux : un appel du SAMU apparaît sur la carte des deux joueurs, au même endroit. Le premier qui accepte reçoit les blessés.
   En vrai, c'est le médecin régulateur du SAMU qui oriente chaque patient vers l'établissement adapté (code de la santé publique, R. 6311-2). Ici, le jeu en fait une course. */
import { PAT } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as TR from "./trio.js";
export const PAS = 14,
  DUREE = 6,
  DEBUT = 28;
const GENRES = [
  ["Accident de trottinette", ["fracture", "bobo"]],
  ["Chute dans un escalier", ["chute", "radio"]],
  ["Collision sur le quai", ["fracture", "radio", "bobo"]],
  ["Forte fièvre dans une maison de retraite", ["infection", "infection"]],
  ["Match de football très disputé", ["fracture", "radio", "bobo"]],
  ["Marché : un auvent est tombé", ["radio", "chute", "bobo"]],
];
let O = null;
export const relie = (o) => (O = o);
const D = (E) => E.duo;
/* l'appel numéro n, identique sur les deux ordinateurs */
export const appel = (E, n) => {
  const r = (s) => V.de1(E, "sa" + s + n),
    g = GENRES[Math.floor(r("g") * GENRES.length)];
  return { n, t: n * PAS + r("t") * (PAS - DUREE - 1), x: 0.12 + r("x") * 0.76, nom: g[0], K: g[1] };
};
export function encours(E) {
  if (!E.mid || E.t < DEBUT) return null;
  const a = appel(E, Math.floor(E.t / PAS));
  return E.t >= a.t && E.t < a.t + DUREE && !D(E).sa?.[a.n]?.v ? a : null;
}
export const demande = (E) => {
  const a = encours(E),
    c = a && D(E).sa?.[a.n];
  return c?.o == "m";
};
const arrivent = (E, n) => {
  const a = appel(E, n);
  for (const k of a.K) M.arrive(E, PAT[k] ? k : "bobo", "amb");
  return a;
};
export function accepte(E) {
  const a = encours(E),
    d = D(E);
  if (!a || d.sa?.[a.n]) return 0;
  (d.sa ??= {})[a.n] = { o: "m", v: 0, t: E.t };
  O.tous(E, { k: "sa", n: a.n, t: E.t });
  for (const k in d.sa) if (k < a.n - 4) delete d.sa[k];
  return 1;
}
const gagne = (E, n) => {
  const d = D(E),
    a = arrivent(E, n);
  d.sa[n] = { o: "m", v: 1 };
  V.conf(E, "usa", 0.8);
  d.saM = (d.saM || 0) + 1;
  O.dit(E, `${a.nom} : le SAMU vous envoie ${a.K.length} patients.`);
  E.ev.push(["duo", "appel"]);
};
export const RECU = {
  sa(E, m) {
    const d = D(E),
      c = (d.sa ??= {})[m.n];
    let g = 1;
    if (c?.o == "m") {
      if (c.v || c.t < m.t || (c.t == m.t && V.de1(E, "eg" + m.n) < 0.5 == !!d.hote)) g = 0;
    }
    if (g) {
      d.sa[m.n] = { o: "l", v: 1 };
      d.saL = (d.saL || 0) + 1;
      if (!(E.tri && c?.o == "l"))
        O.dit(
          E,
          `${appel(E, m.n).nom} : ${d.lui} a répondu ${c?.o == "m" ? "juste avant vous" : "le premier"} au SAMU.`,
        );
      E.ev.push(["duo", "appel"]);
    }
    O.envoi(E, { k: "saok", n: m.n, g });
  },
  saok(E, m) {
    const c = D(E).sa?.[m.n];
    if (c?.o != "m" || c.v) return;
    if (!m.g) return;
    /* à trois, il faut l'accord des deux autres */ if (E.tri) {
      c.ok |= 1 << E.tri.f;
      if (c.ok != 3) return;
    }
    gagne(E, m.n);
  },
};
/* personne n'a répondu : le SAMU choisit, chacun son tour au hasard */
export function passe(E) {
  if (!E.mid) return;
  const d = D(E),
    n = Math.floor(E.t / PAS);
  for (const k of [n - 1, n]) {
    if (k < 0) continue;
    const a = appel(E, k);
    if (a.t < DEBUT || E.t < a.t + DUREE + 1 || d.sa?.[k] || E.t > a.t + DUREE + 3) continue;
    (d.sa ??= {})[k] = { o: "s", v: 1 };
    if (E.tri ? Math.floor(V.de1(E, "sah" + k) * 3) == E.tri.moi : V.de1(E, "sah" + k) < 0.5 == !!d.hote) {
      arrivent(E, k);
      O.dit(E, `${a.nom} : personne n'a répondu, le SAMU vous envoie ${a.K.length} patients.`);
    }
  }
}
