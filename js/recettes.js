/* Les recettes, semaine après semaine, et ce qui a changé quand elles baissent. Demande de Léonard : une chute doit s'expliquer dans le jeu.
   E.rc : une ligne par semaine { t, r, s, pl, tr, dh, tj, lg, usa } ; E.rcA : le jour du dernier message. Le tableau compare des mesures, il ne calcule pas de cause. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as TJ from "./trajets.js";
const moy = (L, f) => L.reduce((s, z) => s + f(z), 0) / Math.max(1, L.length),
  un = (v) => v.toLocaleString("fr", { maximumFractionDigits: 1 }),
  SEUIL = 0.12,
  RECENT = 3,
  MAX = 20;
export function passe(E) {
  if (Math.floor(E.t) % 7) return;
  const L = (E.rc ??= []),
    av = (E.rc0 ??= {}),
    s = {};
  if (L.at(-1)?.t == Math.floor(E.t)) return;
  let r = 0;
  for (const b of E.bats) {
    const c = b.c?.rec || 0,
      d = c - (av[b.id] ?? c);
    /* les comptes repartent de zéro au 1er janvier */
    const v = d < 0 ? c : d;
    av[b.id] = c;
    if (v > 0) s[b.k] = Math.round((s[b.k] || 0) + v);
    r += v;
  }
  const neuf = !L.length && !E.rcP;
  E.rcP = 1;
  const tf = E.transf - (E.rcT ?? E.transf);
  E.rcT = E.transf;
  if (neuf) return;
  L.push({
    t: Math.floor(E.t),
    r: Math.round(r),
    s,
    pl: E.bats.reduce((n, b) => n + (SERV[b.k].g == "soin" ? M.places(E, b) : 0), 0),
    tr: tf,
    dh: E.img?.dh || 0,
    tj: TJ.temps(E, "amb").p,
    lg: E.lg?.p?.bra ?? 1,
    usa: Math.round(E.conf.usa),
  });
  if (L.length > MAX) L.shift();
  const b = baisse(E);
  if (b && E.t > (E.rcA || 0) + 84) {
    E.rcA = E.t;
    const c = causes(E)[0];
    E.ev.push([
      "dit",
      `Recettes en baisse de ${Math.round(b * 100)} % en trois semaines.${c ? ` ${c.t} : ${c.a}, puis ${c.b}.` : ""} Le détail est dans Budget.`,
    ]);
  }
}
const deux = (E) => {
  const L = E.rc || [];
  return L.length < RECENT + 4 ? null : [L.slice(-RECENT - 8, -RECENT), L.slice(-RECENT)];
};
/* la part perdue entre les deux mois d'avant et les trois dernières semaines. 0 : rien de net */
export function baisse(E) {
  const D = deux(E);
  if (!D) return 0;
  const a = moy(D[0], (z) => z.r),
    b = moy(D[1], (z) => z.r);
  return a > 20 && b < a * (1 - SEUIL) ? 1 - b / a : 0;
}
/* ce qui s'est dégradé en même temps, du plus net au moins net : { t, a, b, f } */
export function causes(E) {
  const D = deux(E);
  if (!D) return [];
  const v = (f) => [moy(D[0], f), moy(D[1], f)],
    L = [],
    met = (t, [a, b], ecart, dit, f) => ecart > 0.12 && L.push({ t, a: dit(a), b: dit(b), f, e: ecart }),
    tr = v((z) => z.tr),
    pl = v((z) => z.pl),
    dh = v((z) => z.dh),
    tj = v((z) => z.tj),
    lg = v((z) => z.lg),
    us = v((z) => z.usa),
    tot = moy(D[0], (z) => z.r) - moy(D[1], (z) => z.r);
  met(
    "Patients envoyés ailleurs",
    tr,
    tr[1] < 3 ? 0 : (tr[1] - tr[0]) / Math.max(6, tr[0]),
    (x) => `${Math.round(x)} par semaine`,
    "urg",
  );
  met("Places ouvertes", pl, (3 * (pl[0] - pl[1])) / Math.max(1, pl[0]), (x) => `${Math.round(x)}`, "equipes");
  met(
    "Attente d'un scanner",
    dh,
    (dh[1] - dh[0]) / Math.max(2, dh[0]),
    (x) => (x < 1 ? "le jour même" : `${un(x)} jours`),
    "ima",
  );
  met(
    "Temps perdu dans les bouchons",
    tj,
    (tj[1] - tj[0]) / Math.max(6, tj[0]),
    (x) => `${Math.round(x)} min par ambulance`,
    "tj",
  );
  met("Brancards à l'heure", lg, 2 * (lg[0] - lg[1]), (x) => `${Math.round(Math.min(1, x) * 100)} %`, "flux");
  met("Confiance des habitants", us, (us[0] - us[1]) / 40, (x) => `${Math.round(x)}`, "qualite");
  if (tot > 0)
    for (const k of new Set(D[0].flatMap((z) => Object.keys(z.s)))) {
      const z = v((q) => q.s[k] || 0),
        p = (z[0] - z[1]) / tot;
      if (p > 0.3) L.push({ t: `Recettes, ${SERV[k].nom.toLowerCase()}`, a: M1(z[0]), b: M1(z[1]), f: k, e: p * 0.9 });
    }
  return L.sort((a, b) => b.e - a.e).slice(0, 4);
}
const M1 = (x) => `${Math.round(x).toLocaleString("fr")} 000 € par semaine`;
