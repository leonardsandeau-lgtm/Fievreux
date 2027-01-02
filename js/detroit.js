/* Le pont est fermé : tout arrive par la mer. Sept couloirs devant la rive nord, trois barques par tour, deux caisses par mer calme, une par mer agitée, aucune sous le grain. Les grains se déplacent comme annoncé.
   Une caisse débarquée loin de son service arrive un tour plus tard. Aucun hasard pendant le tour : l'aperçu est exact. Règles écrites et mesurées dans le fil du comparatif (« Pont coupé »), adaptées à l'île réelle. Nombres : réglages du jeu. Aucun dessin ici. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import {
  melange,
  xz,
  rang,
  services,
  grille,
  bat,
  nomB,
  liste,
  plur,
  note,
  souffre,
  offre,
  sacrifie,
  ose,
  danger,
  perte,
} from "./cases.js";
export { xz, rang };
export const NT = 5;
const NC = 7,
  MER = 6,
  COUL = 3e9;
/* ce qui traverse : le produit, sa couleur, et les patients en danger pour une caisse qui manque */
export const PRO = [
  { n: "oxygène", t: "Oxygène", c: "#2f6fd0", g: 4 },
  { n: "sang", t: "Sang", c: "#c22d25", g: 3 },
  { n: "repas", t: "Repas", c: "#f0b91e", g: 1 },
];
const POUR = [
    ["rea", "urg", "med"],
    ["bloc", "chir", "mat", "urg"],
    ["ger", "smr", "med", "psy"],
  ],
  ECO = [
    ["Regrouper les patients", "Les lits sont rapprochés"],
    ["Reporter des opérations", "Les opérations non urgentes attendent"],
    ["Servir des repas froids", "Le stock de secours sert ce soir"],
  ],
  NIV = [
    { b: [[3, 2, 2], [3, 2, 2], [4, 2, 2], [4, 3, 2], [3, 2, 2]], r: [3, 2, 3], q: 1 }, // prettier-ignore
    { b: [[3, 2, 2], [3, 2, 3], [4, 2, 2], [4, 3, 2], [3, 2, 3]], r: [2, 2, 2], q: 2 }, // prettier-ignore
    { b: [[3, 2, 2], [4, 3, 3], [5, 3, 3], [5, 4, 3], [4, 3, 3]], r: [2, 2, 2], q: 2 }, // prettier-ignore
  ],
  GUIDE = { b: [[2, 0, 1], [2, 1, 1], [2, 2, 2], [3, 1, 2], [2, 1, 2]], r: [1, 2, 3], q: 1 }, // prettier-ignore
  FERME = [13, 11, 4];
