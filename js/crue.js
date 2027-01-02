/* La crue, jouée sur les cases de l'île, tour par tour. L'eau gagne un nombre connu de cases, toujours la plus basse au contact : l'aperçu est donc exact, et un sac ne l'arrête pas, il l'envoie ailleurs.
   Concept essayé et validé par Léonard (fil du comparatif, 02/01/2027), rendu plus difficile à sa demande. Débits, altitudes, prix et dégâts : réglages du jeu. Aucun dessin ici.
   j = E.cs.cr, des nombres et des listes seulement, pour la sauvegarde. Une case est un rang dans le rectangle de l'île : z * w + x. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import { aLocal } from "./reseau.js";

export const NT = 5;
const PART = [0.14, 0.19, 0.22, 0.24, 0.21],
  SECONDE = 2; /* au troisième tour, l'eau entre par une deuxième rive */
const melange = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const xz = (j, i) => [j.x0 + (i % j.w), j.z0 + ((i / j.w) | 0)];
export const rang = (j, x, z) =>
  x < j.x0 || z < j.z0 || x >= j.x0 + j.w || z >= j.z0 + j.h ? -1 : (z - j.z0) * j.w + x - j.x0;
const VO = new Map();
function voisins(j) {
  const k = j.w + "x" + j.h;
  if (!VO.has(k))
    VO.set(
      k,
      Array.from({ length: j.w * j.h }, (_, i) => {
        const x = i % j.w,
          z = (i / j.w) | 0,
          L = [];
        if (x) L.push(i - 1);
        if (x < j.w - 1) L.push(i + 1);
        if (z) L.push(i - j.w);
        if (z < j.h - 1) L.push(i + j.w);
        return L;
      }),
    );
  return VO.get(k);
}
export const bat = (E, id) => E.bats.find((b) => b.id == id);
const malades = (E, b) => E.pats.reduce((n, p) => n + (p.b == b.id && p.et == "soin" && !p.mort ? 1 : 0), 0);
const logi = (E) => E.bats.some((b) => b.k == "log" && M.actif(E, b));
export const PELLE = (j) => (j.lo ? 1 : 2);
/* le poste électrique, posé sur une case d'herbe : tant qu'il est au sec, les étages vivent */
export const POSTE = 1e9;
const LIVRE = 4;
/* une équipe met à l'abri, en un tour, environ un douzième des patients : un grand service ne se déplace pas en une nuit, il faut l'entourer */
const porte = (n) => Math.max(5, Math.round(n / 9 / 5) * 5);
export const reste = (j, id) => Math.max(0, (j.pm[id] || 0) - (j.et[id] || 0));

