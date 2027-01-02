/* Les trajets qui comptent : l'avenue qui mène à l'hôpital a quatre points de passage, et chacun peut se boucher.
   Une ambulance, une équipe, une livraison, une visite passent toutes par là : le temps perdu a des effets écrits. Le joueur aménage chaque point, avec l'accord du maire.
   À plusieurs, dévier sa circulation l'envoie sur l'avenue des autres.
   Le temps perdu suit la forme des courbes du Bureau of Public Roads (États-Unis, 1964) : presque rien tant que la route n'est pas pleine, puis très vite beaucoup. Chiffres, prix et effets : réglages du jeu. */
import * as M from "./moteur.js";
import * as P from "./relations.js";
import * as AC from "./acces.js";
import * as VI from "./territoire.js";
import * as TR from "./trio.js";
import * as V from "./socle.js";
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  D = (E) => E.duo || E.riv,
  jour = (E) => Math.floor(E.t),
  nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
export const TYPE = {
  amb: ["Une ambulance", 8, "#c22d25"],
  soi: ["Une équipe qui prend son service", 16, "#197754"],
  logi: ["Une livraison", 22, "#d99a1c"],
  pub: ["Une famille en visite", 18, "#c2409a"],
};
/* les quatre points. zr : la place sur l'avenue, comptée depuis le front de mer (circulation.js). ch : la charge, 1 quand la route est pleine */
export const NOEUD = {
  porte: {
    t: "La porte de l'hôpital",
    zr: -29,
    x: "Tout le monde s'y gare pour deux minutes. Tout le monde.",
    ch: (H) => 0.12 + H / 170,
  },
  quai: {
    t: "Le carrefour du quai",
    zr: 14,
    x: "Les bus, le tramway, les camions du port et vous.",
    ch: (H, g) => 0.25 + 0.05 * g + H / 300,
  },
  halles: {
    t: "La rue des Halles",
    zr: 36.5,
    x: "Les livreurs des Halles se garent comme s'ils étaient seuls.",
    ch: (H, g) => 0.36 + 0.07 * g + H / 290,
  },
  rond: {
    t: "Le rond-point",
    zr: 63.5,
    x: "Quatre entrées, quatre priorités, autant d'avis.",
    ch: (H, g) => 0.25 + 0.06 * g + H / 350,
  },
};
export const KN = Object.keys(NOEUD);
/* les aménagements. n : où ; ch : la charge de ce point ; d : le temps perdu par type, partout ; m : les effets ; an : par an */
export const AMEN = {
  depose: {
    n: "porte",
    t: "Un dépose-minute couvert",
    c: 140,
    an: 10,
    ch: 0.72,
    x: "On s'arrête, on dépose, on repart. Un agent répète la règle avec douceur.",
    e: "Trois voitures sur dix en moins devant la porte.",
  },
  nuit: {
    n: "porte",
    t: "Livraisons avant six heures",
    c: 40,
    an: 0,
    ch: 0.86,
    d: { logi: 0.45 },
    m: [["fat", 1]],
    x: "Les camions passent quand la ville dort. Pas l'équipe qui les décharge.",
    e: "Une livraison perd moitié moins de temps. Fatigue +1.",
  },
  feux: {
    n: "quai",
    t: "Des feux qui laissent passer les ambulances",
    c: 160,
    an: 15,
    ch: 1.06,
    d: { amb: 0.35 },
    x: "Le feu passe au vert quand la sirène approche. Les autres attendent un peu plus.",
    e: "Une ambulance perd deux tiers de temps en moins, sur toute l'avenue.",
  },
  arret: {
    n: "quai",
    t: "Un grand arrêt de bus et de tramway",
    c: 220,
    an: 25,
    ch: 0.78,
    d: { soi: 0.7, pub: 0.8 },
    m: [["rec", 1.02]],
    si: (E) => VI.niv(E) >= 1,
    no: "Il faut d'abord une ligne de bus ou de tramway.",
    x: "Un toit, des bancs, un écran qui dit la vérité.",
    e: "Un quart de charge en moins, candidats +2 %.",
  },
  sens: {
    n: "halles",
    t: "Un sens unique",
    c: 70,
    an: 0,
    ch: 0.7,
    m: [["usa", -1]],
    x: "Tout devient fluide, sauf les conversations avec les commerçants.",
    e: "Un tiers de charge en moins. Confiance des habitants −1.",
  },
  marche: {
    n: "halles",
    t: "Une rue piétonne et son marché",
    c: 180,
    an: 20,
    ch: 1.15,
    m: [
      ["usa", 3],
      ["soi", 1],
    ],
    x: "Des étals à la place des camionnettes. L'avenue absorbe le reste.",
    e: "Confiance des habitants +3, des soignants +1. La rue se charge un peu plus.",
  },
  relais: {
    n: "rond",
    t: "Un parc relais et sa navette",
    c: 320,
    an: 45,
    ch: 0.66,
    part: 0.9,
    x: "On laisse la voiture au rond-point, on finit en minibus.",
    e: "Un tiers de charge en moins ici, un dixième partout ailleurs.",
  },
  devie: {
    n: "rond",
    t: "Une déviation par l'avenue d'à côté",
    c: 50,
    an: 0,
    ch: 0.62,
    part: 0.88,
    dv: 1,
    x: "Des panneaux orange très convaincants.",
    e: (E) =>
      E.duo
        ? "Votre avenue se vide. Celle de vos rivaux se remplit, et les panneaux portent votre nom."
        : "Votre avenue se vide devant la clinique. Édouard de Kergoat n'apprécie pas : relation −8.",
  },
  camions: {
    n: "rond",
    t: "Poids lourds interdits en transit",
    c: 60,
    an: 0,
    ch: 0.86,
    part: 0.95,
    stop: 1,
    d: { logi: 1.25 },
    x: "Un panneau, un képi, et beaucoup de gestes.",
    e: "Arrête aussi les déviations des autres. Vos livraisons perdent un quart de temps en plus.",
  },
};
export const tj = (E) => (E.tj ??= { a: {}, s: {}, w: null });
export const fait = (E, n) => {
  const k = E.tj?.a?.[n];
  return AMEN[k] ? k : "";
};
export const TRAV = 14;
/* ceux qui dévient chez vous */
export const devies = (E) => (AMEN[fait(E, "rond")]?.stop ? [] : TR.liens(E).filter((d) => E.duo && d.R?.tj?.dv));
/* la charge visée aujourd'hui */
export function charge(E, n, tr = -1) {
  const H = AC.demande(E) * (tr >= 0 ? VI.LIGNES[tr].pk / VI.LIGNES[VI.niv(E)].pk : 1),
    g = VI.taille(E),
    a = AMEN[fait(E, n)];
  let c = (NOEUD[n].ch(H, g) + /* chaque ville a son point faible */ (V.de1(E, "tz" + n) - 0.5) * 0.18) * (a?.ch || 1);
  for (const m of KN) if (m != n) c *= AMEN[fait(E, m)]?.part || 1;
  if (n != "porte") c += 0.2 * devies(E).length;
  if (n == "porte" && AC.voie(E) == "voit") c *= 0.82;
  if (E.tj?.w?.n == n) c *= 1.2;
  return lim(c, 0.1, 1.9);
}
export const niveau = (E, n) => E.tj?.s?.[n] ?? (E.vuP ? 0.4 : charge(E, n));
/* vert, orange, rouge */
export const etat = (c) => (c >= 1 ? 2 : c >= 0.82 ? 1 : 0);
export const perte = (c) => 3 * c ** 4;
export const pire = (E) => KN.reduce((a, b) => (niveau(E, b) > niveau(E, a) ? b : a));
/* le temps d'un trajet : [total, minutes perdues, le point qui en fait perdre le plus] */
export function temps(E, t) {
  let s = 0,
    m = 0,
    ou = "";
  for (const n of KN) {
    if (n == "porte" && t == "amb" && AC.pret2(E) && E.acc.p2.u == "amb") continue;
    const p = perte(niveau(E, n)) * (t == "amb" ? 0.7 : 1);
    if (p > m) {
      m = p;
      ou = n;
    }
    s += p;
  }
  for (const n of KN) s *= AMEN[fait(E, n)]?.d?.[t] || 1;
  return { t: TYPE[t][1] + s, p: s, ou };
}
const LIBRE = 3,
  sur = (E, t) => lim(temps(E, t).p - LIBRE, 0, 20);
