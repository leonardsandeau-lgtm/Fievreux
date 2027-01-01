/* L'hôpital de l'autre, tel qu'il est en ce moment. Chacun envoie son plan quand il change, et ses patients cinq fois par seconde.
   L'argent, les coups préparés et la vigilance ne partent jamais : la liste ci-dessous dit tout ce qui se voit. */
import * as M from "./moteur.js";
import { N } from "./donnees.js";
import { traces } from "./estacade.js";
import { pourPlan } from "./trajets.js";
const VU = [
    "ile",
    "mid",
    "px",
    "traits",
    "g",
    "vr",
    "acc",
    "ter",
    "sta",
    "par",
    "rang",
    "coop",
    "et",
    "fl",
    "fx",
    "flux",
    "heli",
    "eau",
    "voisinFerme",
    "ss",
    "inc",
    "pontF",
    "grain",
    "mq",
    "eco",
    "ma",
  ],
  TU = new Set(["file", "fat", "int", "prio", "pq", "pqc", "pqL", "tw", "wt"]);
const GENS = ["id", "k", "i", "et", "dest", "b", "c", "mo", "g", "sort", "fin", "ss", "pas", "dc", "po"];
/* ce qui bouge sans cesse et ne change pas la forme des lieux : envoyé à part, sans redessiner l'hôpital */
const VIF = ["occ", "res", "c", "ass", "salles", "sjM", "sjA", "att", "ab", "oc", "rv"],
  ViF = new Set(VIF);
const sans = (b, S) => Object.fromEntries(Object.entries(b).filter(([k]) => !TU.has(k) && !S.has(k)));
export const plan = (E) => {
  const p = {};
  for (const k of VU) if (E[k] != null && k != "flux") p[k] = E[k];
  p.bats = E.bats.map((b) => sans(b, ViF));
  p.est = traces(E);
  p.tj = pourPlan(E);
  p.pi = E.pol?.gr?.ph || E.nat?.f > E.t ? 1 : 0;
  return JSON.stringify(p);
};
export const compteurs = (E) => ({
  flux: E.flux,
  b: E.bats.map((b) => [b.id, Object.fromEntries(VIF.filter((k) => b[k] != null).map((k) => [k, b[k]]))]),
});
const court = (v) =>
  typeof v == "number" && !Number.isInteger(v) ? Math.round(v * 1e3) / 1e3 : v === false ? 0 : (v ?? 0);
/* les patients : seuls partent ceux qui ont changé depuis le dernier envoi. vus : ce que l'autre a déjà */
export function gens(E, vus) {
  const h = [],
    la = new Set();
  for (const p of E.pats) {
    const a = GENS.map((k) => court(p[k])),
      s = JSON.stringify(a);
    la.add(p.id);
    if (vus.get(p.id) !== s) {
      vus.set(p.id, s);
      h.push(a);
    }
  }
  const x = [];
  for (const id of vus.keys())
    if (!la.has(id)) {
      vus.delete(id);
      x.push(id);
    }
  return { h, x };
}
/* un hôpital à regarder : le même objet d'un message à l'autre, pour que les passants continuent leur chemin */
export function recoit(G, m) {
  if (m.p) {
    let p;
    try {
      p = JSON.parse(m.p);
    } catch {
      return G;
    }
    if (!p?.ile || !Array.isArray(p.bats) || !Array.isArray(p.g)) return G;
    G ??= M.neuf(N);
    const pats = G.vuP ? G.pats : [];
    for (const k of VU) if (k != "flux") delete G[k];
    Object.assign(G, p, { pats, cartes: [], ev: [], carte: null, net: null, vuP: 1, netV: (G.netV || 0) + 1 });
    for (const b of G.bats) b.file = [];
  }
  if (G && m.q) {
    G.flux = m.q.flux;
    const B = new Map(G.bats.map((b) => [b.id, b]));
    for (const [id, v] of m.q.b || []) {
      const b = B.get(id);
      if (b) {
        for (const k of VIF) delete b[k];
        Object.assign(b, v);
      }
    }
  }
  if (G && (m.h || m.p)) {
    const P = new Map(m.z ? [] : G.pats.map((p) => [p.id, p]));
    for (const id of m.x || []) P.delete(id);
    for (const a of m.h || []) {
      const n = Object.fromEntries(GENS.map((k, i) => [k, a[i] || (k == "c" || k == "ss" ? null : a[i])])),
        p = P.get(n.id);
      p ? Object.assign(p, n) : P.set(n.id, n);
    }
    const S = new Set(G.bats.map((b) => b.id));
    G.pats = [...P.values()].filter((p) => p.et != "file" || S.has(p.dest));
    const F = new Map(G.bats.map((b) => [b.id, (b.file = [])]));
    for (const p of G.pats) if (p.et == "file") F.get(p.dest).push(p);
  }
  return G;
}