/* ---------- le terrain du jour */
function terrain(E, s, D) {
  const r = melange(s),
    I = E.ile,
    w = I.x1 - I.x0 + 1,
    h = I.z1 - I.z0 + 1,
    j = { x0: I.x0, z0: I.z0, w, h, al: [], bt: [], en: [], db: [] },
    cotes = ["ouest", "nord", "est"].sort(() => r() - 0.5),
    a = r() * 6,
    b = r() * 6,
    pente = { ouest: [0.16, 0], est: [-0.16, 0], nord: [0, 0.16] }[cotes[0]];
  let n = 0;
  for (let i = 0; i < w * h; i++) {
    const x = i % w,
      z = (i / w) | 0,
      g = M.caseA(E, x + I.x0, z + I.z0);
    j.al[i] = Math.round(
      100 *
        (1.6 +
          pente[0] * (x - w / 2) +
          pente[1] * (z - h / 2) +
          0.42 * Math.sin(x * 0.8 + a) +
          0.42 * Math.cos(z * 0.8 + b) +
          r() * 0.25),
    );
    const B = g < 0 ? bat(E, -g) : null;
    /* hors de l'île, ou sur la tête du pont : l'eau n'y compte pas */
    j.bt[i] = g == null || g >= 5 ? -1 : B && B.k != "arb" ? B.id : 0;
    if (!j.bt[i]) n++;
  }
  const rive = (c) => {
    const L = [];
    for (let k = 1; k < (c == "nord" ? w : h) - 4; k++) {
      const T = [0, 1, 2].map((d) => (c == "nord" ? k + d : (k + d) * w + (c == "est" ? w - 1 : 0)));
      if (T.every((i) => !j.bt[i])) L.push(T);
    }
    return L.length ? L[(r() * L.length) | 0] : [0, 1, 2].map((d) => (c == "nord" ? 3 + d : (3 + d) * w));
  };
  j.en = [rive(cotes[0]), rive(cotes[1])];
  j.co = [cotes[0], cotes[1]];
  /* assez loin de la première rive, et contre un bâtiment */
  const loin = (i, c) =>
      Math.min(...c.map((k) => Math.abs((k % w) - (i % w)) + Math.abs(((k / w) | 0) - ((i / w) | 0)))),
    V = voisins(j),
    L = j.al
      .map((a, i) => [i, loin(i, j.en[0]), loin(i, j.en[1])])
      .filter(
        ([i, a, b]) =>
          !j.bt[i] &&
          a > 3 &&
          b > 2 &&
          a < 9 &&
          M.caseA(E, j.x0 + (i % w), j.z0 + ((i / w) | 0)) === 0 &&
          V[i].some((k) => j.bt[k] > 0),
      );
  j.pe = L.length ? L[(r() * L.length) | 0][0] : -1;
  if (j.pe >= 0) j.bt[j.pe] = POSTE;
  const tot = Math.min(150, (n + 20) * 0.46 * D);
  j.db = PART.map((p) => Math.max(4, Math.round(tot * p)));
  return j;
}
export function cree(E, de, D, guide) {
  const S = E.bats.filter((b) => b.ok && !b.som && SERV[b.k].g == "soin" && malades(E, b) > 0),
    pm = {};
  for (const b of S) pm[b.id] = malades(E, b);
  const tot = Object.values(pm).reduce((a, b) => a + b, 0) || 1,
    s0 = Math.floor(de("crue") * 1e6);
  let meil = null;
  /* douze terrains tirés : on garde celui où l'eau menace, sans tout prendre d'avance */
  for (let v = 0; v < 12; v++) {
    const j = Object.assign(terrain(E, s0 + v * 7919, D), {
      pm,
      eau: [],
      sac: [],
      nf: [],
      ba: [],
      por: {},
      et: {},
      noy: [],
      st: guide ? 2 : LIVRE,
      pa: logi(E) ? 2 : 1,
      lo: logi(E) ? 1 : 0,
      ma: 0,
      eq: 1,
      pr: 0,
      fa: 0,
      po: 0,
      tr: porte(tot),
      ge: aLocal(E, "ele") ? 1 : 0,
      nc: 0,
      gd: guide ? 1 : 0,
      t: 0,
      per: 0,
      to: tot,
    });
    j.rien = bilan(j, NT) / tot;
    /* une issue presque sans perte doit exister : un joueur automatique attentif la cherche */
    let k = j;
    while (k.t < NT) {
      k = copie(k);
      robot(E, k, 2);
      k = avance(k).j;
    }
    j.mi = k.per / tot;
    let e = Math.max(0, 0.6 - j.rien) * 1.5 + Math.max(0, j.mi - 0.12) * 2;
    if (guide) {
      j.cib = cibles(j);
      const m = vus(j, coule(j).eau).filter((k) => pm[k]);
      const w = copie(j);
      if (j.cib) for (const i of j.cib) pose(w, i);
      e += (m.length && j.cib ? 0 : 3) + (j.cib && vus(w, coule(w).eau).filter((k) => pm[k]).length < m.length ? 0 : 1);
    }
    if (!meil || e < meil[0]) meil = [e, j];
    if (e < 0.02) break;
  }
  return meil[1];
}
/* le premier tour de la première crue est montré : les deux sacs qui protègent le plus */
function cibles(j) {
  const L = coule(j).neuves.filter((i) => !j.bt[i]);
  let m = null;
  for (let a = 0; a < L.length; a++)
    for (let b = a + 1; b < L.length; b++) {
      const w = copie(j);
      pose(w, L[a]);
      pose(w, L[b]);
      const r = coule(w),
        v = mouilles(w, vus(w, r.eau)) + r.rompt.length * 50;
      if (!m || v < m[0]) m = [v, [L[a], L[b]]];
    }
  return m?.[1] || null;
}

