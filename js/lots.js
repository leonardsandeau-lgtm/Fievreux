/* La carte commune de la partie à deux : un hôpital à chaque bout, neuf terrains entre les deux.
   Un terrain se prend de proche en proche, et le premier qui le demande l'obtient. Le perdant peut tenter de le reprendre, une fois par an et cher.
   Les deux ordinateurs appliquent la même règle aux mêmes messages : ils arrivent toujours au même propriétaire. Prix et effets : réglages du jeu. */
import { N, ILE0, PONT } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as RS from "./reseau.js";
import * as TR from "./trio.js";
export const DX = 26,
  SAUVAGE = 6;
const X0 = ILE0.x1 + 1,
  RG = [
    [8, 5],
    [13, 5],
    [18, 4],
  ],
  NOM = [
    "Les dunes",
    "Le moulin",
    "La falaise",
    "Le verger",
    "La place du marché",
    "Le pré salé",
    "Le vieux quai",
    "Le lavoir",
    "Le hangar à bateaux",
  ];
export const LOTS = RG.flatMap(([z, h], r) =>
    [0, 1, 2].map((c) => ({ id: r * 3 + c, c, r, x: X0 + c * 4, z, w: 4, h, nom: NOM[r * 3 + c] })),
  ),
  MILIEU = 4;
let O = null;
export const relie = (o) => (O = o);
const D = (E) => E.duo,
  L = (E) => (D(E).lots ??= {}),
  eur = (k) => O.eur(k),
  an = (E) => M.annee(E);
export const lotEn = (x, z) => LOTS.find((l) => x >= l.x && x < l.x + l.w && z >= l.z && z < l.z + l.h) || null;
/* à trois, deux bandes de neuf terrains : entre le premier et le deuxième hôpital, entre le deuxième et le troisième. Chaque bande appartient à un couple de voisins,
   et les règles à deux s'y appliquent telles quelles. bande : la bande du rival regardé, -1 si l'on n'est pas voisins */
export const bandes = (E) => (E.tri ? 2 : 1);
export const bande = (E) => (!E.tri ? 0 : Math.abs(E.duo.k - E.tri.moi) == 1 ? Math.min(E.duo.k, E.tri.moi) : -1);
const gauche = (E) => (E.tri ? E.tri.moi < E.duo.k : !E.px);
export const lotG = (E, x, z) => {
  for (let g = 0; g < bandes(E); g++) {
    const l = lotEn(x - g * DX, z);
    if (l) return { ...l, x: l.x + g * DX, g };
  }
  return null;
};
export const avecBande = (E, g, f) => {
  if (!E.tri) return f(E);
  const i = E.tri.L.findIndex((d) => Math.abs(d.k - E.tri.moi) == 1 && Math.min(d.k, E.tri.moi) == g);
  return i < 0 ? null : TR.avec(E, i, f);
};
/* à qui : "m" pour moi, "l" pour l'autre, "" pour personne. sur : la demande a eu sa réponse */
export const qui = (E, id) => D(E)?.lots?.[id]?.o || "",
  sur = (E, id) => !!D(E)?.lots?.[id]?.v;
