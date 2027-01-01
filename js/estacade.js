/* L'estacade des accords : chaque accord signé, chaque dossier voté, chaque alliance pose un objet sur un ponton de bois, le long de la rive sud.
   Rien n'est à placer ni à payer : c'est la mémoire des décisions, visible de tous. Un clic rappelle ce qui a été signé. */
import * as T from "./trois.js";
import { rep, R, B, J, V, V2, BL, FE, OR, CI, MA, RO, Lot } from "./formes.js";
import { N, pont } from "./donnees.js";
import { COOP } from "./coop.js";
import { DOSSIERS } from "./gens.js";
import { PACTES } from "./duo.js";
import * as TR from "./trio.js";
const G = "#8d8b85",
  BOIS = "#c98d63",
  BOIS2 = "#a8703f",
  ALU = "#dfe3e6",
  P = 2.2,
  PAS = 1.62;
/* ce qui est signé, dans l'ordre : accords entre maisons, dossiers votés, alliances. Chez un autre joueur, sa liste est reçue toute faite */
export const MAXT = 12;
export const traces = (E) => {
  if (E.vuP) return E.est || [];
  const L = [];
  TR.liens(E).forEach((d, i) => {
    for (const k in d.pac || {}) if (PACTES[k]) L.push({ k: "p_" + k, n: d.lui, i });
  });
  for (const z of E.coop || []) L.push({ k: z.k });
  for (const k in E.pol?.fait || {}) if (DOSSIERS[k] && !DOSSIERS[k].par && OBJ["d_" + k]) L.push({ k: "d_" + k });
  return L.slice(0, MAXT);
};
/* les places : à droite du pont d'abord, puis à gauche, jamais devant un embarcadère ni devant le second pont */
export function places(E, mi) {
  const i = mi || E.ile,
    c0 = pont(E),
    occ = [
      ...(E.acc?.en || []).filter((a) => ((a.c / N) | 0) == E.ile.z1).map((a) => a.c % N),
      ...(E.acc?.p2 && ((E.acc.p2.c / N) | 0) == E.ile.z1 ? [E.acc.p2.c % N] : []),
    ],
    bon = (x) => !occ.some((o) => Math.abs((o + 0.5) * P - x) < 4.2),
    L = [],
    z = (i.z1 + 1) * P + 1.35;
  for (let x = (c0 + 2.9) * P; x < (i.x1 + 1) * P - 0.4; x += PAS) if (bon(x)) L.push([x, z]);
  for (let x = (c0 - 4.6) * P; x > i.x0 * P + 0.4; x -= PAS) if (bon(x)) L.push([x, z]);
  return L;
}
const OBJ = {
  ehpad: (q) => {
    q.bo(0.5, 0.06, 0.45, BOIS, -0.2, 0.4, 0).bo(0.5, 0.55, 0.06, BOIS, -0.2, 0.45, -0.22);
    for (const s of [-0.22, 0.22]) q.to(0.36, 0.025, BOIS2, -0.2 + s, 0.42, 0, 1.571, 0, 6.28);
    q.bo(0.34, 0.55, 0.3, MA, 0.42, 0.08, 0.05)
      .bo(0.3, 0.1, 0.2, R, 0.42, 0.63, 0.05)
      .cy(0.035, 0.24, R, 0.42, 0.73, 0.05, 0.035, 6)
      .geo(new T.CylinderGeometry(0.05, 0.05, 0.34, 8), R, 0.42, 0.79, 0.05, 0, 0, 1.571);
  },
  ville: (q) => {
    q.bo(0.09, 0.75, 0.09, BOIS2, 0, 0.08, 0)
      .bo(0.42, 0.34, 0.62, J, 0, 0.8, 0)
      .geo(new T.CylinderGeometry(0.21, 0.21, 0.62, 14, 1, false, -1.571, 3.142), J, 0, 1.14, 0, 0, 1.571)
      .bo(0.3, 0.03, 0.02, FE, 0, 1.02, 0.32)
      .bo(0.34, 0.24, 0.02, BL, 0.04, 0.93, 0.36, 0.2)
      .bo(0.05, 0.2, 0.03, R, 0.24, 1.05, 0.1);
  },
  achats: (q) => {
    q.bo(1, 0.1, 0.9, BOIS2, 0, 0.08, 0);
    rep(8, (i) =>
      q.bo(
        0.4,
        0.32,
        0.38,
        ["#c99f6b", "#d8b083"][i % 2],
        -0.24 + (i % 2) * 0.46,
        0.18 + (i >> 2) * 0.33,
        -0.2 + ((i >> 1) % 2) * 0.42,
      ),
    );
    q.bo(0.98, 0.68, 0.05, V2, 0, 0.18, 0.03).bo(0.05, 0.68, 0.9, V2, 0, 0.18, 0);
  },
  tele: (q) => {
    q.bo(1.05, 0.8, 0.1, FE, 0, 0.55, -0.1)
      .bo(0.92, 0.66, 0.03, "#bfe6f2", 0, 0.62, -0.04, 0, 1)
      .bl(0.15, BL, -0.12, 1, -0.02, 10)
      .bo(0.05, 0.4, 0.03, BL, -0.12, 0.68, -0.01);
    rep(3, (i) => q.bo(0.34 - i * 0.05, 0.03, 0.03, BL, -0.12, 0.76 + i * 0.08, -0.01));
    q.bo(0.28, 0.5, 0.02, "#5b7fa8", 0.28, 0.7, -0.02)
      .bo(0.07, 0.5, 0.07, G, -0.35, 0.08, -0.1)
      .bo(0.07, 0.5, 0.07, G, 0.35, 0.08, -0.1);
  },
  avance: (q) => {
    q.cy(0.045, 1.5, BL, -0.25, 0.08, 0, 0.045, 8);
    for (const [y, c, s] of [
      [1.3, B, 0.1],
      [1.05, OR, -0.1],
    ])
      q.bo(0.7, 0.18, 0.05, c, -0.25 + s, y, 0.04);
    q.bo(0.5, 0.36, 0.24, "#7a4a2a", 0.32, 0.08, 0.2)
      .bo(0.2, 0.04, 0.05, "#55331c", 0.32, 0.47, 0.2)
      .bo(0.16, 0.05, 0.02, BL, 0.32, 0.25, 0.33)
      .bo(0.05, 0.16, 0.02, BL, 0.32, 0.195, 0.33);
  },
  prison: (q) => {
    q.bo(1, 1.15, 0.14, "#a9a59a", 0, 0.08, -0.1).bo(0.6, 0.62, 0.16, "#33506e", 0, 0.45, -0.1);
    rep(4, (i) => q.cy(0.025, 0.62, FE, -0.21 + i * 0.14, 0.45, 0, 0.025, 6));
    q.bo(0.3, 0.26, 0.14, J, 0.3, 0.1, 0.3).to(0.1, 0.025, ALU, 0.3, 0.38, 0.3, 0, 0, 3.14);
  },
  linge: (q) => {
    for (const s of [-0.6, 0.6]) q.cy(0.035, 1.15, BOIS2, s, 0.08, 0, 0.035, 6);
    q.bo(1.2, 0.02, 0.02, FE, 0, 1.15, 0);
    rep(3, (i) =>
      q.geo(
        new T.BoxGeometry(0.34, 0.6, 0.02),
        [BL, "#bfe0ee", BL][i],
        -0.38 + i * 0.38,
        0.84,
        0.03,
        0,
        0.09 * (i - 1),
      ),
    );
    q.bo(0.42, 0.22, 0.3, CI, 0.2, 0.08, 0.42);
  },
  simu: (q) => {
    q.bo(1.15, 0.08, 0.5, ALU, 0, 0.5, 0).bo(1.05, 0.09, 0.44, BL, 0, 0.58, 0);
    for (const s of [-0.45, 0.45]) q.bo(0.05, 0.42, 0.4, G, s, 0.08, 0);
    q.bl(0.13, "#e9b48c", -0.4, 0.78, 0, 10)
      .bo(0.5, 0.16, 0.3, V2, -0.02, 0.67, 0)
      .bo(0.35, 0.1, 0.24, "#e9b48c", 0.4, 0.67, 0)
      .bo(0.18, 0.16, 0.02, BL, -0.4, 1, 0);
  },
  organes: (q) => {
    q.bo(0.6, 0.35, 0.5, MA, 0, 0.08, 0)
      .bo(0.66, 0.4, 0.5, B, 0, 0.43, 0)
      .bo(0.7, 0.1, 0.54, BL, 0, 0.83, 0)
      .bo(0.3, 0.03, 0.06, G, 0, 0.93, 0)
      .bl(0.09, R, -0.07, 0.66, 0.26, 8)
      .bl(0.09, R, 0.07, 0.66, 0.26, 8)
      .geo(new T.ConeGeometry(0.14, 0.2, 4), R, 0, 0.55, 0.26, 0.785, 3.14);
  },
  monde: (q) => {
    q.cy(0.3, 0.1, BOIS2, 0, 0.08, 0, 0.22, 16)
      .cy(0.04, 0.3, J, 0, 0.18, 0, 0.04, 8)
      .bl(0.42, "#4f8fc4", 0, 0.9, 0, 18);
    rep(6, (i) =>
      q.bl(0.17, "#4f9f5c", Math.cos(i * 1.3) * 0.32, 0.9 + Math.sin(i * 2.1) * 0.24, Math.sin(i * 1.3) * 0.32, 7),
    );
    q.to(0.48, 0.025, J, 0, 0.9, 0, 0.5, 0.35);
  },
  essais: (q) => {
    q.bo(0.95, 0.07, 0.34, BOIS, 0, 0.35, 0).bo(0.95, 0.07, 0.34, BOIS, 0, 0.1, 0);
    for (const s of [-0.44, 0.44]) q.bo(0.06, 0.55, 0.34, BOIS, s, 0.08, 0);
    rep(5, (i) =>
      q
        .cy(0.065, 0.62, "#d8eef6", -0.32 + i * 0.16, 0.17, 0, 0.065, 10)
        .cy(0.07, 0.3, ["#6a3f9c", OR, V2, R, B][i], -0.32 + i * 0.16, 0.17, 0, 0.07, 10),
    );
  },
  rares: (q) => {
    q.cy(0.38, 0.1, BOIS2, 0, 0.08, 0, 0.38, 18)
      .cy(0.02, 0.45, "#3f8a5a", 0, 0.18, 0, 0.02, 6)
      .bl(0.1, J, 0, 0.68, 0, 8);
    rep(6, (i) => q.bl(0.09, "#6a3f9c", Math.cos(i * 1.047) * 0.13, 0.68, Math.sin(i * 1.047) * 0.13, 7));
    q.to(0.34, 0.015, "#cfe3ee", 0, 0.6, 0).to(0.34, 0.015, "#cfe3ee", 0, 0.6, 0, 1.571);
    q.to(0.34, 0.015, "#cfe3ee", 0, 0.28, 0, 0, 1.571).bl(0.05, ALU, 0, 0.97, 0, 6);
  },
  p_achats: (q, c) => {
    for (const [s, k] of [
      [-0.3, c],
      [0.3, "#197754"],
    ]) {
      q.bo(0.44, 0.34, 0.6, ALU, s, 0.3, 0)
        .bo(0.46, 0.05, 0.62, k, s, 0.64, 0)
        .bo(0.4, 0.03, 0.05, k, s, 0.8, -0.36)
        .bo(0.04, 0.25, 0.04, k, s - 0.18, 0.6, -0.34)
        .bo(0.04, 0.25, 0.04, k, s + 0.18, 0.6, -0.34);
      for (const a of [-0.16, 0.16]) for (const b of [-0.22, 0.22]) q.bl(0.05, FE, s + a, 0.13, b, 6);
      rep(3, (i) => q.bo(0.14, 0.16, 0.14, [BL, R, J][i], s - 0.1 + (i % 2) * 0.18, 0.62, -0.15 + i * 0.15));
    }
  },
  p_pool: (q, c) => {
    q.bo(0.9, 1.15, 0.4, "#b9c3c9", 0, 0.08, -0.1).bo(0.02, 1.1, 0.42, G, 0, 0.1, -0.1);
    for (const [s, k] of [
      [-0.23, c],
      [0.23, "#197754"],
    ])
      q.bo(0.3, 0.62, 0.06, BL, s, 0.4, 0.15)
        .bo(0.3, 0.08, 0.07, k, s, 0.94, 0.15)
        .bo(0.07, 0.5, 0.07, BL, s - 0.18, 0.48, 0.15, 0)
        .bo(0.07, 0.5, 0.07, BL, s + 0.18, 0.48, 0.15);
  },
  p_vitrine: (q, c) => {
    for (const s of [-0.5, 0.5]) q.bo(0.07, 0.5, 0.07, G, s, 0.08, 0);
    q.bo(1.25, 0.85, 0.08, BL, 0, 0.55, 0)
      .bo(0.6, 0.75, 0.03, c, -0.29, 0.6, 0.05)
      .bo(0.55, 0.75, 0.03, "#197754", 0.3, 0.6, 0.05)
      .bl(0.12, J, -0.1, 1, 0.1, 9)
      .bl(0.12, J, 0.1, 1, 0.1, 9)
      .geo(new T.ConeGeometry(0.19, 0.28, 4), J, 0, 0.86, 0.1, 0.785, 3.14);
  },
  p_front: (q, c) => {
    q.cy(0.3, 0.34, R, 0, 0.08, 0.15, 0.3, 16)
      .cy(0.31, 0.04, J, 0, 0.1, 0.15, 0.31, 16)
      .cy(0.31, 0.04, J, 0, 0.4, 0.15, 0.31, 16)
      .cy(0.28, 0.02, BL, 0, 0.43, 0.15, 0.28, 16);
    for (const [s, k] of [
      [1, c],
      [-1, "#197754"],
    ])
      q.geo(new T.CylinderGeometry(0.025, 0.025, 1.7, 6), BL, 0, 0.85, -0.15, 0, 0, s * 0.4).bo(
        0.5,
        0.32,
        0.03,
        k,
        -s * 0.5,
        1.28,
        -0.15,
      );
  },
  d_unique: (q) => {
    q.bo(1, 0.1, 0.75, MA, 0, 0.08, 0)
      .geo(new T.BoxGeometry(0.85, 0.12, 0.62), J, 0, 0.3, 0, 0.1)
      .geo(new T.BoxGeometry(0.85, 0.07, 0.62), BL, 0, 0.4, 0, 0.1)
      .geo(new T.BoxGeometry(0.87, 0.03, 0.64), J, 0, 0.45, 0, 0.1)
      .bo(0.35, 0.03, 0.14, BL, 0, 0.465, 0.1, 0.1)
      .bo(0.5, 0.42, 0.04, FE, 0, 0.55, -0.28)
      .bo(0.44, 0.34, 0.02, "#5bd0e6", 0, 0.59, -0.25, 0, 1);
  },
  d_poles: (q) =>
    rep(4, (i) => {
      const a = i * 1.571 + 0.785,
        x = Math.cos(a) * 0.34,
        z = Math.sin(a) * 0.34;
      q.cy(0.2, 0.35 + i * 0.14, [R, B, J, V2][i], x, 0.08, z, 0.2, 14)
        .cy(0.13, 0.02, FE, x, 0.43 + i * 0.14, z, 0.02, 10)
        .cy(0.09, 0.04, "#f0c94a", x, 0.45 + i * 0.14, z, 0.09, 10);
    }),
  d_creche: (q) => {
    q.to(0.19, 0.04, FE, 0.3, 0.28, 0.1)
      .to(0.13, 0.035, FE, -0.15, 0.22, -0.1)
      .to(0.13, 0.035, FE, -0.15, 0.22, 0.3)
      .bo(0.5, 0.07, 0.09, R, 0.05, 0.42, 0.1, 0)
      .cy(0.03, 0.35, ALU, 0.3, 0.4, 0.1, 0.03, 6)
      .bo(0.05, 0.05, 0.36, J, 0.3, 0.75, 0.1);
    q.bo(0.24, 0.24, 0.24, B, -0.35, 0.08, -0.45)
      .bo(0.24, 0.24, 0.24, J, -0.08, 0.08, -0.45, 0.2)
      .bo(0.24, 0.24, 0.24, V2, -0.22, 0.32, -0.45, 0.1);
  },
  d_visites: (q) => {
    q.bo(0.8, 1.35, 0.08, BL, 0, 0.08, -0.2)
      .bo(0.62, 1.2, 0.1, "#f5dc9a", 0, 0.08, -0.2, 0, 1)
      .geo(new T.BoxGeometry(0.6, 1.18, 0.05), B, -0.46, 0.68, 0.06, -1)
      .bl(0.04, J, -0.56, 0.66, 0.25, 6);
    q.geo(new T.CylinderGeometry(0.16, 0.16, 0.05, 16), BL, 0, 1.62, -0.2, 0, 1.571)
      .bo(0.02, 0.11, 0.07, FE, 0, 1.62, -0.18)
      .bo(0.08, 0.02, 0.07, FE, 0.04, 1.61, -0.18);
  },
  d_parking: (q) => {
    q.bo(0.3, 0.85, 0.3, J, -0.45, 0.08, 0)
      .bo(0.18, 0.16, 0.02, "#5bd0e6", -0.45, 0.66, 0.16)
      .bo(0.14, 0.03, 0.03, FE, -0.45, 0.5, 0.16);
    rep(5, (i) => q.bo(0.2, 0.08, 0.05, i % 2 ? BL : R, -0.2 + i * 0.2, 0.68, 0));
    q.bo(0.24, 0.16, 0.02, BL, 0.25, 0.84, 0.05);
  },
  d_gardes: (q) => {
    q.cy(0.05, 1.1, FE, 0, 0.08, 0, 0.05, 8)
      .bo(0.3, 0.36, 0.3, "#f5dc9a", 0, 1.15, 0, 0, 1)
      .bo(0.36, 0.05, 0.36, FE, 0, 1.12, 0)
      .geo(new T.ConeGeometry(0.28, 0.2, 4), FE, 0, 1.62, 0, 0.785);
    for (const [s, k] of [
      [-0.4, "#c2409a"],
      [0.4, "#197754"],
    ])
      q.bo(0.42, 0.06, 0.3, BOIS2, s, 0.36, 0.2)
        .bo(0.42, 0.3, 0.05, k, s, 0.4, 0.06)
        .bo(0.3, 0.28, 0.05, BOIS2, s, 0.08, 0.2);
  },
  d_sieste: (q) => {
    for (const s of [-0.6, 0.6]) q.cy(0.05, 1, BOIS2, s, 0.08, 0, 0.05, 7);
    rep(9, (i) => {
      const u = i / 8 - 0.5;
      q.geo(new T.BoxGeometry(0.15, 0.03, 0.5), i % 2 ? BL : CI, u * 1.12, 0.42 + u * u * 1.7, 0, 0, 0, u * 1.25);
    });
    q.bo(0.24, 0.1, 0.34, BL, -0.32, 0.63, 0);
  },
};
export function dessine(p, E, mi) {
  const L = traces(E),
    S = places(E, mi),
    q = new Lot();
  if (!L.length) return;
  L.forEach((t, i) => {
    const s = S[i];
    if (!s) return;
    const [x, z] = s;
    /* le ponton : lattes, pieux, bouée */ rep(5, (j) =>
      q.bo(0.3, 0.08, 1.95, (i + j) % 2 ? BOIS : "#bf8557", x - 0.64 + j * 0.32, 0.02, z + 0.1),
    );
    for (const b of [-0.6, 0.9])
      q.cy(0.09, 1.25, "#7a5636", x - 0.66, -1.15, z + b, 0.09, 7).cy(
        0.09,
        1.25,
        "#7a5636",
        x + 0.66,
        -1.15,
        z + b,
        0.09,
        7,
      );
    if (i % 3 == 1) q.to(0.19, 0.06, R, x + 0.72, -0.25, z + 1.08, 1.571 * 0);
    const o = new Lot(),
      c = t.i ? "#6a3f9c" : "#c22d25";
    OBJ[t.k]?.(o, c);
    for (const k of ["a", "b"])
      for (const g of o[k]) {
        g.scale(1.22, 1.22, 1.22);
        g.translate(x, 0, z + 0.15);
        q[k].push(g);
      }
  });
  q.fin(p);
}
/* l'objet sous le curseur, en coordonnées de la scène */
export const sous = (E, x, z, mi) => {
  const L = traces(E),
    S = places(E, mi);
  for (let i = 0; i < L.length; i++)
    if (S[i] && Math.abs(S[i][0] - x) < PAS / 2 && z > S[i][1] - 1.1 && z < S[i][1] + 1.5) return L[i];
  return null;
};
const min = (s) => s.replace(/^./, (c) => c.toLowerCase());
export function fiche(E, t, entete) {
  const [g, k] = t.k.includes("_") ? t.k.split("_") : ["c", t.k];
  if (g == "p") {
    const A = PACTES[k];
    return (
      entete(A.t, "#197754") +
      `<section><p>Alliance avec ${t.n}.</p><p>${A.x}</p><button class="bt" data-du="on:allies">Voir les alliances</button></section>`
    );
  }
  if (g == "d") {
    const D = DOSSIERS[k];
    return (
      entete(D.t, "#152a63") +
      `<section><p>Voté${E.pol?.fait?.[k] ? ` en année ${Math.floor(E.pol.fait[k] / 364) + 1}` : ""}.</p><p>${D.x}</p><button class="bt" data-ec="politique">Voir la politique</button></section>`
    );
  }
  const C = COOP[k];
  return (
    entete(C.t, C.c) +
    `<section><p>Accord avec ${min(C.p)}.</p><p>${C.x}</p><p><b>${C.e}</b></p><button class="bt" data-f="coop">Voir les coopérations</button></section>`
  );
}
