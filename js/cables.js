/* Une panne : courant, oxygène, eau, chauffage, climatisation. Chaque service tient quelques tours sur ses réserves ; il faut lui amener une ligne depuis une source, case par case, sans dépasser ce que les sources fournissent.
   Un service raccordé prolonge la ligne vers ses voisins. Puissances, réserves et longueurs : réglages du jeu. Aucun dessin ici. */
import { SERV } from "./donnees.js";
import { aLocal } from "./reseau.js";
import {
  melange,
  voisins,
  xz,
  bati,
  rang,
  bat,
  services,
  somme,
  grille,
  entree,
  ecart,
  marche,
  nomB,
  liste,
  plur,
  note,
  souffre,
  offre,
  sacrifie,
  ose,
  perte,
  danger,
} from "./cases.js";
export { xz, rang };
export const NT = 5;
const TX = {
  courant: {
    but: "Gardez les services éclairés",
    li: "câble",
    so: "Groupe électrogène",
    re: "Batterie",
    vide: "Dans le noir",
    joue: "Les batteries baissent",
    coul: "#f0b91e",
    aide: "ele",
    ic: "cable",
  },
  oxygene: {
    but: "Gardez l'oxygène dans les services",
    li: "tuyau",
    so: "Citerne d'oxygène",
    re: "Bouteilles",
    vide: "Plus d'oxygène",
    joue: "Les bouteilles se vident",
    coul: "#f6f6f3",
    ic: "cable",
  },
  eau: {
    but: "Gardez l'eau dans les services",
    li: "tuyau",
    so: "Citerne d'eau",
    re: "Réserve",
    vide: "Plus d'eau",
    joue: "Les réserves baissent",
    coul: "#3f86b5",
    ic: "cable",
  },
  froid: {
    but: "Gardez les chambres au chaud",
    li: "conduit",
    so: "Chaudière mobile",
    re: "Chaleur",
    vide: "Trop froid",
    joue: "Les chambres refroidissent",
    coul: "#c22d25",
    ic: "cable",
  },
  chaleur: {
    but: "Gardez les chambres au frais",
    li: "conduit",
    so: "Climatiseur mobile",
    re: "Fraîcheur",
    vide: "Trop chaud",
    joue: "La chaleur monte",
    coul: "#a9d0e8",
    ic: "cable",
  },
};
/* ce qui distingue les cinq pannes : une règle chacune, dite au premier tour */
const REGLE = {
  courant: "Au tour 4, le groupe faiblit",
  oxygene: "La citerne perd une unité à chaque tour",
  eau: "Un service raccordé remplit sa réserve : raccordez-les à tour de rôle",
  froid: "Un service chauffé garde au chaud ceux qui le touchent presque",
  chaleur: "À partir du tour 3, les grands services demandent une unité de plus",
};
const tx = (j) => TX[j.k],
  LIGNE = [8, 6, 5],
  VITAL = { rea: 3, bloc: 3, urg: 2, dia: 2, mat: 2 };
