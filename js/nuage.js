/* Le nuage : il traverse l'île poussé par le vent, case par case, et le vent tourne une fois, annoncé un tour d'avance. Un rideau d'eau arrête ce qui le touche ; des fenêtres fermées protègent deux tours ; la centrale de ventilation fait vivre les salles de confinement.
   Le trajet est calculé, donc l'aperçu est exact. Largeur, vitesse et durées : réglages du jeu. Aucun dessin ici. */
import { SERV } from "./donnees.js";
import {
  melange,
  voisins,
  xz,
  rang,
  bat,
  services,
  somme,
  grille,
  parEquipe,
  nomB as nomS,
  liste,
  plur,
  note,
  souffre,
  offre,
  sacrifie,
  ose,
  perte,
  danger,
  ecart,
} from "./cases.js";
export { xz, rang };
export const NT = 5;
export const AIR = 1e9;
const LIVRE = [5, 4, 4],
  DIR = { est: [-1, 0], ouest: [1, 0], nord: [0, 1], sud: [0, -1] },
  VERS = { est: "de l'est", ouest: "de l'ouest", nord: "du nord", sud: "du sud" };
const nomB = (E, id) => (id == AIR ? "Ventilation" : nomS(E, id));
export function cree(E, de, D, guide, _k, it = 0) {
  const s0 = Math.floor(de("nuage") * 1e6),
    pm = services(E),
    tot = somme(pm) || 1,
    G = grille(E);
  if (Object.keys(pm).length < 2) return { pm: {} };
  let meil = null;
  for (let v = 0; v < 12; v++) {
    const r = melange(s0 + v * 7919),
      C = ["est", "ouest", "nord", "sud"].sort(() => r() - 0.5),
      c2 = C.slice(1).find((c) => (DIR[c][0] == 0) != (DIR[C[0]][0] == 0)),
      V = voisins(G),
      L = G.bt.map((b, i) => i).filter((i) => !G.bt[i] && V[i].some((k) => G.bt[k] > 0)),
      j = {
        ...G,
        bt: [...G.bt],
        pm,
        ve: [C[0], C[0], c2, c2, c2],
        ce: [(0.25 + r() * 0.5) * 100, (0.25 + r() * 0.5) * 100].map(Math.round),
        la: Math.round((G.w * (0.34 + it * 0.05) * Math.min(1.25, D)) / 2),
        gr: Math.floor(r() * 1e6),
        nu: [],
        ri: {},
        nf: [],
        st: LIVRE[it],
        it,
        por: {},
        et: {},
        exp: [],
        pe: L[(r() * L.length) | 0] ?? -1,
        tr: parEquipe(tot),
        eq: 1,
        fa: 0,
        pr: 0,
        nc: 0,
        ma: 0,
        gd: guide ? 1 : 0,
        t: 0,
        per: 0,
        to: tot,
      };
    if (j.pe >= 0) j.bt[j.pe] = AIR;
    j.rien = bilan(j, NT) / tot;
    let w = j;
    while (w.t < NT) {
      w = copie(w);
      robot(E, w, 2);
      w = avance(w).j;
    }
    j.mi = w.per / tot;
    const q =
      Math.max(0, 0.6 - j.rien) * 2 + Math.max(0, j.mi - 0.18) * 2 + (guide && !touches(j).length ? 2 : 0) + perte(j);
    if (!meil || q < meil[0]) meil = [q, j];
    if (q < 0.02) break;
  }
  return meil[1];
}
export const copie = (j) => ({
  ...j,
  nu: [...j.nu],
  ri: { ...j.ri },
  nf: [...j.nf],
  por: { ...j.por },
  et: { ...j.et },
  exp: [...j.exp],
});
const PAS = 4,
  ASPIRE = 4;