export const miens = (E) => LOTS.filter((l) => qui(E, l.id) == "m" && sur(E, l.id)).map((l) => l.id);
export const siens = (E) => LOTS.filter((l) => qui(E, l.id) == "l").map((l) => l.id);
/* la maison de chacun, sans le milieu */
export const maison = (E, autre) => {
  const t = E.tri;
  if (t || N > 50) {
    const k = !t ? (E.px ? Math.round((E.px - PONT) / DX) : 0) : autre ? E.duo.k : t.moi,
      i = E.ile,
      a = ILE0.x0 + DX * k,
      b = ILE0.x1 + DX * k;
    return autre ? { x0: a, x1: b, z0: ILE0.z0, z1: ILE0.z1 } : { ...i, x0: k ? a : i.x0, x1: k < 2 ? b : i.x1 };
  }
  const g = !!E.px != !!autre,
    i = E.ile;
  return autre
    ? { x0: g ? ILE0.x0 + DX : ILE0.x0, x1: g ? ILE0.x1 + DX : ILE0.x1, z0: ILE0.z0, z1: ILE0.z1 }
    : g
      ? { ...i, x0: ILE0.x0 + DX }
      : { ...i, x1: ILE0.x1 };
};
const cases = (E, l) => {
  const T = [],
    o = Math.max(0, bande(E)) * DX;
  for (let z = l.z; z < l.z + l.h; z++) for (let x = l.x + o; x < l.x + o + l.w; x++) T.push(z * N + x);
  return T;
};
/* l'argent d'un terrain est un investissement : il ne compte ni dans les recettes ni dans les dépenses de l'année */
const rend = (E, m) => M.mouv(E, m, "Terrain : remboursement ou cession");
const fini = (E) => {
  E.carte = null;
  E.netV = (E.netV || 0) + 1;
};
const ouvre = (E, id) => {
  for (const c of cases(E, LOTS[id])) if (E.g[c] == SAUVAGE) E.g[c] = 0;
  fini(E);
};
const quitte = (E, id) => {
  for (const c of cases(E, LOTS[id])) {
    if (E.vr) delete E.vr[c];
    if (E.ss?.g) delete E.ss.g[c];
    E.g[c] = SAUVAGE;
  }
  fini(E);
};
/* bâti : un bâtiment, une parcelle vendue ou un local du niveau -1. Une allée ne protège pas un terrain */
export const bati = (E, id, g) => cases(g || E, LOTS[id]).some((c) => E.g[c] < 0 || E.g[c] == 5 || RS.localEn(E, c));
/* le terrain touche la maison du joueur ou l'un de ses terrains */
const cote = (E, autre) => (!gauche(E) != !!autre ? 2 : 0),
  voisins = (a, b) => Math.abs(a.c - b.c) + Math.abs(a.r - b.r) == 1;
export const touche = (E, id, T = miens(E), autre = 0) =>
  LOTS[id].c == cote(E, autre) || T.some((i) => voisins(LOTS[i], LOTS[id]));
/* sans ce terrain, tous les autres de l'autre joueur restent-ils reliés à sa maison ? */
const relies = (E, id) => {
  const T = siens(E).filter((i) => i != id),
    vu = T.filter((i) => LOTS[i].c == cote(E, 1));
  for (let k = 0; k < vu.length; k++)
    for (const i of T) if (!vu.includes(i) && voisins(LOTS[i], LOTS[vu[k]])) vu.push(i);
  return vu.length == T.length;
};
export const combien = (E) =>
  TR.liens(E).reduce((s, d) => s + Object.values(d.lots || {}).filter((l) => l.o == "m").length, 0);
export const prix = (E) => 600 + 250 * combien(E);
/* mes terrains dans les deux bandes, pour que le troisième joueur les voie aussi */
export const partout = (E) => {
  const r = [];
  TR.chacun(E, () => {
    const g = bande(E);
    if (g >= 0) for (const id of miens(E)) r.push([g, id]);
  });
  return r;
};
export const MAXT = 9;
export const prixR = (E) => prix(E) * (O.quartiers(E) >= 3 ? 3 : 4);

/* ---------- prendre */
export const empeche = (E, id) =>
  bande(E) < 0
    ? "Ce terrain n'est pas à côté de chez vous."
    : qui(E, id)
      ? "Ce terrain est pris."
      : E.tri && combien(E) >= MAXT
        ? "Neuf terrains au plus par hôpital."
        : !touche(E, id)
          ? "Prenez d'abord un terrain qui touche les vôtres."
          : !M.peutPayer(E, prix(E))
            ? "La caisse ne le permet pas."
            : "";