export function cree(E, de, D, guide, k = "courant", it = 0) {
  const s0 = Math.floor(de("cables") * 1e6),
    pm = services(E),
    ids = Object.keys(pm).map(Number),
    tot = somme(pm) || 1,
    G = grille(E),
    be = {};
  if (ids.length < 3) return { pm: {} };
  for (const id of ids) be[id] = VITAL[bat(E, id).k] || (pm[id] > 30 ? 2 : 1);
  const B = somme(be);
  let meil = null;
  for (let v = 0; v < 12; v++) {
    const r = melange(s0 + v * 7919),
      e = entree(E, G),
      L = G.bt.map((b, i) => i).filter((i) => !G.bt[i] && i != e),
      F = L.filter((i) => ecart(G, i, e) > 9 && (i % G.w < 2 || i % G.w > G.w - 3 || ((i / G.w) | 0) < 2)),
      au = {};
    for (const id of ids) au[id] = Math.min(it ? 2 : 3, 1 + Math.floor(r() * 2.4) + (guide ? 1 : 0));
    /* un service au moins n'a presque plus de réserve : il presse dès le premier tour */
    au[ids[(r() * ids.length) | 0]] = 1;
    const j = {
      k,
      ...G,
      bt: [...G.bt],
      pm,
      be,
      au,
      so: [e, (F.length ? F : L)[(r() * (F.length || L.length)) | 0]],
      li: [],
      nf: [],
      st: LIGNE[it],
      it,
      de: {},
      on: [],
      cap: Math.max(3, Math.round(B * (0.48 - it * 0.06)) + (tx({ k }).aide && aLocal(E, tx({ k }).aide) ? 2 : 0)),
      c2: Math.max(2, Math.round((B * 0.3) / Math.max(0.85, D))),
      noi: [],
      eq: 1,
      fa: 0,
      pr: 0,
      ma: 0,
      gd: guide ? 1 : 0,
      t: 0,
      per: 0,
      to: tot,
    };
    j.bt[j.so[1]] = 0;
    j.rien = bilan(j, NT) / tot;
    let w = j;
    while (w.t < NT) {
      w = copie(w);
      robot(E, w, 2);
      w = avance(w).j;
    }
    j.mi = w.per / tot;
    const q = Math.max(0, 0.55 - j.rien) * 2 + Math.max(0, j.mi - 0.15) * 2 + (j.mi == 0 && it ? 0.1 : 0) + perte(j);
    if (!meil || q < meil[0]) meil = [q, j];
    if (q < 0.02) break;
  }
  return meil[1];
}
export const copie = (j) => ({
  ...j,
  au: { ...j.au },
  li: [...j.li],
  nf: [...j.nf],
  de: { ...j.de },
  on: [...j.on],
  noi: [...j.noi],
});
/* la seconde source arrive au troisième tour ; au quatrième, la première faiblit */
export const SEC = 2,
  FAIBLE = 3;
export const puissance = (j, t = j.t) =>
  (j.k == "oxygene"
    ? Math.max(Math.round(j.cap * 0.5), j.cap - t)
    : Math.round(
        j.cap *
          (t >= FAIBLE && j.k == "courant"
            ? 0.6
            : j.k == "eau"
              ? 0.75
              : j.k == "chaleur"
                ? 1
                : j.k == "froid"
                  ? 0.8
                  : 1),
      )) +
  (t >= SEC ? j.c2 : 0) +
  (j.ma == 2 ? 2 : 0);
export const veut = (j, id) => {
  const n = j.be[id] + (j.k == "chaleur" && j.t >= 2 && j.pm[id] > 30 ? 1 : 0);
  return j.de[id] ? Math.ceil(n / 2) : n;
};
/* les services à deux cases au plus d'un autre : la chaleur passe de l'un à l'autre */
const PRO = new WeakMap();
const proches = (j) => {
  if (!PRO.has(j.pm)) {
    const C = {},
      o = {};
    j.bt.forEach((b, i) => j.pm[b] && (C[b] ??= []).push(i));
    for (const a in C)
      o[a] = Object.keys(C).filter((b) => b != a && C[a].some((i) => C[b].some((k) => ecart(j, i, k) < 3)));
    PRO.set(j.pm, o);
  }
  return PRO.get(j.pm);
};
/* en panne de chauffage, ce qui profite de la chaleur d'un voisin */
const tiede = (j, S) =>
  new Set(
    j.k == "froid"
      ? Object.keys(j.pm)
          .map(Number)
          .filter((id) => !S.has(id) && proches(j)[id]?.some((b) => S.has(+b)))
      : [],
  );
/* ceux qui profitent d'un abandon : autant de services que d'unités libérées, plus un, les plus pressés d'abord */
export const aides = (j, p) =>
  Object.keys(j.pm)
    .map(Number)
    .filter((id) => id != p && !j.noi.includes(id) && !j.on.includes(id))
    .sort((a, b) => j.au[a] - j.au[b] || j.pm[b] - j.pm[a])
    .slice(0, j.be[p] + 1);