/* ---------- l'eau */
export const copie = (j) => ({
  ...j,
  eau: [...j.eau],
  sac: [...j.sac],
  nf: [...j.nf],
  ba: [...j.ba],
  por: { ...j.por },
  et: { ...j.et },
  noy: [...j.noy],
});
export const debit = (j) => Math.max(0, Math.round((j.db[j.t] ?? 0) * (j.po ? 0.7 : 1)) + (j.vg || 0));
export function coule(j) {
  const e = new Set(j.eau),
    s = new Set(j.sac),
    ba = new Set(j.ba),
    V = voisins(j),
    ent = j.t >= SECONDE ? [...j.en[0], ...j.en[1]] : j.en[0],
    neuves = [],
    rompt = [];
  let v = debit(j);
  const mur = (i) => j.bt[i] < 0 || (j.bt[i] > 0 && j.por[j.bt[i]] > 0);
  while (v > 0) {
    let m = -1,
      a = 1e9;
    const voit = (i) => {
      if (e.has(i) || s.has(i) || mur(i)) return;
      const h = ba.has(i) ? -300 : j.al[i];
      if (h < a) {
        a = h;
        m = i;
      }
    };
    ent.forEach(voit);
    for (const i of e) V[i].forEach(voit);
    if (m < 0) {
      let d = -1,
        b = 1e9;
      for (const i of s)
        if ((ent.includes(i) || V[i].some((k) => e.has(k))) && j.al[i] < b) {
          b = j.al[i];
          d = i;
        }
      if (d < 0) break;
      s.delete(d);
      rompt.push(d);
      continue;
    }
    e.add(m);
    neuves.push(m);
    v -= ba.has(m) ? 3 : 1;
  }
  return { eau: [...e], sac: [...s], neuves, rompt };
}
/* les bâtiments que l'eau atteint, et qui étaient encore au sec */
export const vus = (j, eau) => {
  const L = new Set();
  for (const i of eau) if (j.bt[i] > 0 && !j.noy.includes(j.bt[i])) L.add(j.bt[i]);
  return [...L];
};
export const mouilles = (j, L) => L.reduce((s, k) => s + reste(j, k), 0);
/* l'état d'après, sans toucher à j */
export function avance(j) {
  const r = coule(j),
    T = vus(j, r.eau),
    k = copie(j);
  k.eau = r.eau;
  k.sac = r.sac;
  k.noy.push(...T);
  k.per += mouilles(j, T);
  /* le poste noyé : plus de courant dans les étages, sauf si un groupe électrogène a été construit au niveau -1 */
  const nuit = T.includes(POSTE) && !j.ge ? 1 : 0;
  let som = 0;
  if (nuit || j.nc)
    for (const b in j.pm) {
      if (!nuit && !T.includes(+b)) continue;
      som += k.et[b] || 0;
      k.pm = { ...k.pm, [b]: k.pm[b] - (k.et[b] || 0) };
      k.et[b] = 0;
    }
  k.per += som;
  if (nuit) k.nc = 1;
  for (const b in k.por) if (--k.por[b] <= 0) delete k.por[b];
  k.st -= k.nf.length;
  k.nf = [];
  k.fa = 0;
  k.po = 0;
  k.vg = 0;
  k.t++;
  k.st += (k.gd && k.t == 1 ? 0 : LIVRE) + (k.ma == 1 ? LIVRE : 0);
  if (k.ma) k.ma = 2;
  if (k.pr == 1) {
    k.pr = 2;
    k.eq++;
  }
  return { j: k, r, T, som };
}
/* patients mouillés si l'on ne fait plus rien pendant n tours */
export function bilan(j, n) {
  let k = j;
  for (let i = 0; i < n && k.t < NT; i++) k = avance(k).j;
  return k.per;
}

/* ---------- les gestes */
export const sacs = (j) => Math.max(0, j.st - j.nf.length);
export const equipes = (j) => Math.max(0, j.eq - j.fa);
export const herbe = (j, i) => i >= 0 && !j.bt[i] && !j.eau.includes(i) && !j.ba.includes(i);
export function pose(j, i) {
  if (j.nf.includes(i)) {
    j.nf = j.nf.filter((k) => k != i);
    j.sac = j.sac.filter((k) => k != i);
    return 1;
  }
  if (sacs(j) < 1 || !herbe(j, i) || j.sac.includes(i)) return 0;
  j.sac.push(i);
  j.nf.push(i);
  return 1;
}
const carre = (j, p) => [p, p + 1, p + j.w, p + j.w + 1];
const libre = (j, p) =>
  p >= 0 &&
  p % j.w < j.w - 1 &&
  ((p / j.w) | 0) < j.h - 1 &&
  carre(j, p).every((i) => herbe(j, i) && !j.sac.includes(i));