const bruit = (j, a, b) => {
  const s = Math.sin(a * 12.9898 + b * 78.233 + j.gr) * 43758.5453;
  return s - Math.floor(s);
};
/* le nuage du tour : ce qu'il traverse, et où il finit. Il entre par un bord tant que l'incendie dure */
export function souffle(j) {
  const [dx, dz] = DIR[j.ve[j.t]] || [0, 1],
    vu = new Set(j.nu),
    arr = new Set(),
    larg = dx ? j.h : j.w,
    ce = (j.ce[j.ve[j.t] == j.ve[0] ? 0 : 1] / 100) * larg;
  let nu = new Set(j.nu);
  /* un service sacrifié aspire la fumée autour de lui */
  const C = j.as ? j.bt.map((b, i) => i).filter((i) => j.bt[i] == j.xt.b) : [],
    pris = (i) => C.some((k) => ecart(j, i, k) <= ASPIRE);
  for (let s = 0; s < PAS; s++) {
    const n = new Set();
    for (const i of nu) {
      const x = (i % j.w) + dx,
        z = ((i / j.w) | 0) + dz;
      if (x < 0 || z < 0 || x >= j.w || z >= j.h) continue;
      const k = z * j.w + x;
      if (j.ri[k]) arr.add(k);
      else n.add(k);
      /* il s'effiloche sur les côtés */
      if (s == 1 && bruit(j, k, j.t) > 0.72) {
        const a = x + Math.abs(dz),
          b = z + Math.abs(dx);
        if (a < j.w && b < j.h && !j.ri[b * j.w + a]) n.add(b * j.w + a);
      }
    }
    if (j.t < NT - 1)
      for (let u = 0; u < larg; u++)
        if (Math.abs(u - ce) <= j.la + (bruit(j, u, s + j.t * 7) - 0.5) * 1.6) {
          const x = dx ? (dx > 0 ? 0 : j.w - 1) : u,
            z = dx ? u : dz > 0 ? 0 : j.h - 1,
            k = z * j.w + x;
          if (j.ri[k]) arr.add(k);
          else n.add(k);
        }
    nu = C.length ? new Set([...n].filter((k) => !pris(k))) : n;
    for (const k of nu) vu.add(k);
  }
  return { nu: [...nu], vu: [...vu], arr: [...arr] };
}
const ferme = (j, id) => j.por[id] > 0;
export const touches = (j, vu = souffle(j).vu) => {
  const L = new Set();
  for (const i of vu) {
    const id = j.bt[i];
    if (id > 0 && !j.exp.includes(id) && !ferme(j, id) && (id == AIR || j.pm[id])) L.add(id);
  }
  return [...L];
};
export const reste = (j, id) => Math.max(0, (j.pm[id] || 0) - (j.et[id] || 0));
export function avance(j) {
  const r = souffle(j),
    T = touches(j, r.vu),
    k = copie(j);
  k.nu = r.nu;
  k.exp.push(...T);
  for (const id of T) k.per += reste(j, id);
  let som = 0;
  const nuit = T.includes(AIR) ? 1 : 0;
  if (nuit || j.nc)
    for (const b in k.et) {
      if (!k.et[b] || (!nuit && !T.includes(+b))) continue;
      som += k.et[b];
      k.pm = { ...k.pm, [b]: k.pm[b] - k.et[b] };
      k.et[b] = 0;
    }
  k.per += som;
  if (nuit) k.nc = 1;
  for (const b in k.por) if (--k.por[b] <= 0) delete k.por[b];
  for (const i in k.ri) if (--k.ri[i] <= 0) delete k.ri[i];
  k.st += LIVRE[k.it] - k.nf.length + (k.ma == 1 ? 5 : 0);
  if (k.ma) k.ma = 2;
  k.nf = [];
  k.fa = 0;
  if (k.as) k.as--;
  k.t++;
  if (k.pr == 1) {
    k.pr = 2;
    k.eq++;
  }
  return { j: k, r, T, som };
}
export function bilan(j, n) {
  let k = j;
  for (let i = 0; i < n && k.t < NT; i++) k = avance(k).j;
  return k.per;
}
export const rideaux = (j) => Math.max(0, j.st - j.nf.length);
export const equipes = (j) => Math.max(0, j.eq - j.fa);
export function pose(j, i) {
  if (j.nf.includes(i)) {
    j.nf = j.nf.filter((k) => k != i);
    delete j.ri[i];
    return 1;
  }
  if (rideaux(j) < 1 || i < 0 || j.bt[i] || j.ri[i]) return 0;
  j.ri[i] = 2;
  j.nf.push(i);
  return 1;
}
export function manque(E, j, k, id) {
  if (k == "blanc") return j.pr ? "Déclenché" : "";
  if (equipes(j) < 1) return j.eq > 1 ? "Équipes déjà prises" : "Équipe déjà prise";
  if (k == "ferme") return j.exp.includes(id) ? "Déjà dans la fumée" : ferme(j, id) ? "Déjà fermé" : "";
  if (k == "extreme") return j.exp.includes(id) ? "Déjà dans la fumée" : j.nc ? "Plus de ventilation" : "";
  if (k == "abri") return j.nc ? "Plus de ventilation" : reste(j, id) ? "" : "Tous à l'abri";
  if (k == "ville") return j.ma ? "Déjà appelés" : "";
  return "";
}
export function decide(E, j, k, p) {
  if (manque(E, j, k, p)) return 0;
  if (k == "extreme") {
    sacrifie(j, p, Math.ceil(reste(j, p) / 2));
    j.exp.push(p);
    j.as = 2;
  } else if (k == "ferme") j.por[p] = 2;
  else if (k == "abri") j.et[p] = (j.et[p] || 0) + Math.min(j.tr, reste(j, p));
  else if (k == "ville") j.ma = 1;
  else if (k == "blanc") {
    j.pr = 1;
    return 1;
  } else return 0;
  j.fa++;
  return 1;
}
const prix = (j, n) => {
  let k = j,
    s = 0;
  for (let i = 0; i < n && k.t < NT; i++) {
    const a = avance(k);
    s += (a.j.per - k.per) * (1 - i * 0.25);
    k = a.j;
  }
  return s;
};
export function robot(E, j, n) {
  if (n < 1) return;
  const H = n + 1;
  if (n > 1 && !j.t && E.argent > 200) decide(E, j, "blanc");
  if (n > 1) ose(E, j, Object.keys(j.pm).map(Number), { copie, decide }, (w) => prix(w, 3));
  for (let u = equipes(j); u > 0; u--) {
    let m = [prix(j, H) - 0.5, null];
    for (const k of ["ferme", "abri"])
      for (const id of [...Object.keys(j.pm).map(Number), ...(k == "ferme" && n > 1 ? [AIR] : [])]) {
        const w = copie(j);
        if (!decide(E, w, k, id)) continue;
        const v = prix(w, H);
        if (v < m[0]) m = [v, k, id];
      }
    if (!m[1]) break;
    decide(E, j, m[1], m[2]);
  }
  /* un rideau ne sert que juste devant un service : on regarde les cases d'où vient le vent */
  while (rideaux(j)) {
    const [dx, dz] = DIR[j.ve[j.t]] || [0, 1],
      vu = souffle(j).vu,
      V = new Set(vu),
      T = touches(j, vu);
    let m = [prix(j, 2) - 0.5, null];
    for (const id of T) {
      const L = [];
      j.bt.forEach((b, i) => {
        if (b != id) return;
        const k = rang(j, j.x0 + (i % j.w) - dx, j.z0 + ((i / j.w) | 0) - dz);
        if (k >= 0 && V.has(i) && V.has(k) && !j.bt[k] && !j.ri[k]) L.push(k);
      });
      if (!L.length || L.length > rideaux(j)) continue;
      const w = copie(j);
      for (const i of L) pose(w, i);
      const v = prix(w, 2);
      if (v < m[0]) m = [v, L];
    }
    if (!m[1]) break;
    for (const i of m[1]) pose(j, i);
  }
}
export function tour(E, c, x) {
  const j = c.cr,
    { j: k, r, T, som } = avance(j),
    L = [];
  for (const id of T) {
    const b = bat(E, id),
      n = reste(j, id);
    if (!b) continue;
    c.hr += n ? 1 : 0;
    souffre(E, id, n);
    b.fat = Math.min(96, (b.fat || 0) + 6);
    x.paye(15);
    if (n) L.push(`La fumée est entrée : ${SERV[b.k].nom}, ${plur(n, "patient")} toussent.`);
  }
  if (T.includes(AIR)) {
    x.paye(30);
    L.unshift(`La ventilation aspire la fumée${som ? ` : ${som} patients confinés en danger` : ", et s'arrête"}.`);
  }
  c.cr = k;
  return { r, T, L, mou: k.per - j.per, d: 2.6 };
}
export const total = (j) => j.to;
export const noteF = (j) => note(j.per / j.to);
export const etats = (j, S) => {
  const T = touches(j);
  for (const s of S) {
    s.off = 0;
    s.v = j.exp.includes(s.b) ? 100 : T.includes(s.b) ? 60 : 10;
  }
};
export const phrase = (j) =>
  `${j.to - j.per} patients sur ${j.to} n'ont pas respiré la fumée. Sans rien faire, il y en aurait eu ${Math.round(j.to * (1 - j.rien))}.`;