const actif = (E, k) => E.bats.find((b) => b.k == k && b.ok && !b.som && M.actif(E, b));
/* les couloirs, d'ouest en est, devant la rive nord : la seule où la mer est libre jusqu'au large */
function couloirs(E) {
  const n = E.ile.x1 - E.ile.x0 + 1;
  return Array.from({ length: NC }, (_, i) => {
    const a = Math.round((i * n) / NC);
    return [E.ile.x0 + a, Math.round(((i + 1) * n) / NC) - a];
  });
}
export function cree(E, de, D, guide, _k, it = 0) {
  const tous = services(E),
    pris = [],
    sv = POUR.map((L) => {
      const b = L.map((k) => actif(E, k)).find((b) => b && !pris.includes(b.id));
      if (b) pris.push(b.id);
      return b;
    });
  if (sv.some((b) => !b)) return { pm: {} };
  const C = couloirs(E),
    G = grille(E, MER),
    s0 = Math.floor(de("detroit") * 1e6),
    N = guide ? GUIDE : NIV[it],
    /* le stock construit avant la tempête : logistique, et pharmacie ou laboratoire */
    st = (actif(E, "log") ? 1 : 0) + (actif(E, "pha") ? 1 : 0);
  let meil = null;
  for (let v = 0; v < 10; v++) {
    const r = melange(s0 + v * 7919),
      j = {
        ...G,
        pm: Object.fromEntries(sv.map((b) => [b.id, tous[b.id] || 6])),
        sv: sv.map((b) => [b.id, b.x + SERV[b.k].t / 2]),
        co: C,
        be: N.b.map((L) =>
          L.map((n, k) => (!guide && k && r() < 0.2 ? n + (r() < 0.5 ? 1 : -1) : n)).map((n) => Math.max(0, n)),
        ),
        res: N.r.map((n) => n + st),
        arr: [0, 0, 0],
        ba: [],
        nb: 3,
        gr: Array.from({ length: N.q }, (_, k) => ({
          x: guide ? 5 : Math.floor(r() * NC),
          v: guide ? -1 : r() < 0.5 ? 1 : -1,
          l: it == 2 && !k ? 2 : 1,
        })),
        us: {},
        cor: -1,
        vol: -1,
        he: E.heli && E.t >= E.heli ? 1 : 0,
        it,
        eq: 1,
        fa: 0,
        pr: 0,
        gd: guide ? 1 : 0,
        t: 0,
        per: 0,
      };
    j.to = j.be.reduce((s, L) => s + L.reduce((a, n, k) => a + n * PRO[k].g, 0), 0);
    j.rien = bilan(j, NT) / j.to;
    let w = j;
    while (w.t < NT) {
      w = copie(w);
      robot(E, w, 2);
      w = avance(w).j;
    }
    j.mi = w.per / j.to;
    const q = Math.max(0, 0.6 - j.rien) * 2 + Math.max(0, j.mi - 0.16) * 2 + perte(j);
    if (!meil || q < meil[0]) meil = [q, j];
    if (q < 0.02) break;
  }
  return meil[1];
}
export const copie = (j) => ({
  ...j,
  res: [...j.res],
  arr: [...j.arr],
  ba: j.ba.map((b) => [b[0], [...b[1]]]),
  us: { ...j.us },
});
/* un grain avance d'un couloir par tour et rebondit sur la côte */
const ou = (G, t) => {
  let { x, v } = G;
  for (let i = 0; i < t; i++) {
    if (x + v < 0 || x + v >= NC) v = -v;
    x += v;
  }
  return x;
};
/* pour chaque couloir : 2 calme, 1 agité, 0 sous le grain */
export const mer = (j, t = j.t) => {
  const m = Array(NC).fill(2);
  for (const G of j.gr) {
    const x = ou(G, t);
    for (let i = 0; i < NC; i++) {
      const d = Math.abs(i - x);
      if (d < G.l) m[i] = 0;
      else if (d < G.l + 1) m[i] = Math.min(m[i], 1);
    }
  }
  if (j.cor >= 0) m[j.cor] = 2;
  return m;
};
const clos = (j, k) => j.xt?.b == j.sv[k][0];
const besoin = (j, t = j.t) =>
  (j.be[t] || [0, 0, 0]).map((b, k) => (clos(j, k) ? 0 : Math.max(0, b - (j.us["eco" + k] === t ? 2 : 0))));