export const charge = (j) => j.on.reduce((s, id) => s + veut(j, id), 0);
const sources = (j) => (j.t >= SEC ? j.so : [j.so[0]]);
/* ce que la ligne atteint : les sources, les câbles, et les services déjà raccordés qui la prolongent */
function reseau(j) {
  const V = voisins(j),
    li = new Set(j.li),
    vu = new Set(sources(j)),
    f = [...vu],
    b = new Set();
  for (let q = 0; q < f.length; q++)
    for (const k of V[f[q]]) {
      const id = j.bt[k];
      if (id > 0 && j.on.includes(id) && !b.has(id)) {
        b.add(id);
        j.bt.forEach((z, i) => {
          if (z == id && !vu.has(i)) {
            vu.add(i);
            f.push(i);
          }
        });
      } else if (!vu.has(k) && li.has(k)) {
        vu.add(k);
        f.push(k);
      }
    }
  return { vu, b };
}
/* alimentés à ce tour. Si l'on tire trop, tout saute */
export const servis = (j) => (charge(j) > puissance(j) ? [] : [...reseau(j).b]);
/* le chemin le plus court jusqu'à un service, depuis tout ce qui est déjà relié */
export function trace(j, id) {
  const { vu } = reseau(j),
    V = voisins(j),
    d = marche(j, [...vu], (i) => !j.bt[i]);
  let b = null;
  for (const [i, n] of d) if (V[i].some((k) => j.bt[k] == id) && (!b || n < b[0])) b = [n, i];
  if (!b) return null;
  const L = [];
  let i = b[1];
  while (d.get(i) > 0) {
    if (!j.li.includes(i)) L.push(i);
    i = V[i].find((k) => d.get(k) == d.get(i) - 1);
  }
  return L;
}
export function avance(j) {
  const k = copie(j),
    S = new Set(servis(j)),
    D = tiede(j, S),
    T = [];
  for (const id of Object.keys(j.pm).map(Number)) {
    if (S.has(id)) {
      k.au[id] = Math.max(1, j.k == "eau" ? Math.min(3, k.au[id] + 1) : k.au[id]);
      continue;
    }
    if (D.has(id)) continue;
    k.au[id] = Math.max(0, k.au[id] - 1);
    if (!k.au[id] && !k.noi.includes(id)) {
      k.noi.push(id);
      k.per += k.pm[id];
      T.push(id);
    }
  }
  k.st += LIGNE[k.it] - k.nf.length;
  k.nf = [];
  k.fa = 0;
  k.t++;
  if (k.ma == 1) k.ma = 2;
  if (k.pr == 1) {
    k.pr = 2;
    k.eq++;
  }
  return { j: k, r: { saute: charge(j) > puissance(j) ? 1 : 0 }, T };
}
export function bilan(j, n) {
  let k = j;
  for (let i = 0; i < n && k.t < NT; i++) k = avance(k).j;
  return k.per;
}
export const lignes = (j) => Math.max(0, j.st - j.nf.length);
export const equipes = (j) => Math.max(0, j.eq - j.fa);
export function pose(j, i) {
  if (j.nf.includes(i)) {
    j.nf = j.nf.filter((k) => k != i);
    j.li = j.li.filter((k) => k != i);
    return 1;
  }
  if (lignes(j) < 1 || i < 0 || j.bt[i] || j.li.includes(i) || j.so.includes(i)) return 0;
  j.li.push(i);
  j.nf.push(i);
  return 1;
}
export function manque(E, j, k, id) {
  if (k == "blanc") return j.pr ? "Déclenché" : "";
  if (k == "relie") {
    if (j.on.includes(id)) return "Déjà raccordé";
    const L = trace(j, id),
      p = charge(j) + veut(j, id) - puissance(j);
    if (!L) return "Aucun passage libre";
    if (L.length > lignes(j)) return `Il faut ${L.length} ${tx(j).li}s, il en reste ${lignes(j)}`;
    return p > 0 ? `Il manque ${plur(p, "unité")} de puissance` : "";
  }
  if (k == "coupe") return j.on.includes(id) ? "" : "Pas raccordé";
  if (equipes(j) < 1) return j.eq > 1 ? "Équipes déjà prises" : "Équipe déjà prise";
  if (k == "extreme") return j.noi.includes(id) ? tx(j).vide : "";
  if (k == "moitie") return j.de[id] ? "Déjà fait" : j.be[id] < 2 ? "Il demande déjà le minimum" : "";
  if (k == "ville") return j.ma ? "Déjà appelée" : "";
  return "";
}
/* vivre à l'essentiel a un prix : un patient sur douze le supporte mal */
const fragiles = (j, p) => Math.ceil(j.pm[p] / 12);
export function decide(E, j, k, p) {
  if (manque(E, j, k, p)) return 0;
  if (k == "relie") {
    for (const i of trace(j, p)) {
      j.li.push(i);
      j.nf.push(i);
    }
    j.on.push(p);
    return 1;
  }
  if (k == "coupe") {
    j.on = j.on.filter((b) => b != p);
    return 1;
  }
  if (k == "blanc") {
    j.pr = 1;
    return 1;
  }
  if (k == "extreme") {
    for (const id of aides(j, p)) j.au[id]++;
    sacrifie(j, p, Math.ceil(j.pm[p] / 2));
    j.noi.push(p);
    j.on = j.on.filter((b) => b != p);
  } else if (k == "reserve") j.au[p] += 2;
  else if (k == "moitie") {
    j.de[p] = 1;
    j.per += fragiles(j, p);
  } else if (k == "ville") j.ma = 1;
  else return 0;
  j.fa++;
  return 1;
}
const prix = (j, n) => {
  let k = j,
    s = 0;
  for (let i = 0; i < n && k.t < NT; i++) {
    const a = avance(k);
    s += (a.j.per - k.per) * (1 - i * 0.2);
    /* la puissance baissera : le moins utile sera débranché */
    k = a.j;
    while (k.on.length && charge(k) > puissance(k))
      k.on.sort((a, b) => k.pm[a] / veut(k, a) - k.pm[b] / veut(k, b)).shift();
  }
  for (const id in k.pm) if (!k.noi.includes(+id)) s += (k.pm[id] * Math.max(0, 2 - k.au[id])) / 12;
  return s;
};
export function robot(E, j, n) {
  if (n < 1) return;
  while (j.on.length && charge(j) > puissance(j)) {
    const w = [...j.on].sort((a, b) => j.pm[a] / veut(j, a) - j.pm[b] / veut(j, b))[0];
    decide(E, j, "coupe", w);
  }
  if (n > 1 && !j.t && E.argent > 200) decide(E, j, "blanc");
  if (n > 1) ose(E, j, Object.keys(j.pm).map(Number), { copie, decide }, (w) => prix(w, 3));
  for (let u = 0; u < 12; u++) {
    let m = [prix(j, n + 1) - 0.3, null];
    for (const id of Object.keys(j.pm).map(Number)) {
      if (j.noi.includes(id)) continue;
      for (const k of ["relie", "reserve", "moitie"]) {
        const w = copie(j);
        if (!decide(E, w, k, id)) continue;
        const v = prix(w, n + 1) + (k == "relie" ? (w.nf.length - j.nf.length) * 0.05 : 0.2 + w.per - j.per);
        if (v < m[0]) m = [v, k, id];
      }
      if (j.on.includes(id))
        for (const b of Object.keys(j.pm).map(Number)) {
          const w = copie(j);
          decide(E, w, "coupe", id);
          if (!decide(E, w, "relie", b) || b == id) continue;
          const v = prix(w, n + 1) + 0.2;
          if (v < m[0]) m = [v, "coupe", id];
        }
    }
    if (!m[1]) break;
    decide(E, j, m[1], m[2]);
  }
  if (equipes(j) && n > 1) decide(E, j, "ville");
}
export function tour(E, c, x) {
  const j = c.cr,
    { j: k, r, T } = avance(j),
    L = [];
  for (const id of T) {
    const b = bat(E, id);
    if (!b) continue;
    c.hr++;
    souffre(E, id, j.pm[id]);
    x.paye(25);
    b.fat = Math.min(96, (b.fat || 0) + 8);
    L.push(`${tx(j).vide} : ${SERV[b.k].nom}, ${plur(j.pm[id], "patient")} en danger.`);
  }
  if (r.saute) L.unshift("Trop de puissance demandée : tout a sauté pendant ce tour.");
  c.cr = k;
  return { r, T, L, mou: k.per - j.per, d: 1.8 };
}
export const total = (j) => j.to;
export const noteF = (j) => note(j.per / j.to);
export const etats = (j, S) => {
  const s0 = servis(j);
  for (const s of S) {
    s.off = j.noi.includes(s.b) ? 1 : 0;
    s.v = s.off ? 100 : !s0.includes(s.b) && j.au[s.b] < 2 ? 60 : 10;
  }
};
export const phrase = (j) =>
  `${j.to - j.per} patients sur ${j.to} n'ont manqué de rien. Sans rien faire, il y en aurait eu ${Math.round(j.to * (1 - j.rien))}.`;
