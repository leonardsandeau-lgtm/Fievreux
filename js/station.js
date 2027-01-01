/* La station de métro : elle sort de terre sur l'hôpital, à la place que le joueur lui donne. Prix, distances et effets sont des réglages du jeu. */
import { N } from "./donnees.js";
import * as M from "./moteur.js";
import * as VI from "./territoire.js";
import * as TE from "./terrains.js";
export const TS = 3,
  DUREE = 70,
  PRES = 8;
export const st = (E) => E.sta || null;
const ligne = (E) => VI.niv(E) > 2 || VI.travaux(E)?.n == 3;
export const manque = (E) =>
  st(E)
    ? "La station est déjà placée."
    : ligne(E)
      ? ""
      : VI.taille(E) < 3
        ? `Le métro n'existe que dans une métropole, à partir de ${VI.seuil(E, 3).toLocaleString("fr")} habitants.`
        : "Il faut d'abord la ligne de métro, dans l'écran Ville.";
/* elle touche une allée, pour que les voyageurs aient un chemin */
export const arrivee = (E) => {
  const p = st(E),
    a = p?.ok && allee(E, p.x, p.z);
  return a ? a[1] * N + a[0] : null;
};
const allee = (E, x, z) => {
  for (let i = 0; i < TS; i++)
    for (const [a, b] of [
      [x + i, z - 1],
      [x + i, z + TS],
      [x - 1, z + i],
      [x + TS, z + i],
    ])
      if (M.caseA(E, a, b) === 1) return [a, b];
  return null;
};
export const libre = (E, x, z) => !!TE.libre(E, x, z, TS) && !!allee(E, x, z);
export const coin = (E, c) => {
  const X = c[0] - 1,
    Z = c[1] - 1;
  let b = [X, Z],
    m = 9;
  for (let j = -2; j < 3; j++)
    for (let i = -2; i < 3; i++) {
      const d = Math.hypot(i, j);
      if (d < m && libre(E, X + i, Z + j)) {
        m = d;
        b = [X + i, Z + j];
      }
    }
  return b;
};
/* la distance aux urgences décide de ce que les habitants y gagnent */
export const distance = (E, x, z) => {
  const u = E.bats.find((b) => b.k == "urg");
  return u ? Math.round(Math.abs(u.x - x) + Math.abs(u.z - z)) : 99;
};
const gain = (d) => (d <= PRES ? 4 : 2);
export function pose(E, x, z) {
  if (manque(E) || !libre(E, x, z)) return null;
  const t = VI.travaux(E),
    p = (E.sta = {
      x,
      z,
      t0: E.t,
      f: Math.max(E.t + DUREE, t?.n == 3 ? t.f : 0),
      g: VI.habitants(E) >= VI.seuil(E, 3) * 1.15 ? 2 : 1,
      ok: 0,
    });
  for (let j = 0; j < TS; j++) for (let i = 0; i < TS; i++) E.g[(z + j) * N + x + i] = TE.VENDU;
  E.carte = null;
  E.netV = (E.netV || 0) + 1;
  return p;
}
export const en = (E, x, z) => {
  const p = st(E);
  return p && x >= p.x && x < p.x + TS && z >= p.z && z < p.z + TS ? p : null;
};
export function passe(E) {
  const p = st(E);
  if (p && !p.ok && E.t >= p.f) {
    p.ok = 1;
    E.ev.push([
      "dit",
      "La station de métro ouvre sur l'hôpital. Premier voyageur : un interne endormi, qui a raté son arrêt.",
    ]);
  }
  if (!p && ligne(E) && !E.fait.sta) {
    E.fait.sta = 1;
    E.ev.push(["dit", "Le métro arrive. Choisissez où sortira la station : Faire tourner, puis Station de métro."]);
  }
}
export const modifs = (E) => {
  const p = st(E);
  return p?.ok
    ? [
        ["rec", 1.04],
        ["usa", gain(distance(E, p.x, p.z))],
      ].map(([cle, v]) => ({ cle, v }))
    : [];
};
export const voitures = (E) => (st(E)?.ok ? 0.85 : 1);
export function fiche(E, entete) {
  const p = st(E),
    m = manque(E);
  return (
    entete("Station de métro", "#c22d25") +
    `<section>${p ? (p.ok ? `<p>Le métro s'arrête dans l'hôpital. 4 % de candidats en plus, 15 % de voitures en moins à garer, confiance des habitants +${gain(distance(E, p.x, p.z))}.</p>` : `<p><b>Ouverture dans ${Math.max(1, Math.ceil((p.f - E.t) / 7))} semaines.</b></p>`) : `<p>Elle occupe ${TS} cases sur ${TS} et doit toucher une allée. La ville paie les travaux.</p><p>Dans le jeu : 4 % de candidats en plus et 15 % de voitures en moins à garer. La confiance des habitants gagne 4 points à moins de ${PRES} cases des urgences, 2 points plus loin.</p>${m ? `<p><b>${m}</b></p>` : '<button class="bt j" data-sta>Choisir la place sur la carte</button>'}`}</section>`
  );
}
export const ficheOutil = (E, entete) =>
  entete("Station de métro", "#c22d25") +
  `<section><p><b>Cliquez sur la carte : il faut ${TS} cases sur ${TS}, au bord d'une allée.</b></p><p>À moins de ${PRES} cases des urgences, les habitants y gagnent davantage. La station ne se déplace plus ensuite.</p></section>`;

/* les voyageurs : de la verrière à l'allée, puis retour. Renvoie leurs places à l'instant t */
export const voyageurs = (E, t) => {
  const p = st(E);
  if (!p?.ok) return [];
  const a = allee(E, p.x, p.z);
  if (!a) return [];
  const x0 = p.x + TS / 2,
    z0 = p.z + TS / 2 + 0.1,
    x1 = a[0] + 0.5,
    z1 = a[1] + 0.5;
  return Array.from({ length: 6 }, (_, i) => {
    const u = (t * 0.075 + i / 6 + (i % 3) * 0.05) % 1,
      s = i % 2 ? 1 - u : u;
    return [
      x0 + (x1 - x0) * s + ((i % 3) - 1) * 0.12,
      z0 + (z1 - z0) * s + (i % 2 ? 0.14 : -0.14),
      i,
      Math.atan2((x1 - x0) * (i % 2 ? -1 : 1), (z1 - z0) * (i % 2 ? -1 : 1)),
      Math.min(1, Math.min(u, 1 - u) * 9),
    ];
  });
};