/* ce que coûte le temps perdu : patients arrivés plus tard, relèves tendues, achats en urgence, familles agacées */
export const EFFET = {
  amb: [
    "los",
    (p) => 1 + p * 0.0025,
    (p) => `séjours +${(p * 0.25).toLocaleString("fr", { maximumFractionDigits: 1 })} %`,
  ],
  soi: ["fat", (p) => p * 0.15, (p) => `fatigue +${(p * 0.15).toLocaleString("fr", { maximumFractionDigits: 1 })}`],
  logi: [
    "cv",
    (p) => 1 + p * 0.002,
    (p) => `dépenses médicales +${(p * 0.2).toLocaleString("fr", { maximumFractionDigits: 1 })} %`,
  ],
  pub: [
    "usa",
    (p) => -p * 0.2,
    (p) => `confiance des habitants −${(p * 0.2).toLocaleString("fr", { maximumFractionDigits: 1 })}`,
  ],
};
export const fluide = (E) => KN.every((n) => niveau(E, n) < 0.7);
export function modifs(E) {
  if (!E.tj) return [];
  const L = [];
  for (const t in EFFET) {
    const p = sur(E, t);
    if (p > 0.4) L.push({ cle: EFFET[t][0], v: EFFET[t][1](p) });
  }
  if (fluide(E) && AC.demande(E) > 60) L.push({ cle: "rec", v: 1.02 });
  for (const n of KN) {
    const A = AMEN[fait(E, n)];
    if (!A) continue;
    if (A.an) L.push({ cle: "dot", v: -A.an });
    for (const [cle, v] of A.m || []) L.push({ cle, v });
  }
  return L;
}

