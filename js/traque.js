/* Quelqu'un marche dans l'hôpital : un porteur, un sanglier, un faux médecin, un patient perdu. Il prend toujours le chemin le plus court vers son but : l'aperçu montre donc ses pas exacts.
   On pose des barrières pour l'envoyer ailleurs, et une équipe l'accompagne dès qu'il n'a plus qu'une issue. Nombre de pas, de barrières et de marcheurs : réglages du jeu. Aucun dessin ici.
   j = E.cs.cr, des nombres et des listes seulement. */
import { SERV } from "./donnees.js";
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
  abords,
  marche,
  ecart,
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
export const NT = 6;
const VID = [];
/* le texte de chaque crise. un : le marcheur ; n : nombre au départ ; pas : cases par tour ; suite : un service touché en fait partir un autre */
const TX = {
  contagion: {
    but: "Protégez les services de la rougeole",
    un: "porteur",
    le: "Le porteur",
    n: [2, 2, 3],
    suite: 1,
    entre: (s, n) => `La rougeole est entrée : ${s}, ${n} patients exposés.`,
    lieu: "Rougeole",
    coul: "#c22d25",
  },
  punaises: {
    but: "Gardez les services sans punaises",
    un: "chariot de linge",
    le: "Le chariot",
    n: [2, 2, 3],
    suite: 1,
    entre: (s, n) => `Les punaises sont arrivées : ${s}, ${n} lits à traiter.`,
    lieu: "Punaises",
    coul: "#8a3f8f",
  },
  faux: {
    but: "Arrêtez le faux médecin",
    un: "faux médecin",
    le: "Le faux médecin",
    n: [1, 1, 1],
    entre: (s, n) => `Il fait sa visite : ${s}, ${n} patients vus.`,
    lieu: "Visité",
    coul: "#262624",
  },
  sanglier: {
    but: "Attrapez le sanglier",
    un: "sanglier",
    le: "Le sanglier",
    n: [1, 1, 1],
    entre: (s) => `Le sanglier est entré : ${s}. Il faudra ranger.`,
    lieu: "Dégâts",
    coul: "#6b4f33",
  },
  disparu: {
    but: "Retrouvez-le avant le pont",
    un: "patient perdu",
    le: "Monsieur Armand",
    n: [1, 1, 1],
    pont: 1,
    entre: () => "Il a passé le pont. Les pompiers le ramènent deux heures plus tard, transi.",
    lieu: "",
    coul: "#3f86b5",
  },
};
const tx = (j) => TX[j.k];
/* l'intensité du jour, 0 à 2 : plus de marcheurs, plus pressés, et moins de barrières */
const LIVRE = [3, 2, 2];