export const conseil = (j) =>
  j.per
    ? "Un service raccordé prolonge la ligne vers ses voisins : commencer par celui qui mène aux autres économise la longueur. Les réserves laissent le temps de le faire."
    : "Vous avez choisi qui pouvait attendre, et la ligne est passée de service en service.";
const nomL = (j, n) => plur(n, tx(j).li);
export const VU = {
  cadre: (j) => bati(j, j.so),
  but: (j) => tx(j).but,
  joue: (j) => tx(j).joue,
  fin: "Dernier tour",
  rien: "Chaque service a tenu.",
  zone: [],
  libres: ["ville"],
  act: {
    relie: {
      t: "Raccorder",
      s: "",
      dit: (E, j, w, id) => {
        const n = w.nf.length - j.nf.length;
        return `${n ? `${nomL(j, n)} à poser. ` : "Rien à poser : il touche déjà la ligne. "}Puissance prise : ${charge(w)} sur ${puissance(w)}.`;
      },
    },
    coupe: {
      t: "Débrancher",
      s: "Libère sa puissance",
      dit: (E, j, w, id) =>
        `Ce service revient sur ses réserves : ${plur(j.au[id], "tour")}. Puissance prise : ${charge(w)} sur ${puissance(w)}.`,
    },
    reserve: {
      t: "Porter des réserves",
      s: "1 équipe",
      dit: (E, j, w, id) => `Ce service tiendra ${plur(w.au[id], "tour")} sans raccordement.`,
    },
    moitie: {
      t: "Garder l'essentiel",
      s: "1 équipe",
      dit: (E, j, w, id) =>
        `Ce service se contente de ${plur(veut(w, id), "unité")} au lieu de ${veut(j, id)}. ${danger(w.per - j.per)}`,
    },
    extreme: {
      t: "Sacrifier ce service",
      s: "1 équipe, sans retour",
      dit: (E, j, w, id) => {
        const A = aides(j, id);
        return `${A.length ? `Un tour de plus pour ${liste(A.map((b) => nomB(E, b)))}.` : "Personne n'en profite."} ${danger(w.xt.n)}`;
      },
    },
    ville: {
      t: "Appeler la ville",
      s: "1 équipe",
      dit: () => "La ville prête 2 unités de puissance à partir du prochain tour. Un seul appel.",
    },
  },
  lieuEn: (j, i) => (j.pm[j.bt[i]] ? j.bt[i] : 0),
  surLieu: (E, j, id) =>
    !j.pm[id] || j.noi.includes(id)
      ? []
      : j.on.includes(id)
        ? offre(j, ["coupe", "moitie"])
        : offre(j, ["relie", "reserve", "moitie"]),
  touche: (E, j, i) => pose(j, i),
  moyens: (E, j) => {
    const n = lignes(j),
      e = equipes(j),
      p = puissance(j) - charge(j);
    return [
      [
        "cable",
        n ? nomL(j, n) : "Ligne posée",
        n > 0,
        `${LIGNE[j.it]} ${tx(j).li}s de plus à chaque tour. Touchez un service pour le raccorder, ou une case pour poser vous-même.`,
      ],
      [
        "eclair",
        p < 0 ? `${-p} de trop` : `${p} sur ${puissance(j)} libre${p > 1 ? "s" : ""}`,
        p > 0,
        `Chaque service demande de 1 à 3 unités.${j.t < SEC ? ` Une seconde source arrive au tour ${SEC + 1}.` : ""} ${REGLE[j.k]}.`,
      ],
      [
        "equipe",
        e ? `${plur(e, "équipe")} libre${e > 1 ? "s" : ""}` : j.eq > 1 ? "Équipes prises" : "Équipe prise",
        e > 0,
        "Une équipe porte des réserves à un service, ou réduit ce qu'il consomme.",
      ],
    ];
  },
  lieu: (E, j, id) =>
    `${nomB(E, id)} demande ${plur(veut(j, id), "unité")}. ${j.on.includes(id) ? "Il est raccordé." : `Ses réserves tiennent ${plur(j.au[id], "tour")}.`}`,
  lieux(E, j, w) {
    const S = servis(w),
      L = Object.keys(j.pm).map((k) => {
        const id = +k,
          n = w.noi.includes(id),
          s = S.includes(id),
          u = !s && w.au[id] < 2;
        return [
          id,
          nomB(E, id),
          j.pm[id],
          n ? tx(j).vide : s ? "" : u ? "Dernier tour" : `${w.au[id]} tours`,
          n ? "k" : s ? "v c" : u ? "r" : "l",
        ];
      });
    L.push([1e9, tx(j).so, 0, `${charge(w)} sur ${puissance(w)}`, charge(w) > puissance(w) ? "r" : "j", j.so[0]]);
    if (j.t >= SEC - 1)
      L.push([1e9 + 1, j.t >= SEC ? "Seconde source" : "Seconde source au prochain tour", 0, "", "j", j.so[1]]);
    return L;
  },
  dit(E, j, w) {
    const S = servis(w),
      P = Object.keys(j.pm)
        .map(Number)
        .filter((id) => !S.includes(id) && w.au[id] < 2 && !w.noi.includes(id)),
      p1 = puissance(w, j.t + 1),
      f =
        j.t == FAIBLE - 1 && p1 < puissance(w) && j.k == "courant"
          ? ` Au prochain tour, la première source faiblit : ${puissance(w, j.t + 1)} unités au lieu de ${puissance(w)}.`
          : "";
    if (charge(w) > puissance(w))
      return ["Trop de puissance demandée : tout va sauter. Débranchez un service." + f, "r"];
    if (P.length)
      return [
        `Plus de réserve à la fin de ce tour : ${liste(P.slice(0, 3).map((k) => nomB(E, k)))}.${f || (j.t < 1 ? ` ${REGLE[j.k]}.` : "")}`,
        "r",
      ];
    return [(j.t < 2 ? `${REGLE[j.k]}.` : "Chaque service tient ce tour.") + f, f || j.t < 2 ? "" : "v"];
  },
  guide(E, j) {
    if (!j.gd || j.t) return null;
    const R = () => {
        const w = copie(j);
        w.gd = 0;
        robot({ ...E, argent: 0 }, w, 2);
        return w;
      },
      L = Object.keys(j.pm)
        .map(Number)
        .filter((id) => !j.on.includes(id) && !manque(E, j, "relie", id)),
      P =
        L.find((id) => j.au[id] < 2) ||
        (j.on.length ? 0 : L.find((id) => R().on.includes(id)) || L.sort((a, b) => j.pm[b] - j.pm[a])[0]);
    if (P)
      return {
        bat: P,
        act: "relie",
        q: "Raccordez-le d'abord",
        m:
          j.au[P] < 2
            ? `Dernier tour de réserve : ${nomB(E, P)}. Touchez ce service.`
            : `${nomB(E, P)} est à portée. Raccordez ce service : la ligne repartira de là.`,
      };
    return j.on.length
      ? { tour: 1, m: "Ce service est raccordé. Il peut maintenant prolonger la ligne vers ses voisins." }
      : null;
  },
  montre: (E, j, w) => {
    const { vu } = reseau(w),
      S = new Set(servis(w));
    return {
      K: [
        ...w.li.map((i) => [i, vu.has(i) ? "#f0b91e" : "#c9c8c2"]),
        ...w.bt.flatMap((b, i) =>
          b > 0 && w.pm[b]
            ? [[i, w.noi.includes(b) ? "#262624" : S.has(b) ? "#f0b91e" : w.au[b] < 2 ? "#c22d25" : "#e9e7df"]]
            : [],
        ),
      ],
      O: [
        ...w.li.map((i) => [i, "cable", tx(j).coul]),
        [w.so[0], "source", tx(j).coul],
        ...(w.t >= SEC - 1 ? [[w.so[1], w.t >= SEC ? "source" : "ombre", tx(j).coul]] : []),
      ],
      H: [],
    };
  },
};