/* on débarque en face du service, ou dans le couloir voisin */
const direct = (j, l, k) => {
  const d = (i) => Math.abs(j.co[i][0] + j.co[i][1] / 2 - j.sv[k][1]),
    L = j.co.map((_, i) => i).sort((a, b) => d(a) - d(b));
  return j.us.port === j.t || L.slice(0, 3).includes(l);
};
export const libre = (j) => Math.max(0, j.nb + (j.us.pech < j.t ? 2 : 0) - j.ba.length);
export function prevoit(j) {
  const ici = [...j.arr],
    ap = [0, 0, 0];
  for (const [l, q] of j.ba) for (const k of q) direct(j, l, k) ? ici[k]++ : ap[k]++;
  if (j.vol >= 0) ici[j.vol] += 3;
  const B = besoin(j),
    s = j.res.map((r, k) => r + ici[k] - B[k]),
    co = s.map((r) => Math.max(0, -r));
  return { ici, ap, B, res: s.map((r) => Math.max(0, r)), co, d: co.reduce((t, n, k) => t + n * PRO[k].g, 0) };
}
export function avance(j) {
  const p = prevoit(j),
    k = copie(j);
  k.res = p.res;
  k.arr = p.ap;
  k.per += p.d + (j.vg || 0);
  k.ba = [];
  k.vol = -1;
  k.vg = 0;
  k.fa = 0;
  k.t++;
  if (k.pr == 1) {
    k.pr = 2;
    k.eq++;
  }
  return { j: k, r: p, T: j.sv.filter((_, i) => p.co[i]).map((s) => s[0]) };
}
export function bilan(j, n) {
  let k = j;
  for (let i = 0; i < n && k.t < NT; i++) k = avance(k).j;
  return k.per;
}
export const equipes = (j) => Math.max(0, j.eq - j.fa);
const quel = (j, id) => j.sv.findIndex((s) => s[0] == id);
export function manque(E, j, k, id) {
  if (k == "blanc") return j.pr ? "Déclenché" : "";
  if (/^ch\d/.test(k)) {
    const l = id - COUL,
      b = j.ba.find((b) => b[0] == l),
      m = mer(j)[l];
    return !m
      ? "Aucune barque sous le grain"
      : b
        ? b[1].length >= m
          ? "Barque pleine"
          : ""
        : libre(j)
          ? ""
          : "Plus de barque à ce tour";
  }
  if (k == "vide") return "";
  if (equipes(j) < 1) return j.eq > 1 ? "Équipes déjà prises" : "Équipe déjà prise";
  if (k == "extreme") return clos(j, quel(j, id)) ? "Déjà fermé" : "";
  if (k == "eco") return "eco" + quel(j, id) in j.us ? "Déjà fait" : "";
  if (k != "port" && k in j.us) return "Déjà fait";
  if (k == "port" && j.us.port === j.t) return "C'est déjà demandé";
  if (k == "heli")
    return !j.he ? "Héliport à construire" : j.t < 2 ? "Accalmie au tour 3" : j.t > 2 ? "Plus d'accalmie" : "";
  return "";
}
export function decide(E, j, k, p) {
  if (manque(E, j, k, p)) return 0;
  if (/^ch\d/.test(k)) {
    const l = p - COUL;
    let b = j.ba.find((b) => b[0] == l);
    if (!b) j.ba.push((b = [l, []]));
    b[1].push(+k[2]);
    return 1;
  }
  if (k == "vide") {
    j.ba = j.ba.filter((b) => b[0] != p - COUL);
    return 1;
  }
  if (k == "blanc") {
    j.pr = 1;
    return 1;
  }
  if (k == "extreme") {
    const q = quel(j, p);
    if (q < 0) return 0;
    sacrifie(j, p, FERME[q]);
  } else if (k == "eco") j.us["eco" + quel(j, p)] = j.t;
  else if (k == "corde") {
    const l = surMer(j, p);
    if (l < 0) return 0;
    j.cor = l;
    j.us.corde = j.t;
  } else if (k == "heli") {
    j.vol = quel(j, p);
    if (j.vol < 0) return 0;
    j.us.heli = j.t;
  } else if (k == "port" || k == "pech") j.us[k] = j.t;
  else return 0;
  j.fa++;
  return 1;
}
/* le couloir d'une case de mer */
const surMer = (j, i) => {
  if (!(i >= 0)) return -1;
  const [x, z] = xz(j, i);
  return z >= j.z0 + MER ? -1 : j.co.findIndex(([a, l]) => x >= a && x < a + l);
};
const caseMer = (j, l, n) => rang(j, j.co[l][0] + ((j.co[l][1] - 1) >> 1), j.z0 + MER - 1 - n);
/* ce que coûteront les trois prochains tours sans rien de plus ; une réserve vide inquiète déjà un peu */
const prix = (j, n = 3) => {
  let k = j,
    s = 0;
  for (let i = 0; i < n && k.t < NT; i++) {
    const a = avance(k);
    s += (a.j.per - k.per) * (1 - i * 0.22);
    k = a.j;
  }
  return s;
};
export function robot(E, j, n) {
  if (n < 1) return;
  if (n > 1 && !j.t && E.argent > 200) decide(E, j, "blanc");
  if (n > 1) ose(E, j, j.sv.map((s) => s[0]), { copie, decide }, (w) => prix(w, 5) * 0.45); // prettier-ignore
  const H = n > 1 ? 3 : 1,
    charge = (b) => {
      for (let u = 0; u < 12; u++) {
        let m = [prix(b, H) - 0.05, null];
        for (let l = 0; l < NC; l++)
          for (let k = 0; k < 3; k++) {
            const w = copie(b);
            if (!decide(E, w, "ch" + k, COUL + l)) continue;
            const v = prix(w, H) - (mer(b)[l] > 1 ? 0.02 : 0);
            if (v < m[0]) m = [v, k, l];
          }
        if (m[1] == null) break;
        decide(E, b, "ch" + m[1], COUL + m[2]);
      }
      return b;
    };
  for (let u = equipes(j); u > 0; u--) {
    let m = [prix(charge(copie(j)), H) - 0.3, null];
    const L = [["port"], ...j.sv.map((s) => ["eco", s[0]])];
    if (n > 1) L.push(["pech"], ...j.sv.map((s) => ["heli", s[0]]), ...j.co.map((_, l) => ["corde", caseMer(j, l, 2)]));
    for (const [k, p] of L) {
      const w = copie(j);
      if (!decide(E, w, k, p)) continue;
      const v = prix(charge(w), H) - (k == "pech" && j.t < 2 ? 2 : 0);
      if (v < m[0]) m = [v, k, p];
    }
    if (!m[1]) break;
    decide(E, j, m[1], m[2]);
  }
  charge(j);
}
export function tour(E, c, x) {
  const j = c.cr,
    { j: k, r, T } = avance(j),
    L = [];
  j.sv.forEach(([id], i) => {
    const n = r.co[i],
      b = bat(E, id);
    if (!n || !b) return;
    c.hr++;
    souffre(E, id, n * PRO[i].g);
    x.paye(15);
    b.fat = Math.min(96, (b.fat || 0) + 6);
    L.push(`${SERV[b.k].nom} : il a manqué ${n} ${PRO[i].n}, ${plur(n * PRO[i].g, "patient")} en danger.`);
  });
  if (j.us.eco1 === j.t) E.stopProg = Math.max(E.stopProg || 0, E.t + 3);
  if (j.us.pech === j.t) x.paye(8);
  c.cr = k;
  return { r, T, L, mou: k.per - j.per, d: 2.8 };
}
export const total = (j) => j.to;
export const noteF = (j) => note(j.per / j.to);
export const etats = (j, S) => {
  const p = prevoit(j);
  for (const s of S) {
    const k = quel(j, s.b);
    s.off = j.xt?.b == s.b ? 1 : 0;
    s.v = s.off ? 100 : p.co[k] ? 60 : 10;
  }
};
export const phrase = (j) =>
  `${j.per ? `${plur(j.per, "patient")} en danger` : "Aucun service n'a manqué de rien"}. Sans barque, il y en aurait eu ${Math.round(j.to * j.rien)}.`;