export function cree(E, de, D, guide, k = "contagion", it = 0) {
  const r0 = Math.floor(de("traque") * 1e6),
    pm = services(E),
    X = TX[k],
    tot = X.pont ? 100 : somme(pm) || 1,
    G = grille(E),
    e = entree(E, G);
  let meil = null;
  if (Object.keys(pm).length < 2) return { pm: {} };
  for (let v = 0; v < 14; v++) {
    const r = melange(r0 + v * 7919),
      j = {
        k,
        ...G,
        bt: [...G.bt],
        pm,
        en: e,
        m: [],
        bar: [],
        nf: [],
        st: it && !X.suite ? 2 : 3,
        it,
        por: {},
        tou: [],
        pas: (k == "sanglier" ? 5 : 4) + (X.suite ? (it > 1 ? 1 : 0) : it),
        eq: 1,
        fa: 0,
        pr: 0,
        po: 0,
        gd: guide ? 1 : 0,
        t: 0,
        per: 0,
        to: tot,
        pris: 0,
        ne: [],
      },
      L = j.bt.map((b, i) => i).filter((i) => !j.bt[i]),
      n = guide ? 1 : X.n[it],
      loin = X.pont
        ? L.filter((i) => ecart(j, i, e) > 9)
        : L.filter((i) => Object.keys(pm).every((id) => abords(j, id).every((a) => ecart(j, i, a) > 2)));
    const K = loin.length > n ? loin : L;
    for (let i = 0; i < n; i++) j.m.push({ i: K[(r() * K.length) | 0], n: i });
    j.nn = n;
    j.rien = bilan(j, NT) / tot;
    let w = j;
    while (w.t < NT && !gagne(w)) {
      w = copie(w);
      robot(E, w, 2);
      w = avance(w).j;
    }
    j.mi = w.per / tot;
    const q =
      Math.max(0, 0.5 - j.rien) * 2 +
      Math.max(0, j.mi - 0.2) * 2 +
      (w.t < 3 && !guide ? 0.3 : 0) +
      perte(j) +
      (chemin(j, j.m[0]).p.length ? 0 : 2);
    if (!meil || q < meil[0]) meil = [q, j];
    if (q < 0.02) break;
  }
  return meil[1];
}
export const copie = (j) => ({
  ...j,
  m: j.m.map((z) => ({ ...z })),
  bar: [...j.bar],
  nf: [...j.nf],
  por: { ...j.por },
  tou: [...j.tou],
  ne: [...j.ne],
});
const passe = (j, i) => !j.bt[i] && !j.bar.includes(i);
const visable = (j, id) => !j.tou.includes(id) && !(j.por[id] > 0);
/* ses pas du prochain tour, et le service où il entre */
export function chemin(j, z) {
  const V = voisins(j),
    d = marche(j, [z.i], (i) => passe(j, i));
  let b = null;
  if (tx(j).pont) b = j.xp ? null : d.has(j.en) ? [d.get(j.en), j.en, -1] : null;
  else
    for (const [i, n] of d) {
      if (b && n >= b[0]) continue;
      for (const k of V[i])
        if (j.bt[k] > 0 && j.pm[j.bt[k]] && visable(j, j.bt[k])) {
          b = [n, i, j.bt[k]];
          break;
        }
    }
  if (!b) return { p: VID, id: 0 };
  const p = [];
  let i = b[1];
  while (i != z.i) {
    p.unshift(i);
    const n = d.get(i);
    i = V[i].find((k) => d.get(k) == n - 1);
  }
  const pas = Math.max(1, j.pas - (j.po ? 2 : 0));
  return { p: p.slice(0, pas), id: p.length < pas ? b[2] : 0, but: b[2], reste: b[0] };
}
export const issues = (j, i) => voisins(j)[i].filter((k) => passe(j, k)).length;
export function avance(j) {
  const k = copie(j),
    dep = [],
    T = [];
  for (const z of k.m) {
    const c = chemin({ ...j, tou: k.tou }, z);
    dep.push({ n: z.n, de: z.i, p: c.p, id: c.id });
    if (c.p.length) z.i = c.p.at(-1);
    if (c.id) {
      z.f = 1;
      if (c.id < 0) k.per += k.to;
      else {
        k.tou.push(c.id);
        k.per += k.pm[c.id] || 0;
        T.push(c.id);
        /* il repart du même service ; une maladie en fait partir un second */
        if (!tx(j).suite) z.f = 0;
        k.ne.push(c.id);
      }
    }
  }
  const parti = k.m.some((z) => z.f && tx(j).pont);
  k.m = k.m.filter((z) => !z.f);
  if (tx(j).suite)
    for (const id of k.ne)
      for (let u = 0; u < (k.m.length < 3 ? 2 : 1); u++) {
        const L = abords(k, id).filter((i) => passe(k, i) && !k.m.some((z) => z.i == i));
        if (L.length) k.m.push({ i: L[(id * 7 + k.t * 3 + u * 5) % L.length], n: k.nn++ });
      }
  k.ne = [];
  for (const b in k.por) if (--k.por[b] <= 0) delete k.por[b];
  k.st += LIVRE[k.it] - k.nf.length + (k.vg || 0);
  k.vg = 0;
  k.nf = [];
  k.fa = 0;
  k.po = 0;
  if (k.xp) k.xp--;
  k.t++;
  if (k.pr == 1) {
    k.pr = 2;
    k.eq++;
  }
  if (parti) k.fui = 1;
  return { j: k, r: { dep }, T };
}
/* plus personne ne marche : la crise est finie avant l'heure */
export const gagne = (j) => !j.m.length;
export function bilan(j, n) {
  let k = j;
  for (let i = 0; i < n && k.t < NT && k.m.length; i++) k = avance(k).j;
  return Math.min(k.to, k.per);
}
export const barres = (j) => Math.max(0, j.st - j.nf.length);
export const equipes = (j) => Math.max(0, j.eq - j.fa);
/* le petit geste : une barrière, jamais juste devant lui */
export function pose(j, i) {
  if (j.nf.includes(i)) {
    j.nf = j.nf.filter((k) => k != i);
    j.bar = j.bar.filter((k) => k != i);
    return 1;
  }
  if (barres(j) < 1 || i < 0 || !passe(j, i) || i == j.en || j.m.some((z) => ecart(j, z.i, i) < 2)) return 0;
  j.bar.push(i);
  j.nf.push(i);
  return 1;
}
/* les marcheurs ont un numéro de lieu à part, pour se laisser toucher */
const QUI = 2e9,
  PRES = 6;