export function prend(E, id) {
  if (empeche(E, id)) return 0;
  const p = prix(E);
  M.investit(E, null, p, `Terrain acheté : ${LOTS[id].nom}`);
  L(E)[id] = { o: "m", v: 0, t: E.t, p };
  O.envoi(E, { k: "lot", l: id, t: E.t });
  TR.chacun(E, () => O.viole(E, "stop"));
  return 1;
}
const perd = (E, id, t) => {
  const c = L(E)[id];
  rend(E, c.p || 0);
  L(E)[id] = { o: "l", v: 1, t };
  O.dit(E, `${LOTS[id].nom} : ${D(E).lui} a signé juste avant vous. Vous êtes remboursé.`);
};

/* ---------- reprendre : une fois par an, sur un terrain nu, sans couper en deux les terres de l'autre. bat : ce que l'on voit du terrain d'en face */
export const empecheR = (E, id, G) =>
  qui(E, id) != "l"
    ? "Ce terrain n'est pas à l'autre."
    : D(E).rep
      ? "Une demande est déjà en cours."
      : D(E).repA == an(E)
        ? "Une seule tentative par an."
        : !touche(E, id)
          ? "Il doit toucher vos terres."
          : !relies(E, id)
            ? `${D(E).lui} serait coupé de ses autres terrains. La ville refuse.`
            : G && bati(G, id, E)
              ? "Un bâtiment s'y trouve. Il ne peut plus être repris."
              : !M.peutPayer(E, prixR(E))
                ? "La caisse ne le permet pas."
                : "";
export function reprend(E, id, G) {
  if (empecheR(E, id, G)) return 0;
  const d = D(E),
    p = prixR(E);
  M.investit(E, null, p, `Terrain à reprendre : ${LOTS[id].nom}`);
  d.repA = an(E);
  d.rep = { l: id, p };
  O.envoi(E, { k: "lotrep", l: id, p });
  O.note(E, `Vous demandez à reprendre ${bas(id)}.`);
  return 1;
}
const bas = (id) => LOTS[id].nom.replace(/^L/, "l"),
  FRAIS = 0.1;
const repond = (E, oui, x) => {
  const d = D(E),
    r = d.repL;
  d.repL = null;
  if (!r) return;
  if (oui) {
    quitte(E, r.l);
    L(E)[r.l] = { o: "l", v: 1, t: E.t };
  }
  O.envoi(E, { k: "lotr2", l: r.l, oui: oui ? 1 : 0, x: x || 0 });
};
/* une tentative qui échoue coûte un dixième du prix, sauf si le terrain ne pouvait pas être repris */
export const RECU = {
  lot(E, m) {
    const l = LOTS[m.l],
      c = l && L(E)[m.l];
    if (!l) return;
    let g = 1;
    if (c?.o == "m") {
      const moi = c.v || c.t < m.t || (c.t == m.t && V.de1(E, "eg" + m.l) < 0.5 == !!D(E).hote);
      if (moi) g = 0;
      else perd(E, m.l, m.t);
    } else {
      L(E)[m.l] = { o: "l", v: 1, t: m.t };
      O.dit(E, `${D(E).lui} prend ${bas(m.l)}.`);
    }
    O.envoi(E, { k: "lotok", l: m.l, g });
    E.ev.push(["duo", "lot"]);
  },
  lotok(E, m) {
    const c = L(E)[m.l];
    if (c?.o != "m" || c.v) return;
    if (m.g) {
      c.v = 1;
      ouvre(E, m.l);
      O.dit(E, `${LOTS[m.l].nom} : le terrain est à vous.`);
    } else perd(E, m.l, E.t);
    E.ev.push(["duo", "lot"]);
  },
  lotrep(E, m) {
    const d = D(E);
    if (!LOTS[m.l]) return;
    d.repL = { l: m.l, p: m.p };
    if (qui(E, m.l) != "m" || !sur(E, m.l) || bati(E, m.l)) return repond(E, 0, 1);
    V.pose(E, "duo_terrain");
  },
  lotr2(E, m) {
    const d = D(E),
      r = d.rep;
    if (!r || r.l != m.l) return;
    d.rep = null;
    if (m.oui) {
      L(E)[r.l] = { o: "m", v: 1, t: E.t };
      ouvre(E, r.l);
      O.dit(E, `${d.lui} cède ${bas(r.l)}. Le terrain est à vous.`);
    } else {
      rend(E, Math.round(r.p * (m.x ? 1 : 1 - FRAIS)));
      if (m.x) d.repA = 0;
      O.dit(
        E,
        m.x
          ? `${LOTS[r.l].nom} : le terrain est occupé, il ne peut plus être repris. Vous êtes remboursé.`
          : `${d.lui} garde ${bas(r.l)}. Vous récupérez neuf dixièmes de la somme.`,
      );
    }
    E.ev.push(["duo", "lot"]);
  },
};
const part = (E) => Math.round((D(E).repL?.p || 0) / 2),
  garde = (E) => Math.round((D(E).repL?.p || 0) / 4);
