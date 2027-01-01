/* La ville : ses quartiers, ses habitants et ses lignes de transport. La même règle sert seul et à deux.
   La ville se recalcule entièrement à partir du territoire de départ, du grain de la partie et des décisions prises (E.vi.X). Événements, épidémies et départs : demo.js.
   Deux ordinateurs qui ont les mêmes décisions voient donc la même ville, et une partie commencée avant cette règle retrouve la sienne.
   Populations, seuils, prix et effets : réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as BE from "./berceau.js";
import * as MR from "./enmairie.js";
import * as DM from "./demo.js";
import * as TR from "./trio.js";
import {
  TER,
  QU,
  KQ,
  LIGNES,
  mul,
  sites,
  vi,
  etat0,
  ter,
  site,
  pres,
  inscrit,
  X,
  niv,
  travaux,
  suivante,
  seuil,
  base,
  popu,
  habitants,
  taille,
  plan,
  JP,
  EFF,
  ilots,
  ouvreLigne,
} from "./territoire.js";
export * from "./territoire.js";
const AN = 364,
  lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  jour = (E) => Math.floor(E.t),
  min = (t) => t.replace(/^./, (c) => c.toLowerCase());

export const fonde = (E, k) => {
  E.vi = { ter: TER[k] ? k : "ville", X: [] };
  E.crV = ter(E).an;
  return E;
};

export const croit = (E) => ter(E).an;

/* à deux, le résumé de l'autre apporte ses décisions ; elles n'agissent sur les îlots que dix jours plus tard */
export function accorde(E, v) {
  if (!v || !Array.isArray(v.X)) return;
  for (const x of v.X)
    if (
      x &&
      ["plan", "ligne", "rang", "mat", "maire", "ryt", "pop"].includes(x.k) &&
      Number.isFinite(x.j) &&
      DM.sain(x)
    )
      inscrit(E, x);
}

/* une ville plus peuplée que prévu envoie plus de malades, une ville qui se vide en envoie moins. Un tiers de l'écart seulement : les autres se soignent ailleurs */
export const elan = (E) => {
  const t = E.t;
  return lim((popu(E) / 1000 / (ter(E).pop * mul(E) * base(E, t, (ter(E).an * t) / AN))) ** 0.35, 0.85, 1.2);
};
/* la part des logements vides : les habitants d'aujourd'hui comparés au plus haut des trois dernières années */
export const vides = (E) => {
  let m = 0;
  for (let i = 1; i <= 12; i++) m = Math.max(m, popu(E, Math.max(0, E.t - i * 91)));
  return lim(1 - popu(E) / m, 0, 0.45);
};

export const peutLigne = (E, s = site(E)) => {
  const n = suivante(E, s);
  return n && !travaux(E, s) && habitants(E) >= seuil(E, n) ? n : 0;
};

/* les trois quartiers proposés cette année */
export const offre = (E, an = M.annee(E)) =>
  [...KQ].sort((a, b) => V.de1(E, "of" + an + a) - V.de1(E, "of" + an + b)).slice(0, 3);

export const compte = (E) => {
  const c = Object.fromEntries(KQ.map((k) => [k, 0]));
  for (const z of ilots(E)) c[z.q]++;
  return c;
};

/* ---------- les effets */
export function modifs(E) {
  const m = [...ter(E).m],
    L = LIGNES[niv(E)],
    c = compte(E),
    el = elan(E);
  m.push(["vague", el], ["prog", el]);
  m.push(["rec", L.rec]);
  if (!E.duo) m.push(["vague", L.va], ["prog", L.va], ["vague", 1 + 0.01 * X(E, "rang", E.t).length]);
  for (const k of KQ) if (c[k]) m.push(...QU[k].m(Math.min(c[k], 20)));
  return [...m.map(([cle, v]) => ({ cle, v })), ...BE.modifs(E)];
}
/* à deux, les habitants vont plus volontiers à l'hôpital le mieux desservi, et à celui qui est près de chez eux */
const PENTE = 0.15;
export function envie(E, autre) {
  const s = autre ? TR.lui(E) : site(E),
    c = compte(E),
    n = KQ.reduce((t, k) => t + Math.min(c[k], 20), 0),
    /* une ville ordinaire pousse surtout du côté du premier hôpital : ce penchant est retiré, seul compte l'écart que créent les joueurs */ p =
      KQ.reduce((t, k) => t + Math.min(c[k], 20) * (pres(E, s, k) - 0.5), 0) +
      (!s ? -1 : E.tri && s == 1 ? -0.7 : 1) * PENTE * n;
  return LIGNES[niv(E, s)].va ** 2 * (1 + lim(p * 0.012, -0.12, 0.12));
}
export const voitures = (E) => LIGNES[niv(E)].pk;

