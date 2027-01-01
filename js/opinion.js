/* Les cinq quartiers de la ville et l'opinion qu'ils ont de chaque hôpital (E.duo.q). Ce qui la fait bouger est dans mairie.js. */
import * as TR from "./trio.js";

const D = (E) => E.duo || E.riv;
/* w : ce que le quartier regarde, et combien cela pèse. Chaque raison compare les deux hôpitaux tels qu'ils sont */
export const QUARTIERS = {
  port: {
    t: "Le port",
    x: "6 % de patients en plus",
    el: "Armelle Quillivic, patronne pêcheuse",
    c: "#23479a",
    m: [
      ["vague", 1.06],
      ["prog", 1.06],
    ],
    w: { at: 22, ima: 12, eff: 12, gre: 8, mai: 8 },
  },
  vieille: {
    t: "La vieille ville",
    x: "Confiance des habitants +4",
    el: "Honoré Pinsec, notaire à la retraite",
    c: "#8f1f19",
    m: [["usa", 4]],
    w: { age: 22, tr: 12, usa: 10, mai: 10, eco: 6 },
  },
  campus: {
    t: "Le campus",
    x: "12 % de candidats en plus",
    el: "Zélie Marchetti, étudiante en droit",
    c: "#197754",
    m: [["rec", 1.12]],
    w: { soi: 18, des: 14, med: 10, eco: 14, mai: 4 },
  },
  halles: {
    t: "Les halles",
    x: "200 000 € par an",
    el: "Bastien Lardon, charcutier",
    c: "#b9560f",
    m: [["dot", 200]],
    w: { eff: 20, ma: 14, des: 10, gre: 10, mai: 6 },
  },
  hauts: {
    t: "Les hauts de la ville",
    x: "Fatigue −3, l'air y est bon",
    el: "Marguerite d'Aubrac, qui signe tout",
    c: "#6a3f9c",
    m: [["fat", -3]],
    w: { mat: 20, qua: 14, mor: 8, eco: 14, mai: 4 },
  },
};
export const Q = (E) => (D(E).q ??= Object.fromEntries(Object.keys(QUARTIERS).map((k) => [k, 0])));

const lui = (E) => D(E).R?.q || {};
/* à trois : l'avance du premier sur le deuxième, positive s'il s'agit du joueur. Un quartier que deux rivaux se disputent n'est à personne */
export const tete = (E, k) => {
  const L = TR.rangs(E, (p) => (p == E.tri.moi ? Q(E)[k] || 0 : E.tri.L[TR.lienDe(E, p)].R?.q?.[k] || 0));
  return { p: L[0], e: L[0].v - L[1].v };
};
export const diff = (E, k) => {
  if (E.tri) {
    const { p, e } = tete(E, k);
    return p.l < 0 ? e : -e;
  }
  return (Q(E)[k] || 0) - (lui(E)[k] || 0);
};

export const SEUIL = 8;

export const tenus = (E, s = 1) => Object.keys(QUARTIERS).filter((k) => diff(E, k) * s >= SEUIL);