export const CARTE = {
  duo_terrain: {
    t: "On veut votre terrain",
    j: 7,
    d: 1,
    txt: (E) =>
      `${D(E)?.lui || "L'autre hôpital"} demande à reprendre ${bas(D(E)?.repL?.l ?? MILIEU)}. La ville a accepté d'examiner la demande, parce que rien n'y est construit. Le céder vous rapporte ${eur(part(E))}. Le garder vous coûte ${eur(garde(E))}.`,
    c: [
      {
        t: "Céder le terrain",
        e: "Les allées et les galeries de ce terrain sont perdues.",
        f: (E) => {
          const p = part(E),
            id = D(E).repL?.l;
          if (id == null) return "La demande a été retirée.";
          if (bati(E, id)) {
            repond(E, 0, 1);
            return "Un chantier y a commencé entre-temps. La demande tombe.";
          }
          rend(E, p);
          repond(E, 1);
          return `Vous recevez ${eur(p)}. Les piquets changent de couleur.`;
        },
      },
      {
        t: "Le garder",
        e: "Le terrain reste à vous. Construire dessus le protège ensuite.",
        f: (E) => {
          const p = garde(E),
            id = D(E).repL?.l;
          if (id == null) return "La demande a été retirée.";
          if (bati(E, id)) {
            repond(E, 0, 1);
            return "Un chantier y a commencé entre-temps. Vous n'avez rien à payer.";
          }
          M.investit(E, null, p, "Terrain défendu");
          repond(E, 0);
          return `Vous payez ${eur(p)}. Le terrain reste à vous. Construire dessus le protégerait pour de bon.`;
        },
      },
    ],
  },
};

/* ---------- céder un terrain nu par un accord : seul celui qui le tient décide du moment, l'autre le reçoit par message */
const tient = (T, c, id) => {
  const R = T.filter((i) => i != id),
    vu = R.filter((i) => LOTS[i].c == c);
  for (let k = 0; k < vu.length; k++)
    for (const i of R) if (!vu.includes(i) && voisins(LOTS[i], LOTS[vu[k]])) vu.push(i);
  return vu.length == R.length;
};
export const cessible = (E, id) =>
  !!E.mid &&
  qui(E, id) == "m" &&
  sur(E, id) &&
  !bati(E, id) &&
  !D(E).repL &&
  touche(E, id, siens(E), 1) &&
  tient(miens(E), cote(E), id);
export const demandable = (E, id) => !!E.mid && qui(E, id) == "l" && !D(E).rep && touche(E, id) && relies(E, id);
export function cede(E, id) {
  if (!cessible(E, id)) {
    M.verse(E, -600, "Terrain promis, non livré");
    O.envoi(E, { k: "tb", a: "terx", v: 600 });
    return;
  }
  quitte(E, id);
  L(E)[id] = { o: "l", v: 1, t: E.t };
  O.envoi(E, { k: "tb", a: "ter", l: id });
}
export function recoitDe(E, id) {
  L(E)[id] = { o: "m", v: 1, t: E.t };
  ouvre(E, id);
}