export const manque = (E) => {
  const n = suivante(E);
  if (travaux(E)) return "";
  if (!n) return "";
  if (habitants(E) < seuil(E, n))
    return `${n > 2 ? "Seule une métropole a un métro : il" : "Il"} faut ${seuil(E, n).toLocaleString("fr")} habitants.`;
  if (E.conf.usa < 50) return "Il faut une confiance des habitants de 50.";
  return M.peutPayer(E, LIGNES[n].c) ? "" : "La caisse ne le permet pas.";
};

/* seul, l'hôpital demande la ligne et paie sa part ; à deux, le conseil municipal choisit (mairie.js) */
export function demande(E) {
  const n = suivante(E);
  if (E.duo || !n || travaux(E) || manque(E)) return null;
  M.investit(E, null, LIGNES[n].c, `Participation : ${LIGNES[n].u}`);
  ouvreLigne(E, 0, jour(E));
  return `Le conseil municipal vote la ligne. ${LIGNES[n].t} arrivera dans ${Math.round(LIGNES[n].j / 7)} semaines.`;
}

/* ---------- une fois par jour */
export function passe(E) {
  vi(E);
  DM.passe(E);
  BE.passe(E);
  const j = jour(E),
    an = M.annee(E),
    q = j % AN,
    f = E.fait;
  if (q >= JP && q < JP + 20 && !f["vp" + an] && !E.nuit && !E.noir && !E.inc && !(E.termine && !E.duo)) {
    f["vp" + an] = 1;
    V.pose(E, "vi_plan");
  }
  for (const s of sites(E)) {
    for (const x of X(E, "ligne"))
      if (x.s == s && x.f <= j && !f["vl" + s + x.n]) {
        f["vl" + s + x.n] = 1;
        const moi = s == site(E);
        E.ev.push([
          "dit",
          moi
            ? `${LIGNES[x.n].t} s'arrête devant l'hôpital. ${gain(x.n)}`
            : `${LIGNES[x.n].t} s'arrête chez ${TR.nomDe(E, s)}.`,
        ]);
        if (moi) V.apprends(E, "mobilite");
      }
  }
  /* l'hôpital change de rang : des familles s'installent près de lui */
  const r = E.rang || 0;
  if (vi(E).r == null) vi(E).r = r;
  else if (r > vi(E).r) {
    vi(E).r = r;
    inscrit(E, { k: "rang", s: site(E), n: r, j });
  }
}
export const gain = (n) =>
  n == 1
    ? "Les candidats viennent plus facilement."
    : `${Math.round((LIGNES[n].rec - 1) * 100)} % de candidats en plus, et moins de voitures à garer.`;