export const conseil = (j) =>
  j.per
    ? "Le vent qui tourne est annoncé un tour d'avance : c'est le moment de protéger l'autre côté de l'île. Des fenêtres fermées ne tiennent que deux tours."
    : "Vous avez fermé au bon moment, du bon côté.";
export const VU = {
  but: "Protégez les patients de la fumée",
  joue: "Le vent pousse la fumée",
  fin: "Dernier tour",
  rien: "Personne n'a respiré la fumée.",
  zone: [],
  libres: ["ville"],
  act: {
    ferme: {
      t: "Fermer les fenêtres",
      s: "1 équipe, 2 tours",
      dit: (E, j, w) => {
        const n = touches(j).length - touches(w).length;
        return `La fumée n'entre pas pendant deux tours.${n > 0 ? "" : " Elle n'arrive pas ici à ce tour."}`;
      },
    },
    abri: {
      t: "Confiner au centre",
      s: "1 équipe",
      dit: (E, j, w, id) => {
        const n = reste(j, id) - reste(w, id),
          r = reste(w, id);
        return `${plur(n, "patient")} dans une salle sans fenêtre${r ? `, ${r} restent exposés` : ""}. Il leur faut la ventilation.`;
      },
    },
    extreme: {
      t: "Y aspirer la fumée",
      s: "1 équipe, sans retour",
      dit: (E, j, w) =>
        `Sa ventilation tourne à l'envers : pendant deux tours, il prend la fumée à ${ASPIRE} cases autour de lui. ${danger(w.xt.n)}`,
    },
    ville: {
      t: "Appeler les pompiers",
      s: "1 équipe, 5 rideaux de plus",
      dit: () => "Les pompiers apportent cinq rideaux d'eau de plus au prochain tour. Un seul appel.",
    },
  },
  lieuEn: (j, i) => (j.bt[i] == AIR || j.pm[j.bt[i]] ? j.bt[i] : 0),
  surLieu: (E, j, id) => (j.exp.includes(id) ? [] : id == AIR ? ["ferme"] : offre(j, ["ferme", "abri"])),
  touche: (E, j, i) => pose(j, i),
  moyens: (E, j) => {
    const n = rideaux(j),
      e = equipes(j),
      v = j.ve[j.t + 1];
    return [
      [
        "rideau",
        n ? `${n} rideau${n > 1 ? "x" : ""} d'eau` : "Rideaux posés",
        n > 0,
        `${LIVRE[j.it]} rideaux d'eau de plus à chaque tour. Touchez une case libre pour en poser un. Il arrête la fumée qui le touche, pendant deux tours.`,
      ],
      [
        "vent",
        `Vent ${VERS[j.ve[j.t]] || "faible"}`,
        true,
        v && v != j.ve[j.t]
          ? `Au prochain tour, le vent viendra ${VERS[v]}.`
          : "Le vent ne change pas au prochain tour.",
      ],
      [
        "equipe",
        e ? `${plur(e, "équipe")} libre${e > 1 ? "s" : ""}` : j.eq > 1 ? "Équipes prises" : "Équipe prise",
        e > 0,
        `Une équipe ferme toutes les fenêtres d'un service, ou confine ${j.tr} patients.`,
      ],
    ];
  },
  lieu: (E, j, id) =>
    id == AIR
      ? "Sans la ventilation, les patients confinés sont en danger."
      : `${nomB(E, id)} : ${reste(j, id)} patients exposés${j.et[id] ? `, ${j.et[id]} confinés` : ""}.`,
  lieux(E, j, w) {
    const T = touches(w),
      f = (id, n) =>
        w.exp.includes(id)
          ? ["Dans la fumée", "k"]
          : ferme(w, id)
            ? [`Fermé, ${plur(w.por[id], "tour")}`, "v"]
            : T.includes(id)
              ? ["La fumée arrive", "r"]
              : n === 0
                ? ["Tous confinés", "v"]
                : ["", ""];
    const L = Object.keys(j.pm).map((k) => [+k, nomB(E, +k), reste(w, +k), ...f(+k, reste(w, +k))]);
    if (j.pe >= 0) {
      const [a, b] = f(AIR);
      L.push([AIR, "Ventilation", 0, a, b || "j", j.pe]);
    }
    return L;
  },
  dit(E, j, w) {
    const T = touches(w),
      P = T.filter((k) => reste(w, k)).sort((a, b) => reste(w, b) - reste(w, a)),
      v = j.ve[j.t + 1],
      f = v && v != j.ve[j.t] ? ` Au prochain tour, le vent viendra ${VERS[v]}.` : "";
    if (T.includes(AIR) && Object.values(w.et).some((n) => n))
      return ["La fumée va entrer dans la ventilation : les patients confinés seront en danger." + f, "r"];
    if (P.length) return [`La fumée va atteindre : ${liste(P.slice(0, 3).map((k) => nomB(E, k)))}.${f}`, "r"];
    return ["La fumée n'entre nulle part à ce tour." + f, f ? "" : "v"];
  },
  guide(E, j) {
    if (!j.gd || j.t) return null;
    if (j.fa) return { tour: 1, m: "Ces patients sont protégés pour deux tours. Passez au tour suivant." };
    const id = touches(j)
      .filter((k) => j.pm[k])
      .sort((a, b) => j.pm[b] - j.pm[a])[0];
    return id
      ? { bat: id, act: "ferme", q: "Fermez d'abord ses fenêtres", m: `La fumée arrive. Touchez : ${nomB(E, id)}.` }
      : null;
  },
  montre: (E, j, w) => {
    const r = souffle(w),
      n = w.t + 1 < NT && w.ve[w.t + 1] != w.ve[w.t] ? avance(w).j : null,
      dej = new Set(j.nu);
    return {
      K: [
        ...r.vu.filter((i) => !dej.has(i) && w.bt[i] >= 0).map((i) => [i, "#d9a79a"]),
        ...(n
          ? souffle({ ...n, nu: [] })
              .vu.filter((i) => !r.vu.includes(i) && w.bt[i] == 0)
              .map((i) => [i, "#c22d25"])
          : []),
      ],
      O: Object.keys(w.ri).map((i) => [+i, "rideau"]),
      H: [],
      N: w.nu,
      V: DIR[w.ve[w.t]],
    };
  },
  anime: (r) => r.nu,
};
