/* Le socle des règles : ce que tous les modules utilisent, et rien d'autre.
   Il ne connaît aucun module. C'est vie.js qui les assemble et les inscrit ici, avec `inscrit`, dans l'ordre où leurs effets se combinent.
   Un module de règles importe donc socle.js, jamais vie.js : aucun fichier n'attend plus celui qui l'attend. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";

const AN = 364;

/* ---------- ce que vie.js inscrit */
const MODULES = {
  effets: [] /* modules dont modifs(E) donne les effets en cours : [{ cle, v }] */,
  avantCarte: [] /* (E, carte) => vrai si la carte est déjà traitée, ou interdite ici */,
  confiance: [] /* (E, groupe, écart) : appelée après chaque changement de confiance */,
};
export const inscrit = (o) => {
  for (const k in o) MODULES[k].push(...o[k]);
};

/* ---------- les textes que chaque module complète */
/* les questions posées au joueur, et les notions de son carnet */
export const CARTES = {};
export const NOTIONS = {};
export const texte = (z, E) => (typeof z == "function" ? z(E) : z);

/* ---------- les effets : une clé, une valeur, une durée en jours */
/* ces clés sont des points, qui s'ajoutent ; toutes les autres sont des facteurs, qui se multiplient */
const PTS = new Set(["fat", "tut", "soi", "med", "usa", "dot", "decl"]);
export function effet(E, cle, v, j = 9999) {
  (E.tmp ??= []).push({ cle, v, fin: E.t + j });
  calcule(E);
}
/* réunit tous les effets en cours dans E.m */
export function calcule(E) {
  E.tmp = (E.tmp || []).filter((z) => z.fin > E.t);
  const m = {};
  for (const { cle, v } of [...E.tmp, ...MODULES.effets.flatMap((m) => m.modifs(E))])
    m[cle] = PTS.has(cle) ? (m[cle] || 0) + v : (m[cle] ?? 1) * v;
  E.m = m;
}

/* ---------- la confiance de quatre groupes, de 0 à 100 : soi (soignants), med (médecins), usa (habitants), tut (ARS) */
export const conf = (E, k, v) => {
  if (k == "med" && E.medH != null) E.medH = Math.max(0, Math.min(100, E.medH + v));
  if (k == "usa" && E.usaH != null) E.usaH = Math.max(0, Math.min(100, E.usaH + v));
  E.conf[k] = Math.max(0, Math.min(100, E.conf[k] + v));
  for (const f of MODULES.confiance) f(E, k, v);
};

/* ---------- les cartes et le carnet */
/* pose une question au joueur ; elle paraît avec ses effets à l'écran */
export function pose(E, k) {
  if (MODULES.avantCarte.some((f) => f(E, k))) return;
  const c = { id: E.nid++, k, t0: E.t, fin: E.t + CARTES[k].j, ...(E.tri ? { l: E.tri.f } : {}) };
  CARTES[k].avant?.(E);
  E.cartes.push(c);
  E.ev.push(["carte", c.id]);
}
/* note une notion au carnet. Rend 1 la première fois */
export const apprends = (E, k) => {
  E.carnet ??= [];
  if (NOTIONS[k] && !E.carnet.includes(k)) {
    E.carnet.push(k);
    return 1;
  }
  return 0;
};

/* ---------- le hasard propre à chaque partie : la même question donne toujours la même réponse, entre 0 et 1 */
export const de1 = (E, s) => {
  let h = E.grain || 0;
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/* ---------- le budget */
/* combien de règles de travail peuvent tenir ensemble */
export const emplacements = (E) => Math.min(4, 1 + M.annee(E));
/* le budget de l'année à venir, d'après celle qui finit */
export function prevoit(E) {
  const p = E.passe.at(-1);
  if (!p)
    return null; /* la base part d'une année pleine : ce qu'un service ouvert en cours d'année a rapporté et coûté est ramené à douze mois */
  let rec = p.rec,
    pers = p.pers + p.int,
    med = p.med,
    ch = p.ch;
  const t0 = E.t - AN;
  for (const b of E.bats) {
    const d = (b.dates || [])[0];
    if (!b.ok || d == null || d <= t0 + 7 || !b.c0 || b.k == "arb") continue;
    const f = Math.min(4, AN / Math.max(60, E.t - d)) - 1;
    rec += b.c0.rec * f;
    pers += b.c0.pers * f;
    med += b.c0.vari * f;
    ch += SERV[b.k].ch * b.niv * (1 - (E.t - d) / AN);
  }
  return {
    act: 0,
    pers: 0,
    dep: 0,
    base: {
      rec,
      dot: M.DOT(E) + (E.m?.dot || 0),
      pers,
      dep: med + ch,
      am: Math.max(
        p.am,
        E.bats.reduce((s, b) => s + (b.val || 3000) / 28, 0),
      ),
      fin: E.dette.reduce((s, d) => s + d.reste * 0.035, 0),
    },
  };
}