/* ---------- la place du marché : les habitants passent devant l'hôpital de celui qui la tient */
export const modifs = (E) => {
  if (E.tri) {
    let m = 0,
      l = 0;
    TR.chacun(E, () => {
      if (bande(E) < 0) return;
      const q = qui(E, MILIEU);
      if (q == "m" && sur(E, MILIEU)) m = 1;
      if (q == "l") l = 1;
    });
    const v = m ? 1.04 : l ? 0.96 : 0;
    return v
      ? [
          { cle: "vague", v },
          { cle: "prog", v },
        ]
      : [];
  }
  if (!D(E)?.lots) return [];
  const q = qui(E, MILIEU),
    v = q == "m" && sur(E, MILIEU) ? 1.04 : q == "l" ? 0.96 : 0;
  return v
    ? [
        { cle: "vague", v },
        { cle: "prog", v },
      ]
    : [];
};
/* après une coupure, une partie enregistrée peut être en retard sur l'autre : la liste de l'autre fait foi pour ses terrains */
export function accorde(E, T) {
  if (!E.mid || !T || bande(E) < 0) return;
  const d = D(E);
  let faux = 0;
  for (const l of LOTS) {
    const c = L(E)[l.id],
      a = T.includes(l.id);
    if (a && c?.o != "l") {
      if (c?.o == "m" && c.v && (bati(E, l.id) || d.hote)) continue;
      faux = 1;
    } else if (!a && c?.o == "l") faux = 1;
  }
  d.fx = faux ? (d.fx || 0) + 1 : 0;
  if (d.fx < 20 || d.rep || d.repL) return;
  d.fx = 0;
  for (const l of LOTS) {
    const c = L(E)[l.id],
      a = T.includes(l.id);
    if (a && c?.o != "l") {
      if (c?.o == "m" && c.v && (bati(E, l.id) || d.hote)) continue;
      if (c?.o == "m") {
        if (c.v) quitte(E, l.id);
        rend(E, c.p || 0);
      }
      L(E)[l.id] = { o: "l", v: 1, t: E.t };
    } else if (!a && c?.o == "l") delete L(E)[l.id];
  }
  fini(E);
}

/* ---------- passer sur la carte commune. Une partie commencée sur deux îles garde tout : seul le terrain gagné vers le milieu devient des lots */
export function commun(E) {
  const d = D(E);
  if (!d || E.mid) return E;
  if (E.tri) {
    const k = E.tri.moi,
      o = DX * k,
      i = E.ile;
    /* la partie arrive sur sa grille neuve, à sa place dans la rangée */ M.decale(E, o);
    E.mid = 1;
    if (o) E.px = PONT + o;
    TR.chacun(E, () => {
      if (bande(E) < 0) return;
      E.duo.lots = {};
      for (const l of LOTS) for (const c of cases(E, l)) E.g[c] = SAUVAGE;
    });
    if (k) i.x0 = ILE0.x0 + o - 12;
    if (k < 2) i.x1 = ILE0.x1 + o + 12;
    fini(E);
    return E;
  }
  const hote = !!d.hote;
  if (E.ile.x0 >= ILE0.x0 + DX - 5 && E.px) return E;
  if (!hote) M.decale(E, DX);
  const i = E.ile,
    bord = hote ? i.x1 : i.x0,
    q = E.acc?.p2;
  if (q && hote && (q.e || q.c % N > ILE0.x1)) {
    /* le second pont, à l'est, donnait sur la mer */ rend(E, 1200);
    delete E.acc.p2;
  }
  d.lots = {};
  E.mid = 1;
  if (!hote) E.px = PONT + DX;
  for (const l of LOTS) {
    const mien = hote ? l.x <= bord : l.x + l.w - 1 >= bord,
      C = cases(E, l);
    if (mien && (l.c == cote(E) || C.some((c) => E.g[c]))) d.lots[l.id] = { o: "m", v: 1, t: 0, p: 0 };
    else for (const c of C) E.g[c] = SAUVAGE;
  }
  if (hote) i.x1 = X0 + 11;
  else i.x0 = X0;
  fini(E);
  return E;
}
/* le résumé pour l'écran */
export const etat = (E) => LOTS.map((l) => ({ ...l, o: qui(E, l.id), v: sur(E, l.id) }));