/* ---------- aménager. Le maire signe l'arrêté : un point d'influence, rien s'il vous apprécie, trois s'il vous déteste */
const humeur = (E) => P.pol(E).g?.maire?.r ?? 50;
export const prixI = (E) => (!D(E) || humeur(E) >= 62 ? 0 : humeur(E) < 22 ? 3 : 1);
export function empeche(E, k) {
  const A = AMEN[k],
    T = tj(E);
  return fait(E, A.n) == k
    ? "En place."
    : T.w
      ? `Le chantier ${T.w.n == A.n ? "d'ici" : "d'à côté"} finit dans ${nb(Math.max(1, Math.ceil(T.w.f - E.t)), "jour")}.`
      : A.si && !A.si(E)
        ? A.no
        : prixI(E) > (D(E)?.bo || 0)
          ? `Il faut ${nb(prixI(E), "point")} d'influence pour que le maire signe.`
          : !M.peutPayer(E, A.c)
            ? "La caisse ne le permet pas."
            : "";
}
export function amenage(E, k) {
  const A = AMEN[k];
  if (!A || empeche(E, k)) return null;
  const T = tj(E),
    i = prixI(E);
  if (i) D(E).bo -= i;
  M.investit(E, null, A.c, A.t);
  if (fait(E, A.n)) T.a[A.n] = "";
  T.w = { n: A.n, k, f: E.t + TRAV };
  return `${A.t} : le maire a signé${i ? "" : " sans rien demander"}. Travaux pendant ${TRAV} jours, et un peu plus de bouchons d'ici là.`;
}
export function enleve(E, n) {
  const T = tj(E),
    k = fait(E, n);
  if (!k || T.w) return null;
  T.a[n] = "";
  return `${AMEN[k].t} : c'est retiré.`;
}

/* ---------- une ambulance prise dans un bouchon : elle se voit, et un clic lui ouvre la route */
export const DURB = 5;
export function ouvreRoute(E) {
  const b = E.tj?.b;
  if (!b || b.ok) return null;
  b.ok = E.t;
  E.an.esc = (E.an.esc || 0) + 1;
  V.conf(E, "usa", 0.6);
  V.conf(E, "soi", 0.3);
  return "La police ouvre la route. L'ambulance est passée, le maire a salué.";
}