export const CARTE = {
  ...BE.CARTE,
  ...DM.CARTE,
  vi_plan: {
    t: "Où la ville doit-elle grandir ?",
    j: 21,
    d: 0,
    txt: (E) =>
      `${habitants(E).toLocaleString("fr")} habitants, et des logements à construire. La mairie demande l'avis de l'hôpital pour l'année qui vient.${E.duo ? ` ${TR.eux(E)} ${TR.mot(E, "répond", "répondent")} aussi. En cas de désaccord, le quartier où l'hôpital est le mieux soutenu l'emporte.` : ""}`,
    c: [0, 1, 2].map((i) => ({
      t: (E) => {
        const k = offre(E)[i];
        return `${QU[k].t} : ${min(QU[k].x)}`;
      },
      e: (E) => QU[offre(E)[i]].e,
      f: (E) => {
        const an = M.annee(E),
          q = offre(E, an)[i];
        inscrit(E, {
          k: "plan",
          an,
          s: site(E),
          q,
          su: Math.round((E.duo?.q?.[q] || 0) * 10) / 10,
          j: (an - 1) * AN + JP,
        });
        return E.duo
          ? `Votre avis est transmis : ${min(QU[q].t)}. Les grues bougent dans quelques semaines.`
          : `Le plan est voté. Les nouveaux îlots se bâtiront surtout ici : ${min(QU[q].t)}.`;
      },
    })),
  },
};
export const SAVOIR = {
  ...BE.SAVOIR,
  mobilite: [
    "Qui paie les transports en commun",
    "Les employeurs publics et privés d'au moins 11 salariés paient le versement mobilité là où la collectivité l'a institué. Il finance les transports en commun. Un hôpital y contribue donc par les salaires qu'il verse. Dans le jeu, il ajoute une participation pour chaque ligne ; prix, délais et effets sont des réglages.",
    "Ministère de l'Économie, Le versement mobilité, page du 22 juin 2026",
  ],
};

/* ---------- ce que la carte dessine */
export const vue = (E) => {
  const c = compte(E),
    duo = !!E.mid,
    S = sites(E);
  /* seul, la même croissance se voit sur une ville plus étendue : le dessin suit, les effets restent les mêmes */ if (
    !duo
  )
    for (const k in c) c[k] = Math.round(c[k] * 1.25);
  return {
    ter: etat0(E).ter,
    duo: duo && E.tri ? 2 : duo,
    c,
    vide: Math.round(vides(E) * 1.6 * 20) / 20,
    neuf: ilots(E)
      .filter((z) => z.j > E.t - 21)
      .map((z) => z.q),
    n: ter(E).n,
    g: E.grain || 1,
    tv: taille(E),
    ec: BE.ecoles(E),
    lv: S.map((s) => niv(E, s)),
    tr: S.map((s) => travaux(E, s)?.n || 0),
    moi: site(E),
    ma: MR.COUL[MR.couleur(E)].c,
  };
};

/* le choix du territoire, avant une nouvelle partie */
export const choix = (k, t = "Votre territoire") =>
  `<h2>${t}</h2><div class="sg te">${Object.entries(TER)
    .map(([z, x]) => `<button data-te="${z}" aria-pressed="${z == k}">${x.t}</button>`)
    .join("")}</div><p id="tex">${TER[k].x}</p>`;