/* ceux que l'on peut attirer dans un service sacrifié : les deux plus proches */
const proches = (j, id) =>
  j.m
    .map((z) => [Math.min(...j.bt.map((b, i) => (b == id ? ecart(j, i, z.i) : 99))), z.n])
    .filter((z) => z[0] <= PRES)
    .sort((a, b) => a[0] - b[0])
    .slice(0, 2)
    .map((z) => z[1]);
const qui = (j, id) => (id >= QUI ? j.m.find((z) => z.n == id - QUI) : null);
export function manque(E, j, k, id) {
  if (k == "blanc") return j.pr ? "Déclenché" : "";
  if (equipes(j) < 1) return j.eq > 1 ? "Équipes déjà prises" : "Équipe déjà prise";
  const z = qui(j, id);
  if (k == "prend") {
    if (!z) return "Il est parti";
    const n = issues(j, z.i);
    return n > 1 ? `Il a encore ${n} issues. Il en faut une au plus` : "";
  }
  if (k == "portes") return j.tou.includes(id) ? "Déjà touché" : j.por[id] ? "Portes déjà fermées" : "";
  if (k == "extreme" && !tx(j).pont)
    return j.tou.includes(id) ? "Déjà touché" : proches(j, id).length ? "" : `${tx(j).le} est à plus de ${PRES} cases`;
  if (k == "ralentit") return j.po ? "C'est déjà demandé" : "";
  return "";
}
export function decide(E, j, k, p) {
  if (manque(E, j, k, p)) return 0;
  if (k == "prend") {
    j.m = j.m.filter((z) => z.n != p - QUI);
    j.pris++;
  } else if (k == "extreme" && tx(j).pont) {
    sacrifie(j, 0, 2);
    j.xp = 2;
  } else if (k == "extreme") {
    const L = proches(j, p);
    sacrifie(j, p, tx(j).suite ? j.pm[p] : Math.ceil(j.pm[p] / 2));
    j.tou.push(p);
    j.m = j.m.filter((z) => !L.includes(z.n));
  } else if (k == "portes") j.por[p] = 2;
  else if (k == "ralentit") j.po = 1;
  else if (k == "blanc") {
    j.pr = 1;
    return 1;
  } else return 0;
  j.fa++;
  return 1;
}
const prix = (j, n) => {
  let k = copie(j),
    s = 0;
  for (let i = 0; i < n && k.t < NT && k.m.length; i++) {
    /* ce que l'équipe prendra dès qu'elle le pourra */
    for (const z of [...k.m])
      if (k.fa < k.eq && issues(k, z.i) < 2) {
        k.m = k.m.filter((y) => y != z);
        k.fa++;
        s -= 30 - i * 6;
      }
    const a = avance(k);
    s += ((a.j.per - k.per) / k.to) * 100 * (1 - i * 0.15);
    k = a.j;
  }
  for (const z of k.m) s += issues(k, z.i) * 1.5 - Math.min(8, chemin(k, z).reste ?? 12) * 0.8;
  return s;
};
export function robot(E, j, n) {
  if (n < 1) return;
  for (const z of [...j.m]) decide(E, j, "prend", QUI + z.n);
  if (n > 1 && !j.t && E.argent > 200 && j.to > 60) decide(E, j, "blanc");
  if (n > 1)
    ose(E, j, tx(j).pont ? [0] : Object.keys(j.pm).map(Number), { copie, decide }, (w) => prix(w, 3), 100 / j.to);
  for (let u = equipes(j); u > 0; u--) {
    let m = [prix(j, n + 1) - 1, null];
    for (const k of Object.keys(j.pm)) {
      const w = copie(j);
      if (!decide(E, w, "portes", +k)) continue;
      const v = prix(w, n + 1);
      if (v < m[0]) m = [v, +k];
    }
    if (!m[1]) break;
    decide(E, j, "portes", m[1]);
  }
  while (barres(j)) {
    const L = new Set();
    for (const z of j.m) {
      const c = chemin(j, z),
        V = voisins(j);
      for (const i of [...c.p, c.p.at(-1) ?? z.i]) for (const k of [i, ...V[i]]) L.add(k);
    }
    let m = [prix(j, n + 1) - 0.1, -1];
    for (const i of L) {
      const w = copie(j);
      if (w.nf.includes(i) || !pose(w, i)) continue;
      const v = prix(w, n + 1);
      if (v < m[0]) m = [v, i];
    }
    if (m[1] < 0) break;
    pose(j, m[1]);
  }
}
export function tour(E, c, x) {
  const j = c.cr,
    X = tx(j),
    { j: k, r, T } = avance(j),
    L = [];
  for (const id of T) {
    const b = bat(E, id),
      n = j.pm[id] || 0;
    if (!b) continue;
    c.hr++;
    if (j.k == "contagion") {
      souffre(E, id, n);
      x.paye(20);
    } else if (j.k == "punaises") x.paye(30);
    else if (j.k == "sanglier") {
      x.paye(35);
      x.usa(-1);
    } else {
      x.usa(-2);
      x.tut(-1);
    }
    b.fat = Math.min(96, (b.fat || 0) + (X.suite ? 7 : 4));
    L.push(X.entre(SERV[b.k].nom, n));
  }
  if (k.fui && !j.fui) {
    c.hr += 2;
    x.tut(-3);
    x.usa(-3);
    L.push(X.entre());
  }
  c.cr = k;
  return {
    r,
    T,
    L,
    mou: Math.min(k.per, k.to) - Math.min(j.per, j.to),
    d: 1.2 + Math.max(0, ...r.dep.map((z) => z.p.length)) * 0.35,
  };
}
export const total = (j) => j.to;
export const noteF = (j) => (tx(j).pont ? (j.fui ? 3 : j.t <= 3 && !j.xt ? 0 : 1) : note(j.per / j.to));
export const etats = (j, S) => {
  const m = j.m.map((z) => chemin(j, z).id);
  for (const s of S) {
    s.off = j.tou.includes(s.b) ? 1 : 0;
    s.v = s.off ? 100 : m.includes(s.b) ? 60 : 10;
  }
};
export const phrase = (j) =>
  tx(j).pont
    ? j.fui
      ? "Il a passé le pont avant vos équipes."
      : `Retrouvé en ${plur(j.t, "tour")}.`
    : `${j.tou.length ? `${plur(j.tou.length, "service")} touché${j.tou.length > 1 ? "s" : ""}` : "Aucun service touché"} sur ${Object.keys(j.pm).length}. Sans rien faire, ${Math.round(j.rien * 100)} % des patients auraient été concernés.`;