export function passe(E) {
  const T = tj(E),
    j = jour(E);
  for (const n of KN) {
    const c = charge(E, n);
    T.s[n] = T.s[n] == null ? c : T.s[n] + (c - T.s[n]) * 0.12;
  }
  if (T.w && E.t >= T.w.f) {
    const { n, k } = T.w;
    T.a[n] = k;
    T.w = null;
    const A = AMEN[k];
    E.ev.push(["dit", `${A.t} : en service.`]);
    if (A.dv) {
      if (E.duo) TR.chacun(E, () => E.duo.out.push({ n: ++E.duo.n, m: { k: "devie" } }));
      else P.bouge(E, "kergoat", -8, "Votre déviation passe devant la clinique");
    }
  }
  const r = KN.filter((n) => etat(T.s[n]) == 2);
  if (r.length && !T.vu) {
    T.vu = 1;
    E.ev.push([
      "dit",
      `${NOEUD[r[0]].t} se bouche. Cliquez dessus, sur la carte, pour voir ce qui perd du temps et ce que l'on peut y construire.`,
    ]);
    V.apprends?.(E, "bouchon");
  }
  if (T.b && (T.b.ok ? E.t > T.b.ok + 2 : E.t > T.b.f)) {
    if (!T.b.ok) {
      V.conf(E, "usa", -0.4);
      E.an.blq = (E.an.blq || 0) + 1;
    }
    T.b = null;
    T.bT = j + 16;
  }
  if (!T.b && r.length && j > (T.bT ?? 0) && V.de1(E, "tj" + j) < 0.14)
    T.b = { n: r[Math.floor(V.de1(E, "tn" + j) * r.length)], f: E.t + DURB, ok: 0 };
}
/* ce que les autres voient de votre avenue */
export const pourPlan = (E) => {
  const T = E.tj;
  if (!T) return null;
  const s = {};
  for (const n of KN) s[n] = Math.round(niveau(E, n) * 10) / 10;
  return { a: T.a, s, w: T.w && { n: T.w.n, k: T.w.k }, b: T.b };
};
export const resume = (E) => ({ dv: AMEN[fait(E, "rond")]?.dv ? 1 : 0 });
export const RECU = {
  devie(E) {
    const d = E.duo;
    E.ev.push([
      "dit",
      `${d.lui} dévie ses voitures par votre avenue. Les panneaux orange sont signés. Au rond-point, vous pouvez interdire le transit.`,
    ]);
    E.ev.push(["duo", "coup"]);
  },
};
export const SAVOIR = {
  bouchon: [
    "Une route pleine se bouche d'un coup",
    "Le temps perdu sur une route augmente très peu tant qu'elle n'est pas pleine, puis très vite. Le ministère des transports des États-Unis l'a mis en formule en 1964, et les urbanistes s'en servent encore. Dans le jeu, chaque point de passage suit une courbe de cette forme. Les prix, les seuils et les effets sont des réglages du jeu.",
    "Bureau of Public Roads, Traffic Assignment Manual, 1964",
  ],
};

/* chez un autre joueur : on regarde, on ne touche pas */
export function ficheL(G, n, entete, nom) {
  const c = niveau(G, n),
    s = etat(c),
    k = fait(G, n),
    A = AMEN[k];
  return (
    entete(NOEUD[n].t, COU[s]) +
    `<section><p>Chez ${nom}.</p><p><b>${MOT[s]}, ${Math.round(c * 100)} % de ce que la route peut porter.</b></p>${A ? `<p><b>${A.t}.</b> ${A.dv ? "Les voitures qui n'entrent plus ici passent par chez vous. Au rond-point, vous pouvez interdire le transit, ou dévier à votre tour." : A.x}</p>` : `<p>${NOEUD[n].x}</p>`}</section>`
  );
}
/* ---------- la fiche d'un point de passage */
const MOT = ["Fluide", "Chargé", "Bouché"],
  COU = ["#197754", "#d99a1c", "#c22d25"];
export const ligneT = (E) =>
  `<dl class="cq">${Object.keys(TYPE)
    .map((t) => {
      const z = temps(E, t),
        p = sur(E, t);
      return `<dt>${TYPE[t][0]}</dt><dd class="${p > 4 ? "m" : ""}">${Math.round(z.t)} min${z.p >= 1 ? `, dont ${Math.round(z.p)} perdues` : ""}</dd>`;
    })
    .join("")}</dl>`;