/* ---------- l'écran */
const nom = (E, s) => (E.duo ? TR.hopDe(E, s) : "L'hôpital"),
  h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const LX = {
  port: [18, 150, 150, 120],
  vieille: [174, 150, 150, 120],
  halles: [330, 150, 150, 120],
  campus: [486, 150, 176, 120],
  hauts: [18, 276, 644, 78],
};
/* le plan de la ville : la taille du carré suit le nombre d'îlots, les traits sont les lignes */
function dessin(E) {
  const c = compte(E),
    T = ter(E),
    S = sites(E),
    G = S.length > 2 ? 104 : 125,
    px = (s) => (S.length > 2 ? [114, 340, 566][s] : S.length > 1 ? (s ? 530 : 150) : 340);
  return `<svg viewBox="0 0 680 366" class="sk vp" role="img" aria-label="Plan de la ville"><rect width="680" height="366" fill="#dfe9ee"/><rect y="140" width="680" height="226" fill="#cfe0bd"/>${KQ.map(
    (k) => {
      const [x, y, w, H] = LX[k],
        n = c[k],
        m = Math.round(T.n * (k == "hauts" ? 4 : 9)) + n,
        cx = Math.floor((w - 24) / 15);
      return `<rect x="${x}" y="${y}" width="${w}" height="${H}" fill="${QU[k].c}"/>${Array.from({ length: Math.min(m, cx * (k == "hauts" ? 2 : 4)) }, (_, i) => `<rect x="${x + 12 + (i % cx) * 15}" y="${y + 40 + ((i / cx) | 0) * (k == "hauts" ? 16 : 19)}" width="11" height="${k == "hauts" ? 11 : 13}" fill="${i >= m - n ? "#f0b91e" : "#fff"}"/>`).join("")}<text x="${x + 12}" y="${y + 27}" fill="#fff" class="nn">${QU[k].t}</text>`;
    },
  ).join("")}
 ${S.map((s) => {
   const v = niv(E, s),
     tr = travaux(E, s),
     X = px(s),
     C = ["#8d8b85", "#f0b91e", "#197754", "#c22d25"];
   return `<path d="M${X} 146V74" stroke="${C[v]}" stroke-width="${v ? 14 : 6}" fill="none"/>${tr ? `<path d="M${X + 16} 146V74" stroke="${C[tr.n]}" stroke-width="8" stroke-dasharray="8 8" fill="none"/>` : ""}<rect x="${X - G}" y="14" width="${2 * G}" height="60" fill="${E.duo ? (s == site(E) ? "#23479a" : E.tri && TR.lienDe(E, s) == 1 ? "#6a3f9c" : "#c22d25") : "#152a63"}"/><text x="${X}" y="38" text-anchor="middle" fill="#fff" class="nn">${h(nom(E, s))}</text><text x="${X}" y="60" text-anchor="middle" fill="#fff">${LIGNES[v].t}</text>`;
 }).join("")}</svg>`;
}
export function ecran(E, eur, mairie = "") {
  const n = suivante(E),
    L = n && LIGNES[n],
    t = travaux(E),
    v = LIGNES[niv(E)],
    c = compte(E),
    an = M.annee(E),
    p = plan(E, E.t % AN >= EFF ? an : an - 1),
    neuf = KQ.filter((k) => c[k]).sort((a, b) => c[b] - c[a]),
    sem = (x) => {
      const s = Math.max(1, Math.ceil(x / 7));
      return `${s} semaine${s > 1 ? "s" : ""}`;
    };
  return `<div class="g2 gf pf"><div><section class="pan"><h2>${habitants(E).toLocaleString("fr")} habitants dans la ville et les communes voisines</h2>${dessin(E)}<p>En jaune, les îlots bâtis depuis votre arrivée.${p ? ` La ville grandit surtout ici : <b>${min(QU[p].t)}</b>.` : ""}</p></section>
 ${neuf.length ? `<section class="pan"><h2>Ce que ces habitants changent pour vous</h2><dl class="cq">${neuf.map((k) => `<dt><b>${QU[k].t}</b>, ${c[k]} ${c[k] > 1 ? "îlots" : "îlot"}. ${QU[k].e}</dt><dd></dd>`).join("")}</dl></section>` : ""}${BE.ecran(E)}</div>
 <div>${DM.ecran(E)}<section class="pan du"><h2>${v.t}</h2>${t ? `<p class="gr"><b>${LIGNES[t.n].t} : travaux, encore ${sem(t.f - E.t)}.</b></p>` : !n ? "<p>Votre hôpital a la meilleure desserte possible.</p>" : `<div class="co3"><strong>Ensuite : ${min(L.t)}</strong>${E.duo ? "" : `<b>${eur(L.c)}</b>`}<span>${n == 1 ? "Dans le jeu, 4 % de candidats en plus et moins de voitures à garer." : `Dans le jeu, ${Math.round((L.rec / v.rec - 1) * 100)} % de candidats en plus, ${E.duo ? "des habitants qui vous choisissent plus souvent" : `${Math.round((L.va / v.va - 1) * 100)} % de patients en plus`}, et moins de voitures à garer.`} ${Math.round(L.j / 7)} semaines de travaux.</span>${manque(E) && !(E.duo && habitants(E) >= seuil(E, n)) ? `<em>${manque(E)}</em>` : ""}</div>${E.duo ? "" : `<button class="bt" data-vi="ligne" ${manque(E) ? "disabled" : ""}>Demander la ligne à la mairie</button>`}`}${mairie}</section></div></div>`;
}
