/* La station de métro : elle sort de terre sur l'hôpital, à la place que le joueur lui donne. Prix, distances et effets sont des réglages du jeu. */
import { N } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as VI from "./territoire.js";
import * as TE from "./terrains.js";
import { pignon } from "./decor.js";
import * as T from "./trois.js";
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

/* ---------- le dessin. Un kiosque de fer forgé, puis une verrière quand la métropole a grandi. Centre en 0, côté w */
export function dessine(q, p, w) {
  const h = w / 2 - 0.2,
    BL = "#f6f5f0",
    FE = "#262624",
    R = "#c22d25",
    VR = p.g > 1 ? FE : "#1b6147",
    VT = "#9fd0e6";
  q.bo(w - 0.3, 0.08, w - 0.3, "#dcd6c8", 0, 0, 0);
  if (!p.ok) {
    q.bo(w - 1.2, 0.05, w - 1.6, "#8a6a45", 0, 0.08, 0);
    for (const s of [-1, 1])
      q.bo(w - 0.4, 0.6, 0.08, s > 0 ? R : BL, 0, 0, s * h).bo(0.08, 0.6, w - 0.4, s > 0 ? BL : R, s * h, 0, 0);
    q.cy(0.14, 4.4, "#f0b91e", h - 0.7, 0, -h + 0.7, 0.14, 5)
      .bo(3.4, 0.2, 0.2, "#f0b91e", h - 2.1, 4.2, -h + 0.7)
      .bo(0.05, 1.8, 0.05, FE, h - 3.3, 2.4, -h + 0.7);
    return;
  }
  /* la trémie, ses escaliers mécaniques, les quais que l'on devine */
  q.bo(w - 2.2, 0.04, 2.3, "#1d222b", 0, 0.08, 0.2);
  for (let i = 0; i < 7; i++)
    q.bo(0.34, 0.05, 1.9, i % 2 ? "#aeb3b8" : "#8f959b", -1.45 + i * 0.36, 0.1 + i * 0.015, 0.2);
  for (const s of [-1, 0, 1]) q.bo(2.7, 0.36, 0.08, s ? BL : "#c9ccd0", -0.2, 0.1, 0.2 + s * 1.05);
  if (p.g > 1) {
    const n = 6;
    for (let i = 0; i <= n; i++) q.to(1.75, 0.06, VR, -2.1 + i * 0.72, 0.35, 0.2, Math.PI / 2, 0, 3.1416);
    q.geo(new T.CylinderGeometry(1.72, 1.72, 4.3, 18, 1, true, 0, Math.PI), VT, 0.06, 0.35, 0.2, 0, 0, Math.PI / 2);
  } else {
    for (const a of [-2, 0, 2]) for (const s of [-1, 1]) q.cy(0.06, 2, VR, a, 0.08, 0.2 + s * 1.35, 0.05, 6);
    q.geo(pignon(3.1, 0.7, 4.7), VT, 0, 2.1, 0.2, Math.PI / 2)
      .bo(4.8, 0.12, 0.12, VR, 0, 2.05, 1.65)
      .bo(4.8, 0.12, 0.12, VR, 0, 2.05, -1.25);
    for (let i = 0; i < 5; i++) q.bl(0.1, VR, -2 + i, 2.25, 1.65, 6);
  }
  /* le mât et son disque */ q.cy(0.07, 3.4, FE, h - 0.5, 0, h - 0.5, 0.06, 6)
    .geo(new T.CylinderGeometry(0.62, 0.62, 0.14, 20), "#f0b91e", h - 0.5, 3.5, h - 0.5, 0.785, Math.PI / 2)
    .geo(new T.BoxGeometry(0.1, 0.62, 0.18), "#17264f", h - 0.72, 3.5, h - 0.28, 0.785)
    .geo(new T.BoxGeometry(0.1, 0.62, 0.18), "#17264f", h - 0.28, 3.5, h - 0.72, 0.785)
    .geo(new T.BoxGeometry(0.1, 0.45, 0.18), "#17264f", h - 0.6, 3.6, h - 0.4, 0.785, 0, 0.6)
    .geo(new T.BoxGeometry(0.1, 0.45, 0.18), "#17264f", h - 0.4, 3.6, h - 0.6, 0.785, 0, -0.6);
  for (const s of [-1, 1])
    q.bo(1, 0.1, 0.36, "#c98d63", s * 1.3, 0.35, -h + 0.6)
      .bo(0.1, 0.3, 0.3, FE, s * 1.3 - 0.35, 0.08, -h + 0.6)
      .bo(0.1, 0.3, 0.3, FE, s * 1.3 + 0.35, 0.08, -h + 0.6);
  q.cy(0.1, 0.8, "#8a4b12", -h + 0.6, 0, h - 0.6, 0.08, 6).bl(0.6, "#4fae88", -h + 0.6, 1.2, h - 0.6, 8);
}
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