/* un bassin prend quatre cases autour de celle que l'on touche */
export const ancre = (j, i) => {
  const x = i % j.w,
    z = (i / j.w) | 0;
  return (
    [
      [x, z],
      [x - 1, z],
      [x, z - 1],
      [x - 1, z - 1],
    ]
      .filter(([a, b]) => a >= 0 && b >= 0)
      .map(([a, b]) => b * j.w + a)
      .find((p) => libre(j, p)) ?? -1
  );
};
/* des lits libres ailleurs, dans un bâtiment encore au sec */
const ailleurs = (E, j, id) =>
  E.bats.reduce(
    (s, b) =>
      s +
      (b.id != id && j.pm[b.id] && SERV[b.k].unite == "lits" && !j.noy.includes(b.id)
        ? Math.max(0, M.places(E, b) - j.pm[b.id])
        : 0),
    0,
  );
/* ce qui empêche un geste. Vide : il est possible */
export function manque(E, j, k, id) {
  const b = id && (id == POSTE ? { k: "poste" } : bat(E, id));
  if (k != "blanc" && equipes(j) < 1) return j.eq > 1 ? "Équipes déjà prises" : "Équipe déjà prise";
  if (["abri", "portes"].includes(k)) {
    if (!b || j.noy.includes(id)) return "Déjà sous l'eau";
    if (k == "abri") {
      if (!j.pm[id]) return "Aucun patient ici";
      if (j.nc) return "Plus de courant dans les étages";
      if (!reste(j, id)) return "Tous à l'abri";
      if ((b.niv || 1) < 2 && ailleurs(E, j, id) - (j.li || 0) < Math.min(j.tr, reste(j, id)))
        return "Un seul niveau, et aucun lit libre ailleurs";
    } else {
      if (j.por[id]) return "Portes déjà barrées";
      if (j.pa < 1) return j.lo ? "Plus de panneaux" : "Plus de panneaux. La logistique en garde un second jeu";
    }
  }
  if (k == "bassin" && j.t < PELLE(j)) return `Pelleteuse au tour ${PELLE(j) + 1}`;
  if (k == "pompes" && !aLocal(E, "pom")) return "Pompes à construire au niveau -1";
  if (k == "pompes" && j.po) return "Elles tournent déjà";
  if (k == "maire" && j.ma) return "Déjà appelé";
  if (k == "blanc" && j.pr) return j.pr > 1 ? "Déclenché" : "L'équipe arrive au prochain tour";
  return "";
}
export function decide(E, j, k, p) {
  if (manque(E, j, k, p)) return 0;
  if (k == "bassin") {
    if (!libre(j, p)) return 0;
    j.ba.push(...carre(j, p));
  } else if (k == "abri") {
    const n = Math.min(j.tr, reste(j, p));
    j.et[p] = (j.et[p] || 0) + n;
    /* un bâtiment d'un seul niveau prend des lits libres ailleurs */ if ((bat(E, p).niv || 1) < 2)
      j.li = (j.li || 0) + n;
  } else if (k == "portes") {
    j.por[p] = 2;
    j.pa--;
  } else if (k == "pompes") j.po = 1;
  else if (k == "maire") j.ma = 1;
  else if (k == "blanc") {
    j.pr = 1;
    return 1;
  } else return 0;
  j.fa++;
  return 1;
}

/* ---------- l'aide du premier jeu : une chose à faire au premier tour, une nouvelle au deuxième, puis liberté */
export function etape(E, j) {
  if (!j.gd) return "";
  if (!j.t && j.cib) return j.cib.every((i) => j.sac.includes(i)) ? "tour" : "sacs";
  if (j.t == 1) {
    if (j.fa) return "tour";
    return vise(E, j) ? "abri" : "";
  }
  return "";
}
/* au deuxième tour, le service le plus menacé qui peut être mis à l'abri */
export const vise = (E, j) =>
  vus(j, coule(j).eau)
    .filter((k) => j.pm[k] && !manque(E, j, "abri", k))
    .sort((a, b) => j.pm[b] - j.pm[a])[0] || 0;