export const conseil = (j) =>
  j.per
    ? "Un stock protège s'il a été rempli avant la tempête, et dans le bon service. Les tours calmes servent à prendre de l'avance."
    : "Vous avez pris de l'avance pendant que la mer le permettait.";
const mots = (L) => liste(L.map((n, k) => (n ? `${n} ${PRO[k].n}` : "")).filter(Boolean));
const ETAT = ["Grain", "1 caisse", "2 caisses"];
export const VU = {
  but: "Aucun service ne doit être à court",
  joue: "Les barques traversent",
  fin: "Dernier tour",
  rien: "Personne n'a manqué de rien.",
  nord: 1,
  zone: ["corde"],
  /* charger une barque se fait d'un toucher, sans validation : tout se reprend avant la fin du tour */
  plein: (j, id) => (j.ba.find((b) => b[0] == id - COUL)?.[1].length || 0) >= mer(j)[id - COUL],
  net: ["ch0", "ch1", "ch2", "vide"],
  libres: ["port", "pech", "corde"],
  act: {
    ch0: { t: PRO[0].t, s: "", c: PRO[0].c, dit: () => "" },
    ch1: { t: PRO[1].t, s: "", c: PRO[1].c, dit: () => "" },
    ch2: { t: PRO[2].t, s: "", c: PRO[2].c, dit: () => "" },
    vide: { t: "Retirer la barque", s: "", dit: () => "" },
    eco: {
      t: "Consommer moins",
      s: "1 équipe",
      dit: (E, j, w, id) => {
        const k = quel(j, id);
        return `${ECO[k][0]} : 2 ${PRO[k].n} de moins à ce tour.`;
      },
    },
    extreme: {
      t: "Fermer ce service",
      s: "1 équipe, sans retour",
      dit: (E, j, w) => `Plus rien à y livrer jusqu'à la fin. Ses patients partent par la mer : ${danger(w.xt.n)}`,
    },
    heli: {
      t: "Livrer par hélicoptère",
      s: "1 équipe, 3 caisses",
      dit: (E, j, w, id) =>
        `Trois caisses de ${PRO[quel(j, id)].n} sur place dès ce tour. L'accalmie ne dure qu'un tour.`,
    },
    port: {
      t: "Former une chaîne",
      s: "1 équipe",
      dit: () => "Des agents portent les caisses : à ce tour, toutes arrivent à temps, quel que soit le couloir.",
    },
    pech: {
      t: "Appeler les pêcheurs",
      s: "1 équipe, 2 barques",
      dit: () => "Deux barques de plus dès le prochain tour, jusqu'à la fin.",
    },
    corde: {
      t: "Tendre une corde",
      s: "1 équipe, un couloir",
      ou: "Touchez le couloir à protéger.",
      non: "Touchez un couloir de mer.",
      dit: () => "Ce couloir reste calme jusqu'à la fin, même sous le grain.",
    },
  },
  lieuEn: (j, i) => {
    const l = surMer(j, i);
    return l >= 0 ? COUL + l : quel(j, j.bt[i]) >= 0 ? j.bt[i] : 0;
  },
  surLieu: (E, j, id) => {
    if (id >= COUL) {
      const l = id - COUL,
        b = j.ba.some((b) => b[0] == l);
      return b ? ["ch0", "ch1", "ch2", "vide"] : ["ch0", "ch1", "ch2"];
    }
    return clos(j, quel(j, id)) ? [] : offre(j, ["eco", "heli"]);
  },
  ancre: (j, i) => (surMer(j, i) >= 0 ? i : -1),
  touche: () => 0,
  moyens: (E, j) => {
    const n = libre(j),
      e = equipes(j);
    return [
      [
        "barque",
        n ? plur(n, "barque") : "Barques parties",
        n > 0,
        "Touchez un couloir de mer, puis choisissez les caisses. Mer calme : deux. Mer agitée : une. Sous le grain : aucune.",
      ],
      [
        "equipe",
        e ? `${plur(e, "équipe")} libre${e > 1 ? "s" : ""}` : j.eq > 1 ? "Équipes prises" : "Équipe prise",
        e > 0,
        "Une équipe fait une chose par tour. Les barques ne l'occupent pas.",
      ],
    ];
  },
  lieu: (E, j, id) => {
    if (id >= COUL) {
      const l = id - COUL,
        m = mer(j)[l],
        b = j.ba.find((b) => b[0] == l);
      if (!m) return "Le grain est sur ce couloir : aucune barque ne passe à ce tour.";
      const loin = b?.[1].filter((k) => !direct(j, l, k)) || [];
      return `${m > 1 ? "Mer calme : deux caisses" : "Mer agitée : une caisse"}. ${loin.length ? "Débarquée loin de son service, une caisse arrivera au tour suivant." : b?.[1].length >= m ? "La barque est pleine." : "Que charge la barque ?"}`;
    }
    const k = quel(j, id),
      p = prevoit(j);
    return `${nomB(E, id)} a besoin de ${p.B[k]} ${PRO[k].n} à ce tour. En stock : ${j.res[k] + j.arr[k]}.`;
  },
  lieux(E, j, w) {
    const p = prevoit(w),
      m = mer(w);
    return [
      ...j.sv.map(([id], k) => {
        const q = p.co[k],
          f = clos(w, k);
        return [
          id,
          nomB(E, id),
          0,
          f
            ? "Fermé"
            : q
              ? `Manque ${q} ${PRO[k].n}`
              : `${PRO[k].t} : reste ${p.res[k]}${p.ap[k] ? `, puis ${p.ap[k]}` : ""}`,
          f ? "k" : q ? "r" : "v",
        ];
      }),
      ...m.map((e, l) => {
        const b = w.ba.find((b) => b[0] == l);
        return [
          COUL + l,
          b ? b[1].map((k) => PRO[k].t).join(", ") : ETAT[e],
          0,
          "",
          b ? "j" : e ? "" : "k",
          caseMer(j, l, MER - 1),
        ];
      }),
    ];
  },
  dit(E, j, w) {
    const p = prevoit(w),
      M1 = mots(p.co);
    if (M1) return [`Ce tour, il manquera ${M1}.${!j.ba.length ? " Touchez un couloir de mer." : ""}`, "r"];
    if (w.t >= NT - 1) return ["Tous les services ont ce qu'il faut.", "v"];
    const a = avance(w).j,
      B = besoin(a).map((n, k) => Math.max(0, n - a.res[k] - a.arr[k]));
    return [`Bon pour ce tour. Au suivant, il faudra encore ${mots(B) || "peu de chose"}.`, "v"];
  },
  guide(E, j) {
    if (!j.gd || j.t > 1) return null;
    if (j.t) {
      const p = prevoit(j);
      if (j.fa || !p.co[0]) return null;
      return {
        bat: j.sv[0][0],
        act: "eco",
        q: "Touchez d'abord le service à court",
        m: `Un service peut aussi consommer moins. Touchez : ${nomB(E, j.sv[0][0])}.`,
      };
    }
    const m = mer(j),
      l = j.ba[0]?.[0] ?? [0, 1, 2, 3, 4, 5, 6].find((l) => m[l] > 1 && direct(j, l, 0)) ?? 0;
    if ((j.ba[0]?.[1].length || 0) >= m[l])
      return { tour: 1, m: "La barque débarquera en face du service. Passez au tour suivant." };
    return {
      bat: COUL + l,
      act: "ch0",
      q: "Chargez d'abord une barque",
      m: j.ba.length
        ? "Encore une caisse d'oxygène."
        : "Le pont est fermé, et l'oxygène va manquer. Touchez le couloir de mer en jaune, puis l'oxygène.",
    };
  },
  montre: (E, j, w, act, pos) => {
    const m = mer(w),
      n = w.t < NT - 1 ? w.gr.map((G) => ou(G, w.t + 1)) : [],
      vise = act == "corde" && pos >= 0 ? surMer(j, pos) : -1;
    return {
      K: w.co.flatMap(([x, l], i) =>
        Array.from({ length: l * MER }, (_, q) => [
          rang(j, x + (q % l), j.z0 + ((q / l) | 0)),
          vise == i || w.cor == i ? "#f0b91e" : ["#1f4560", "#3a7da3", "#8cc8e0"][m[i]],
        ]),
      ),
      O: [],
      H: [],
      B: w.ba.map(([l, q]) => [caseMer(j, l, MER - 1), caseMer(j, l, 0), m[l], q.map((k) => PRO[k].c)]),
      G: w.gr.map((G, i) => {
        const x = ou(G, w.t);
        return [caseMer(j, x, 3), G.l, n.length ? caseMer(j, n[i], 3) : -1];
      }),
      F: w.vol >= 0 ? w.sv[w.vol][0] : 0,
      sel: vise,
    };
  },
};