export const effets = (E) => {
  const L = Object.keys(EFFET)
    .map((t) => [sur(E, t), t])
    .filter((z) => z[0] > 0.4)
    .map(([p, t]) => EFFET[t][2](p));
  return L.length
    ? `Le temps perdu, aujourd'hui : ${L.join(", ")}.`
    : fluide(E)
      ? "L'avenue est fluide : candidats +2 %."
      : "Le temps perdu est trop court pour avoir un effet.";
};
/* voitures et transports en commun : ce que la ligne d'aujourd'hui retire de la route, et ce que ferait la suivante */
function commun(E, n) {
  const i = VI.niv(E),
    L = VI.LIGNES,
    k = VI.suivante(E),
    w = VI.travaux(E),
    p = (z) => `${Math.round(z * 100)} %`,
    barre = (j) =>
      `<div class="tcb${j == i ? " on" : ""}"><span>${L[j].t}</span><i class="jg"><i style="width:${lim(charge(E, n, j) / 1.9) * 100}%;background:${COU[etat(charge(E, n, j))]}"></i></i><b>${p(charge(E, n, j))}</b></div>`;
  return `<section><h3>Transports en commun</h3>${[0, 1, 2, 3]
    .filter((j) => j == i || j == i + 1 || (w && j == w.n))
    .map(barre)
    .join(
      "",
    )}<p>${w ? `${L[w.n].t} ouvre dans ${nb(Math.max(1, Math.ceil((w.f - E.t) / 7)), "semaine")} : ses voyageurs laissent leur voiture.` : k ? `${L[k].t} retire des voitures de l'avenue. La ligne se demande dans Ville.` : "La meilleure desserte possible est en service."}</p>${k && !w ? '<button class="bt g" data-ec="ville">Ouvrir la ville</button>' : ""}</section>
`;
}
export function fiche(E, n, entete, eur) {
  const N = NOEUD[n],
    c = niveau(E, n),
    s = etat(c),
    k = fait(E, n),
    w = E.tj?.w,
    dv = devies(E),
    i = prixI(E);
  return (
    entete(N.t, COU[s]) +
    `<section><p><b>${MOT[s]}, ${Math.round(c * 100)} % de ce que la route peut porter.</b></p><i class="jg"><i style="width:${lim(c / 1.5) * 100}%;background:${COU[s]}"></i></i><p>${N.x}</p>${dv.length && n != "porte" ? `<p><b>${dv.map((d) => d.lui).join(" et ")} ${dv.length > 1 ? "dévient leurs" : "dévie ses"} voitures par ici.</b></p>` : ""}</section>
 <section><h3>De la ville à l'hôpital</h3>${ligneT(E)}<p>${effets(E)}</p></section>
 ${commun(E, n)}<section><h3>Aménager</h3>${w?.n == n ? `<p><b>${AMEN[w.k].t}</b>, encore ${nb(Math.max(1, Math.ceil(w.f - E.t)), "jour")} de travaux.</p>` : ""}${Object.entries(
   AMEN,
 )
   .filter(([, A]) => A.n == n)
   .map(([q, A]) => {
     const no = empeche(E, q),
       e = typeof A.e == "function" ? A.e(E) : A.e;
     return `<button class="co3" data-tj="${q}" aria-pressed="${q == k}" ${no ? "disabled" : ""}><strong>${A.t}</strong><b>${q == k ? "En place" : eur(A.c)}</b><span>${e}${A.an ? ` ${eur(A.an)} par an.` : ""}${no && q != k ? " " + no : ""}</span></button>`;
   })
   .join(
     "",
   )}<p>Un seul aménagement par endroit. ${i ? `Chaque signature du maire coûte ${nb(i, "point")} d'influence${i > 1 ? " : il ne vous aime plus" : ""}.` : "Le maire vous apprécie : il signe pour rien."}</p>${k ? `<button class="bt g" data-tjx="${n}">Retirer</button>` : ""}</section>
 <section><h3>Toute l'avenue</h3><div class="sg">${KN.map((m) => `<button data-tjn="${m}" aria-pressed="${m == n}" style="--c:${COU[etat(niveau(E, m))]}">${NOEUD[m].t.replace(/^(La |Le )/, "").replace(/^./, (c) => c.toUpperCase())}, ${Math.round(niveau(E, m) * 100)} %</button>`).join("")}</div></section>`
  );
}