/* ---------- jouer seul, pour les essais et pour les cadres. 1 : au plus pressé ; 2 : regarder deux tours plus loin */
const prix = (j, n) => {
  let k = j,
    s = 0;
  for (let i = 0; i < n && k.t < NT; i++) {
    const a = avance(k);
    s += (a.j.per - k.per) * (1 - i * 0.25) + a.r.rompt.length * 2;
    k = a.j;
  }
  return s;
};
export function robot(E, j, n) {
  if (n < 1) return;
  const men = vus(j, coule(j).eau)
    .filter((k) => reste(j, k))
    .sort((a, b) => reste(j, b) - reste(j, a));
  if (n == 1) {
    if (men[0]) decide(E, j, "abri", men[0]) || decide(E, j, "portes", men[0]);
    for (const i of coule(j).neuves.filter((i) => !j.bt[i])) if (!sacs(j) || !pose(j, i)) break;
    return;
  }
  if (!j.t && E.argent > 200) decide(E, j, "blanc");
  for (let u = equipes(j); u > 0; u--) {
    let m = [prix(j, 3) - 0.5, null];
    const essaie = (k, p) => {
      const w = copie(j);
      if (!decide(E, w, k, p)) return;
      const v = prix(w, 3);
      if (v < m[0]) m = [v, k, p];
    };
    for (const k in j.pm) {
      essaie("abri", +k);
      essaie("portes", +k);
    }
    essaie("portes", POSTE);
    essaie("pompes");
    essaie("maire");
    if (!m[1]) break;
    decide(E, j, m[1], m[2]);
  }
  while (sacs(j)) {
    const V = voisins(j),
      L = new Set(
        coule(j)
          .neuves.flatMap((i) => [i, ...V[i]])
          .filter((i) => herbe(j, i) && !j.sac.includes(i)),
      );
    let m = [prix(j, 2) - 0.01, -1];
    for (const i of L) {
      const w = copie(j);
      pose(w, i);
      const v = prix(w, 2);
      if (v < m[0]) m = [v, i];
    }
    if (m[1] < 0) break;
    pose(j, m[1]);
  }
}

/* ---------- jouer le tour dans la partie : l'eau avance, et ce qu'elle touche le reste.
   x : les outils de la crise (argent, fatigue, arrêt d'un bâtiment). Personne ne meurt d'une crue dans le jeu */
export function tour(E, c, x) {
  const j = c.cr,
    { j: k, r, T, som } = avance(j),
    L = [];
  for (const id of T) {
    const b = bat(E, id);
    if (!b) continue;
    const n = reste(j, id),
      m = (j.pm[id] || 0) - n;
    x.arret(id, n ? 7 : 4, "rez-de-chaussée sous l'eau");
    x.paye(n ? 50 : 25);
    if (n) {
      c.hr++;
      b.fat = Math.min(96, (b.fat || 0) + 8);
      let q = Math.ceil(n / 6);
      for (const p of E.pats)
        if (q && p.b == id && p.et == "soin" && !p.mort) {
          p.f = (p.f || 0) + 1.5;
          q--;
        }
    }
    L.push(
      `${SERV[b.k].nom} sous l'eau : ${n ? `${n} patient${n > 1 ? "s" : ""} mouillé${n > 1 ? "s" : ""}${m ? `, ${m} à l'abri` : ""}` : m ? "tous les patients étaient à l'abri" : "du matériel perdu"}.`,
    );
  }
  if (T.includes(POSTE)) {
    x.paye(40);
    if (som) c.hr++;
    L.unshift(
      j.ge
        ? "Le poste électrique est noyé. Le groupe électrogène du niveau -1 prend le relais."
        : `Le poste électrique est noyé. Plus de courant dans les étages${som ? ` : ${som} patients en danger` : ""}.`,
    );
  }
  c.cr = k;
  return { r, T, L, mou: k.per - j.per };
}
export const total = (j) => j.to;
/* de 0, maîtrisée, à 3, débordée */
export const noteF = (j) => {
  const p = j.per / (total(j) || 1);
  return p <= 0.05 ? 0 : p <= 0.28 ? 1 : p <= 0.55 ? 2 : 3;
};
/* l'état de chaque lieu, pour la carte et pour les rivaux : 0 au sec, 60 menacé, 100 sous l'eau */
export const etats = (j, S) => {
  const m = vus(j, coule(j).eau);
  for (const s of S) {
    s.off = j.noy.includes(s.b) ? 1 : 0;
    s.v = s.off ? 100 : m.includes(s.b) ? 60 : 10;
  }
};
export const phrase = (j) => {
  const n = total(j);
  return `${n - j.per} patients sur ${n} sont restés au sec. Sans rien faire, il y en aurait eu ${Math.round(n * (1 - j.rien))}.`;
};
export const conseil = (j) =>
  j.per > n0(j)
    ? "Les plus grands services ne se déplacent pas en une nuit : ce sont eux qu'il faut entourer de sacs dès le premier tour. Les petits se mettent à l'abri en une fois."
    : j.per
      ? "Un sac de sable n'arrête pas l'eau, il l'envoie ailleurs. Regarder où elle ira au tour suivant compte autant que de la bloquer."
      : "Vous avez choisi par où l'eau passait.";