export const conseil = (j) =>
  j.per > j.to * 0.05
    ? "Une barrière devant lui le retarde d'un pas. Des barrières autour de l'endroit où il s'arrêtera l'arrêtent pour de bon."
    : "Vous avez préparé l'endroit où il allait s'arrêter, au lieu de courir après lui.";

/* ---------- ce que l'écran montre et dit */
const loinT = (j, z) => issues(j, z.i);
export const VU = {
  cadre: (j) =>
    bati(
      j,
      j.m.map((z) => z.i),
    ),
  but: (j) => tx(j).but,
  joue: "Il avance",
  fin: "Dernier tour",
  rien: "Aucun service touché.",
  zone: [],
  muet: (j) => tx(j).pont,
  mal: (j) => (j.k == "punaises" ? "lits à traiter" : j.k == "contagion" ? "patients exposés" : "patients concernés"),
  libres: (j) => (tx(j).pont ? offre(j, ["ralentit"]) : ["ralentit"]),
  act: {
    prend: {
      t: "L'accompagner",
      s: "1 équipe",
      dit: (E, j) =>
        tx(j).pont
          ? "Une équipe le rejoint et le raccompagne dans sa chambre."
          : "Une équipe l'emmène à l'écart. Il ne marche plus.",
    },
    portes: {
      t: "Fermer les portes",
      s: "1 équipe, 2 tours",
      dit: (E, j, w) => {
        const a = j.m.map((z) => chemin(j, z)).filter((c) => c.id).length,
          b = w.m.map((z) => chemin(w, z)).filter((c) => c.id).length;
        return `Personne n'entre ici pendant deux tours.${b < a ? " Un service de plus reste hors d'atteinte à ce tour." : " Il cherchera un autre service."}`;
      },
    },
    extreme: {
      t: (j) => (tx(j).pont ? "Fermer le pont" : j.k == "contagion" ? "Réserver aux malades" : "L'y enfermer"),
      s: "1 équipe, sans retour",
      dit: (E, j, w) =>
        tx(j).pont
          ? `Personne ne passe pendant deux tours, ambulances comprises. ${danger(w.xt.n)}`
          : `${tx(j).suite ? plur(j.m.length - w.m.length, tx(j).un) + " de moins sur l'île. Ce service est perdu" : "Il entre, les portes se ferment derrière lui"} : ${danger(w.xt.n)}`,
    },
    ralentit: {
      t: "Prévenir tout l'hôpital",
      s: "1 équipe",
      dit: (E, j) => `Les agents le retiennent en lui parlant : ${j.pas - 2} pas au lieu de ${j.pas} à ce tour.`,
    },
  },
  lieuEn: (j, i) => {
    const z = j.m.find((z) => z.i == i);
    return z ? QUI + z.n : j.pm[j.bt[i]] ? j.bt[i] : 0;
  },
  surLieu: (E, j, id) => (id >= QUI ? ["prend"] : tx(j).pont || j.tou.includes(id) ? [] : offre(j, ["portes"])),
  touche: (E, j, i) => pose(j, i),
  moyens: (E, j) => {
    const n = barres(j),
      e = equipes(j);
    return [
      [
        "barriere",
        n ? plur(n, "barrière") : "Barrières posées",
        n > 0,
        `${LIVRE[j.it]} barrières de plus à chaque tour. Touchez une case libre pour en poser une, retouchez-la pour la reprendre. Jamais juste à côté de lui.`,
      ],
      [
        "equipe",
        e ? `${plur(e, "équipe")} libre${e > 1 ? "s" : ""}` : j.eq > 1 ? "Équipes prises" : "Équipe prise",
        e > 0,
        "Une équipe l'accompagne quand il ne lui reste qu'une issue, ou ferme les portes d'un service.",
      ],
    ];
  },
  lieu: (E, j, id) => {
    const z = qui(j, id);
    if (!z) return `${nomB(E, id)} : ${plur(j.pm[id], "patient")}.`;
    const n = loinT(j, z);
    return n > 1
      ? `${tx(j).le} a ${n} issues. Il en faut une au plus pour l'accompagner.`
      : `${tx(j).le} n'a presque plus d'issue : une équipe peut l'accompagner.`;
  },
  lieux(E, j, w) {
    const C = w.m.map((z) => chemin(w, z)),
      L = tx(j).pont
        ? [[QUI - 1, "Le pont", 0, C[0]?.id < 0 ? "Il l'atteint à ce tour" : "", C[0]?.id < 0 ? "r" : "", j.en]]
        : Object.keys(j.pm).map((k) => {
            const id = +k,
              a = C.some((c) => c.id == id);
            return [
              id,
              nomB(E, id),
              j.pm[id],
              w.tou.includes(id) ? tx(j).lieu : a ? "Il y entre" : w.por[id] ? "Portes fermées" : "",
              w.tou.includes(id) ? "k" : a ? "r" : w.por[id] ? "v" : "",
            ];
          });
    for (const z of w.m) {
      const n = issues(w, z.i);
      L.push([QUI + z.n, n < 2 ? "Presque coincé" : plur(n, "issue"), 0, "", n < 2 ? "v" : "j", z.i]);
    }
    return L;
  },
  dit(E, j, w) {
    const C = w.m.map((z) => chemin(w, z)),
      A = [...new Set(C.filter((c) => c.id > 0).map((c) => c.id))],
      X = tx(j);
    if (!w.m.length) return ["Plus personne ne circule. Terminez le tour.", "v"];
    if (w.m.some((z) => issues(w, z.i) < 2) && equipes(w))
      return [`Il n'a presque plus d'issue. Touchez-le : une équipe peut l'accompagner.`, "v"];
    if (C.some((c) => c.id < 0)) return ["Il passe le pont à ce tour.", "r"];
    if (A.length) return [`À ce tour, ${X.un} dans : ${liste(A.map((k) => nomB(E, k)))}.`, "r"];
    if (C.every((c) => !c.p.length)) return [`${X.le} ne sait plus où aller. Entourez-le.`, "v"];
    return [
      X.pont
        ? "Il marche vers le pont. Entourez la case où il va s'arrêter."
        : "Il n'atteint personne à ce tour. Entourez la case où il va s'arrêter.",
      "",
    ];
  },
  guide(E, j) {
    if (!j.gd || j.t > 1 || !j.m.length) return null;
    const z = j.m.find((z) => issues(j, z.i) < 2);
    if (z && equipes(j))
      return {
        bat: QUI + z.n,
        act: "prend",
        q: "Accompagnez-le d'abord",
        m: "Il n'a presque plus d'issue. Touchez-le.",
      };
    if (j.t || !barres(j))
      return j.t ? null : { tour: 1, m: "Il s'arrêtera au milieu de vos barrières. Passez au tour suivant." };
    const w = copie(j);
    w.gd = 0;
    robot(E, w, 2);
    /* sans barrière utile aux yeux des cadres, on entoure la case où il s'arrêtera */
    if (!j.nf.length && !w.nf.length) {
      const p = chemin(j, j.m[0]).p,
        f = p.at(-1) ?? j.m[0].i;
      const V = voisins(j)[f];
      w.nf = V.filter((i) => passe(j, i) && !p.includes(i) && !j.m.some((z) => z.i == i)).slice(0, barres(j));
    }
    const cib = [...j.nf, ...w.nf.filter((i) => !j.nf.includes(i))];
    if (w.nf.length <= j.nf.length)
      return j.nf.length ? { tour: 1, m: "Il s'arrêtera près de vos barrières. Passez au tour suivant." } : null;
    return {
      cib,
      faits: j.nf,
      q: `Posez d'abord ${plur(w.nf.length - j.nf.length, "barrière")}`,
      m: `${tx(j).le} suivra les points. Touchez les cases jaunes pour lui barrer la route.`,
    };
  },
  montre: (E, j, w) => ({
    K: [
      ...w.m.flatMap((z) =>
        chemin(w, z).p.map((i, n, p) => [i, n == p.length - 1 ? "#f0b91e" : "#efe3b0", tx(j).coul]),
      ),
      ...w.tou.flatMap((id) =>
        w.bt
          .map((b, i) => i)
          .filter((i) => w.bt[i] == id)
          .map((i) => [i, tx(j).coul]),
      ),
      ...Object.keys(w.por).flatMap((id) => abords(w, +id).map((i) => [i, "#197754"])),
      ...(tx(j).pont ? [[j.en, "#c22d25"]] : []),
    ],
    O: w.bar.map((i) => [i, "barriere"]),
    H: w.m.map((z) => [z.i, tx(j).coul, z.n, j.k]),
  }),
};