const n0 = (j) => total(j) * 0.28;

/* ---------- ce que l'écran de crise (cartecrise.js) montre et dit */
const nomB = (E, id) => (id == POSTE ? "Électricité" : SERV[bat(E, id)?.k]?.nom || "Bâtiment"),
  lis = (L) => (L.length > 1 ? L.slice(0, -1).join(", ") + " et " + L.at(-1) : L[0] || ""),
  plur = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
export const VU = {
  but: "Gardez les patients au sec",
  joue: "L'eau monte",
  fin: "Dernier tour",
  rien: "Aucun patient mouillé.",
  zone: ["bassin"],
  libres: ["bassin", "pompes", "maire"],
  act: {
    abri: {
      t: "Mettre à l'abri",
      s: "1 équipe",
      dit(E, j, w, id) {
        const n = reste(j, id) - reste(w, id),
          r = reste(w, id),
          e = (bat(E, id)?.niv || 1) > 1;
        return `${plur(n, "patient")} ${e ? (n > 1 ? "montent à l'étage" : "monte à l'étage") : n > 1 ? "partent vers des lits libres" : "part vers un lit libre"}${r ? `, ${r} restent en bas` : ""}.${e && j.pe >= 0 && !j.ge ? " À l'étage, il leur faut du courant." : ""}`;
      },
    },
    portes: {
      t: "Barrer les portes",
      s: "1 équipe, 1 jeu de panneaux",
      dit: () => "L'eau n'entre pas pendant deux tours. Ensuite, les panneaux cèdent.",
    },
    bassin: {
      t: "Creuser un bassin",
      s: "1 équipe, pelleteuse",
      ou: "Touchez l'herbe : la pelleteuse y creuse un carré de quatre cases.",
      non: "Il faut quatre cases d'herbe libres. Touchez un autre endroit.",
      dit(E, j, w) {
        const n = coule(j).neuves.length - coule(w).neuves.length;
        return n > 0
          ? `Ce bassin retient l'eau : ${plur(n, "case")} de plus ${n > 1 ? "restent" : "reste"} au sec.`
          : "L'eau n'arrive pas ici à ce tour : ce bassin ne change rien pour l'instant.";
      },
    },
    pompes: {
      t: "Lancer les pompes",
      s: "1 équipe",
      dit: (E, j, w) =>
        `${plur(coule(j).neuves.length - coule(w).neuves.length, "case")} de moins sous l'eau à ce tour.`,
    },
    maire: {
      t: "Appeler le maire",
      s: "1 équipe, 4 sacs de plus",
      dit: () => "Le maire envoie quatre sacs de plus au prochain tour. Un seul appel.",
    },
  },
  lieuEn: (j, i) => (j.bt[i] > 0 ? j.bt[i] : 0),
  surLieu: (E, j, id) => (j.noy.includes(id) ? [] : id == POSTE ? ["portes"] : j.pm[id] ? ["abri", "portes"] : []),
  ancre: (j, i) => ancre(j, i),
  touche: (E, j, i) => pose(j, i),
  moyens: (E, j) => {
    const n = sacs(j),
      e = equipes(j),
      p = j.t >= PELLE(j);
    return [
      [
        "sac",
        n ? plur(n, "sac") : "Sacs posés",
        n > 0,
        `Le camion apporte ${LIVRE} sacs par tour. Touchez l'herbe pour en poser un, retouchez-le pour le reprendre.`,
      ],
      [
        "equipe",
        e ? `${plur(e, "équipe")} libre${e > 1 ? "s" : ""}` : j.eq > 1 ? "Équipes prises" : "Équipe prise",
        e > 0,
        `Une équipe fait une action par tour. Elle met ${j.tr} patients à l'abri, barre des portes ou creuse.`,
      ],
      [
        "pelle",
        p ? "Pelleteuse prête" : `Pelleteuse au tour ${PELLE(j) + 1}`,
        p && e > 0,
        p
          ? "La pelleteuse creuse un bassin, avec une équipe."
          : `La pelleteuse arrive au tour ${PELLE(j) + 1}. Elle permettra de creuser un bassin.`,
      ],
    ];
  },
  lieu: (E, j, id) =>
    id == POSTE
      ? "Sans le poste électrique, les patients à l'étage sont en danger."
      : `${nomB(E, id)} : ${reste(j, id)} patients au rez-de-chaussée${j.et[id] ? `, ${j.et[id]} à l'abri` : ""}.`,
  lieux(E, j, w) {
    const m = vus(w, coule(w).eau),
      L = Object.keys(j.pm).map((k) => {
        const id = +k,
          n = reste(w, id),
          no = w.noy.includes(id);
        return [
          id,
          nomB(E, id),
          n,
          no ? "Sous l'eau" : m.includes(id) && n ? "L'eau arrive" : w.et[id] ? `${w.et[id]} à l'abri` : "",
          no ? "k" : m.includes(id) && n ? "r" : !n ? "v" : "",
        ];
      });
    if (j.pe >= 0)
      L.push([
        POSTE,
        "Électricité",
        0,
        w.noy.includes(POSTE) ? "Sous l'eau" : m.includes(POSTE) ? "L'eau arrive" : "",
        w.noy.includes(POSTE) ? "k" : m.includes(POSTE) ? "r" : "j",
        j.pe,
      ]);
    return L;
  },
  dit(E, j, w) {
    const r = coule(w),
      m = vus(w, r.eau),
      P = m.filter((k) => reste(w, k)).sort((a, b) => reste(w, b) - reste(w, a)),
      f = j.t == SECONDE - 1 ? " Au tour suivant, l'eau entrera aussi par les cases rouges." : "";
    if (r.rompt.length) return ["L'eau n'a plus d'issue : elle va emporter un sac." + f, "r"];
    if (m.includes(POSTE) && !w.ge && Object.values(w.et).some((n) => n))
      return ["L'eau va noyer l'électricité : les patients à l'étage seront en danger." + f, "r"];
    if (P.length) return [`L'eau va atteindre : ${lis(P.slice(0, 3).map((k) => nomB(E, k)))}.${f}`, "r"];
    return ["Personne n'est menacé à ce tour." + f, f ? "" : "v"];
  },
  guide(E, j) {
    const e = etape(E, j);
    if (e == "sacs") {
      const n = j.cib.filter((i) => !j.sac.includes(i)).length;
      return {
        cib: j.cib,
        faits: j.sac,
        q: `Posez d'abord ${plur(n, "sac")}`,
        m: n > 1 ? "L'eau arrive. Touchez les deux cases jaunes pour poser vos sacs." : "Encore un sac.",
      };
    }
    if (e == "tour")
      return {
        tour: 1,
        m: j.t ? "Ces patients sont à l'abri. Passez au tour suivant." : "L'eau ira ailleurs. Passez au tour suivant.",
      };
    if (e == "abri") {
      const id = vise(E, j);
      return {
        bat: id,
        act: "abri",
        q: "Mettez d'abord des patients à l'abri",
        m: `L'eau a contourné vos sacs. Touchez : ${nomB(E, id)}.`,
      };
    }
    return null;
  },
  montre: (E, j, w, act) => ({
    pv: coule(w),
    zone: act == "bassin" ? j.al.map((a, i) => i).filter((i) => ancre(j, i) >= 0) : [],
    rive: j.t == SECONDE - 1 ? j.en[1].filter((i) => !w.eau.includes(i)) : [],
  }),
};
