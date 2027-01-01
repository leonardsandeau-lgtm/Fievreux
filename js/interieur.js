/* L'intérieur d'un service : le toit s'ouvre, un étage à la fois. Chaque lit est un vrai lit, chaque patient un vrai patient. */
import * as T from "./trois.js";
import { R, B, J, V, V2, BL, FE, VI, OR, RO, CI, CR, MA, rep, Lot, vide, groupe } from "./formes.js";
import { T as P, places, baties, convertis } from "./moteur.js";
import { SERV } from "./donnees.js";
import { allure } from "./decor.js";
const BOIS = "#c98d63",
  GRI = "#9c9b95",
  SOLS = {
    urg: "#f0d9d4",
    med: "#d9e3f0",
    ger: "#f3e4bd",
    chir: "#cfe3d8",
    bloc: "#cde8df",
    ima: "#d8e6f0",
    lab: "#ecd6e6",
    smr: "#f2dcc9",
    hdj: "#dbe8f2",
    mat: "#f6dde6",
    rea: "#ddd5ea",
    dia: "#f0d6d3",
    uhcd: "#f0ddd4",
    psy: "#dcdff0",
    ped: "#cfe9ec",
    pal: "#e3e8d2",
    dim: "#e2dfd6",
    rh: "#f3e2b4",
    ifsi: "#d5deee",
    log: "#d9d6cc",
  };
export const etagesDe = (b, et) => et;
/* les places d'un étage : même partage que les fenêtres de la façade */
export const parEtage = (b, et) => Math.max(1, Math.ceil(baties(b) / et));
/* qui occupe quel lit : un patient garde le sien tant qu'il est là */
const LITS = new Map();
export function occupants(E, b) {
  let L = LITS.get(b.id);
  if (!L) LITS.set(b.id, (L = []));
  const la = new Map();
  for (const p of E.pats)
    if ((p.b == b.id && (p.et == "soin" || p.et == "bloque")) || (p.base == b.id && p.b != b.id))
      if (!(p.siege && b.k == "urg")) la.set(p.id, p);
  for (let i = 0; i < L.length; i++) if (L[i] && !la.has(L[i])) L[i] = 0;
  const pris = new Set(L);
  for (const id of la.keys())
    if (!pris.has(id)) {
      let i = b.k == "urg" ? convertis(E, b) : 0;
      while (L[i]) i++;
      L[i] = id;
    }
  return Array.from({ length: Math.max(baties(b), L.length) }, (_, i) => la.get(L[i]) || null);
}

/* les patients du circuit assis, trois fauteuils par box converti */
const SIEGES = new Map();
export function assises(E, b) {
  if (b.k != "urg") return [];
  let L = SIEGES.get(b.id);
  if (!L) SIEGES.set(b.id, (L = []));
  const la = new Map();
  for (const p of E.pats)
    if (p.siege && ((p.b == b.id && p.et != "file" && p.et != "marche") || p.base == b.id)) la.set(p.id, p);
  for (let i = 0; i < L.length; i++) if (L[i] && !la.has(L[i])) L[i] = 0;
  const pris = new Set(L);
  for (const id of la.keys())
    if (!pris.has(id)) {
      let i = 0;
      while (L[i]) i++;
      L[i] = id;
    }
  return L.map((i) => la.get(i) || null);
}

export function interieur(S, { pousse, qui, M4, mat }) {
  const g = groupe(0, 0, 0, S);
  g.visible = false;
  let cur = null,
    cle = "",
    AG = [],
    PT = [],
    AP = [];
  /* le mobilier d'une place, tête au mur. s : le sens (−1 au fond, 1 devant). etat : occupé, prêt, sans équipe, fermé */
  const place = (q, k, x, z, s, l, etat, n) => {
    if (etat == "a") {
      for (const a of [-1, 0, 1]) {
        const u = x + a * l * 0.31;
        q.bo(0.36, 0.26, 0.4, CI, u, 0.1, z)
          .bo(0.36, 0.5, 0.1, CI, u, 0.2, z + s * 0.24)
          .bo(0.05, 0.16, 0.4, FE, u - 0.2, 0.3, z)
          .bo(0.05, 0.16, 0.4, FE, u + 0.2, 0.3, z);
      }
      q.bo(0.3, 0.4, 0.24, BOIS, x, 0, z - s * 0.62).cy(0.025, 1.3, GRI, x + l * 0.44, 0, z + s * 0.45, 0.025, 5);
      return;
    }
    const ferme = etat == "f",
      nu = etat == "x",
      drap = ferme ? "#8d8b85" : nu ? "#b9b6ae" : BL,
      c = SERV[k].c,
      Z = (d) => z + s * d;
    if (k == "bloc") {
      q.bo(0.7, 0.12, 1.7, "#55554f", x, 0.62, z)
        .bo(0.62, 0.1, 1.6, drap, x, 0.74, z)
        .cy(0.14, 0.62, GRI, x, 0, z)
        .cy(0.62, 0.12, nu || ferme ? GRI : "#fff1c4", x, 1.95, z, 0.5, 18, nu || ferme ? 0 : 1)
        .bo(0.08, 0.9, 0.08, GRI, x + 0.9, 1.2, Z(0.7))
        .bo(0.9, 0.08, 0.08, GRI, x + 0.5, 2.05, Z(0.35))
        .bo(0.55, 1.1, 0.45, "#dfe7ea", x + 1.05, 0, Z(0.3))
        .bo(0.4, 0.3, 0.06, V2, x + 1.05, 0.75, Z(0.05))
        .bo(1.1, 0.75, 0.5, "#dfe7ea", x - 1.15, 0, Z(0.4));
      rep(5, (i) => q.bo(0.12, 0.05, 0.3, GRI, x - 1.5 + i * 0.18, 0.76, Z(0.4)));
      return;
    }
    if (k == "ima") {
      const m = n % 3;
      if (m == 0)
        q.to(0.55, 0.2, BL, x, 0.8, Z(0.2), 0).bo(0.42, 0.12, 1.5, CI, x, 0.5, z).bo(0.4, 0.5, 0.5, GRI, x, 0, Z(-0.3));
      else if (m == 1)
        q.bo(0.5, 0.5, 1.4, "#dfe7ea", x, 0, z)
          .bo(0.5, 0.06, 1.4, drap, x, 0.5, z)
          .bo(0.1, 1.7, 0.1, GRI, x + 0.4, 0, z)
          .bo(0.8, 0.12, 0.12, GRI, x + 0.1, 1.6, z)
          .bo(0.34, 0.25, 0.34, FE, x, 1.38, z);
      else
        q.bo(0.5, 0.45, 1.2, drap, x - 0.15, 0.1, z)
          .bo(0.4, 0.95, 0.4, "#dfe7ea", x + 0.42, 0, Z(0.1))
          .bo(0.36, 0.3, 0.05, "#0a1536", x + 0.42, 0.98, Z(0.1), 0.4);
      return;
    }
    if (k == "lab") {
      q.bo(l * 0.86, 0.62, 0.6, "#eceae3", x, 0, Z(0.25))
        .bo(l * 0.9, 0.06, 0.66, "#6f7f8c", x, 0.62, Z(0.25))
        .bo(0.4, 0.42, 0.34, BL, x - 0.22, 0.68, Z(0.3))
        .bo(0.28, 0.18, 0.04, nu ? "#3b4252" : V2, x - 0.22, 0.82, Z(0.1))
        .cy(0.07, 0.2, "#c2409a", x + 0.2, 0.68, Z(0.2), 0.05, 8)
        .cy(0.07, 0.26, J, x + 0.36, 0.68, Z(0.3), 0.05, 8)
        .cy(0.13, 0.4, GRI, x, 0, Z(-0.4));
      return;
    }
    if (k == "dia" || k == "hdj") {
      q.bo(0.55, 0.36, 0.8, ferme ? GRI : c, x, 0.1, z)
        .bo(0.55, 0.62, 0.16, ferme ? GRI : c, x, 0.36, Z(0.42))
        .bo(0.1, 0.2, 0.8, FE, x - 0.32, 0.36, z)
        .bo(0.1, 0.2, 0.8, FE, x + 0.32, 0.36, z);
      if (k == "dia")
        q.bo(0.32, 1.05, 0.32, "#eceae3", x + 0.02 + 0.44 * (n % 2 ? -1 : 1) * 0.9, 0, Z(0.55)).bo(
          0.24,
          0.2,
          0.04,
          nu ? "#3b4252" : V2,
          x + 0.4 * (n % 2 ? -1 : 1),
          0.76,
          Z(0.37),
        );
      else q.cy(0.025, 1.35, GRI, x + 0.4, 0, Z(0.4), 0.025, 5).bo(0.16, 0.24, 0.06, CI, x + 0.4, 1.2, Z(0.4));
      return;
    }
    /* un lit */
    q.bo(0.56, 0.16, 1.24, GRI, x, 0.18, z)
      .bo(0.54, 0.13, 1.2, drap, x, 0.34, z)
      .bo(0.6, 0.5, 0.06, ferme ? GRI : BOIS, x, 0.2, Z(0.62))
      .bo(0.5, 0.26, 0.05, ferme ? GRI : BOIS, x, 0.2, Z(-0.62));
    if (etat == "l" || etat == "e")
      q.bo(0.4, 0.09, 0.24, "#e9f2f8", x, 0.47, Z(0.42)).bo(
        0.56,
        0.05,
        0.62,
        etat == "e" ? "#d8b36a" : c,
        x,
        0.47,
        Z(-0.22),
      );
    if (ferme) {
      q.bo(0.5, 0.16, 0.9, "#77756e", x, 0.47, z);
      return;
    }
    /* pédiatrie : des barrières basses, un jouet, le lit du parent à côté */
    if (k == "ped") {
      for (const a of [-0.29, 0.29]) q.bo(0.03, 0.16, 0.9, [J, CI, RO, V2][n % 4], x + a, 0.4, Z(-0.05));
      q.bo(0.3, 0.2, 0.85, [CI, RO, J][n % 3], x + l * 0.36, 0.04, Z(-0.1)).bo(
        0.26,
        0.07,
        0.2,
        BL,
        x + l * 0.36,
        0.24,
        Z(0.2),
      );
      if (n % 2) q.bl(0.13, [R, J, B][n % 3], x - 0.42, 0.16, Z(-0.55), 8);
      else q.bo(0.16, 0.16, 0.16, [V2, OR, RO][n % 3], x - 0.42, 0.03, Z(-0.5), n);
    }
    /* psychiatrie : une chambre simple, un fauteuil, un livre. Rien au mur */
    if (k == "psy")
      q.bo(0.34, 0.26, 0.34, c, x + l * 0.36, 0.04, Z(-0.4))
        .bo(0.34, 0.34, 0.09, c, x + l * 0.36, 0.2, Z(-0.24))
        .bo(0.18, 0.04, 0.13, [J, R, V2][n % 3], x - 0.4, 0.45, Z(0.5));
    /* soins palliatifs : une lampe, une plante, de la place pour deux proches */
    if (k == "pal") {
      q.bo(0.36, 0.26, 0.95, "#8a9a68", x + l * 0.35, 0.04, Z(-0.25))
        .bo(0.1, 0.36, 0.95, "#6f8050", x + l * 0.35 + 0.17, 0.12, Z(-0.25))
        .cy(0.02, 0.55, FE, x - 0.42, 0.4, Z(0.5), 0.02, 5)
        .cy(0.14, 0.16, "#fff1c4", x - 0.42, 0.92, Z(0.5), 0.09, 10);
      if (n % 2 == 0) q.cy(0.09, 0.2, MA, x - 0.42, 0.03, Z(-0.5), 0.09, 8).bl(0.17, V, x - 0.42, 0.36, Z(-0.5), 7);
    }
    if (k == "uhcd")
      q.bo(0.3, 0.24, 0.05, "#0a1536", x + 0.42, 1.05, Z(0.52))
        .bo(0.2, 0.04, 0.06, nu ? GRI : V2, x + 0.42, 1.13, Z(0.48))
        .cy(0.025, 1.05, GRI, x + 0.42, 0, Z(0.52), 0.025, 5);
    if (k == "rea")
      q.bo(0.3, 1.25, 0.26, "#dfe7ea", x + 0.42, 0, Z(0.5))
        .bo(0.34, 0.26, 0.05, "#0a1536", x + 0.42, 1.25, Z(0.45))
        .bo(0.24, 0.05, 0.06, nu ? GRI : V2, x + 0.42, 1.35, Z(0.41))
        .cy(0.025, 1.5, GRI, x - 0.42, 0, Z(0.5), 0.025, 5)
        .bo(0.12, 0.2, 0.08, CI, x - 0.42, 1.3, Z(0.5))
        .bo(0.12, 0.2, 0.08, RO, x - 0.42, 1.02, Z(0.5));
    else if (k == "mat")
      q.bo(0.3, 0.3, 0.42, "#cfe6f2", x + 0.44, 0.36, Z(-0.1))
        .bo(0.26, 0.08, 0.36, n % 2 ? RO : CI, x + 0.44, 0.56, Z(-0.1))
        .bo(0.05, 0.36, 0.05, GRI, x + 0.44, 0, Z(-0.1));
    else if (k == "chir" || k == "med" || k == "urg")
      q.cy(0.025, 1.3, GRI, x + 0.38, 0, Z(0.45), 0.025, 5).bo(0.14, 0.22, 0.06, CI, x + 0.38, 1.12, Z(0.45));
    else if (k == "ger" || k == "smr")
      q.bo(0.3, 0.34, 0.3, k == "ger" ? OR : V2, x + 0.44, 0, Z(-0.35))
        .bo(0.3, 0.3, 0.06, k == "ger" ? OR : V2, x + 0.44, 0.34, Z(-0.2))
        .cy(0.07, 0.16, MA, x - 0.42, 0.42, Z(0.5), 0.09, 7)
        .bl(0.12, V, x - 0.42, 0.66, Z(0.5), 6)
        .bo(0.22, 0.42, 0.22, BOIS, x - 0.42, 0, Z(0.5));
    if (k != "ger" && k != "smr" && k != "rea") q.bo(0.2, 0.42, 0.24, BOIS, x - 0.4, 0, Z(0.5));
  };
  /* les pièces sans lit d'un étage : repos des équipes, pharmacie, plateau de rééducation */
  const annexe = (q, k, x, z, s, l, n) => {
    const Z = (d) => z + s * d;
    if (k == "smr" && n % 2 == 0) {
      for (const a of [-0.25, 0.25]) {
        q.bo(l * 0.9, 0.05, 0.05, GRI, x, 0.75, Z(a));
        rep(3, (i) => q.bo(0.05, 0.75, 0.05, GRI, x - l * 0.4 + i * l * 0.4, 0, Z(a)));
      }
      return;
    }
    if (n % 3 == 0) {
      q.cy(0.34, 0.05, BOIS, x, 0.46, z, 0.34, 12)
        .cy(0.05, 0.46, FE, x, 0, z)
        .bo(0.24, 0.28, 0.24, J, x - 0.38, 0, Z(0.3))
        .bo(0.24, 0.28, 0.24, R, x + 0.36, 0, Z(-0.3))
        .cy(0.05, 0.1, BL, x, 0.51, z, 0.05, 8);
    } else if (n % 3 == 1) {
      q.bo(l * 0.85, 1.25, 0.3, "#eceae3", x, 0, Z(0.55));
      rep(6, (i) =>
        q.bo(
          0.16,
          0.18,
          0.1,
          [R, B, J, V2, OR, VI][i],
          x - l * 0.3 + (i % 3) * 0.26,
          0.35 + ((i / 3) | 0) * 0.42,
          Z(0.37),
        ),
      );
    } else
      q.bo(l * 0.7, 0.5, 0.4, "#6f7f8c", x, 0, Z(0.5))
        .bo(0.34, 0.26, 0.05, FE, x, 0.62, Z(0.5))
        .cy(0.13, 0.3, FE, x, 0, Z(-0.05), 0.13, 8);
  };
  /* les services d'appui : pas de lit, des métiers */
  const atelier = (q, k, h, e) => {
    const w = h * 2;
    if (k == "dim") {
      rep(6, (i) => {
        const x = -h + 0.75 + ((i % 3) * (w - 1.5)) / 2,
          z = i < 3 ? -0.55 : 0.95;
        q.bo(1, 0.06, 0.55, BOIS, x, 0.5, z)
          .bo(0.9, 0.5, 0.06, GRI, x, 0, z - 0.2)
          .bo(0.42, 0.3, 0.05, "#0a1536", x, 0.62, z - 0.1)
          .bo(0.34, 0.2, 0.02, CI, x, 0.67, z - 0.07)
          .cy(0.14, 0.32, B, x, 0, z + 0.42, 0.14, 8);
      });
      rep(3, (i) => {
        q.bo(1, 1.25, 0.3, "#eceae3", -h + 0.75 + (i * (w - 1.5)) / 2, 0, -h + 0.25);
        rep(12, (j) =>
          q.bo(
            0.12,
            0.3,
            0.2,
            [R, B, J, V][(i + j) % 4],
            -h + 0.4 + (i * (w - 1.5)) / 2 + (j % 6) * 0.14,
            0.12 + ((j / 6) | 0) * 0.55,
            -h + 0.35,
          ),
        );
      });
    } else if (k == "rh" && e == 0) {
      rep(3, (i) => {
        const x = -h + 0.9 + (i * (w - 1.8)) / 2;
        q.cy(0.42, 0.06, BOIS, x, 0.48, 0.8, 0.42, 14).cy(0.05, 0.48, FE, x, 0, 0.8);
        rep(3, (j) =>
          q.cy(
            0.13,
            0.3,
            [R, B, J][(i + j) % 3],
            x + Math.cos(j * 2.1) * 0.62,
            0,
            0.8 + Math.sin(j * 2.1) * 0.62,
            0.13,
            8,
          ),
        );
        q.cy(0.12, 0.04, BL, x, 0.54, 0.8, 0.15, 10);
      });
      q.bo(w * 0.7, 0.6, 0.45, "#eceae3", -0.3, 0, -h + 0.35)
        .bo(w * 0.72, 0.06, 0.5, "#6f7f8c", -0.3, 0.6, -h + 0.35)
        .bo(0.5, 1.3, 0.45, CR, h - 0.4, 0, -h + 0.35)
        .cy(0.12, 0.2, R, -0.8, 0.66, -h + 0.35);
    } else if (k == "rh") {
      rep(3, (i) =>
        q
          .bo(0.56, 0.3, 1.15, [CI, RO, J][i], -h + 0.6 + i * 0.95, 0, -h + 0.8)
          .bo(0.4, 0.1, 0.24, BL, -h + 0.6 + i * 0.95, 0.3, -h + 0.45),
      );
      q.bo(1.8, 0.03, 1.5, RO, h - 1.2, 0.01, 0.9);
      rep(6, (i) =>
        q.bo(0.2, 0.2, 0.2, [R, J, B, V2][i % 4], h - 1.8 + (i % 3) * 0.5, 0.03, 0.5 + ((i / 3) | 0) * 0.6, i),
      );
      q.bo(1.5, 0.36, 0.55, V, -h + 1, 0, 0.9).bo(1.5, 0.4, 0.16, V, -h + 1, 0.3, 1.2);
    } else if (k == "ifsi") {
      q.bo(w * 0.6, 0.8, 0.06, "#1b4a3a", 0, 0.5, -h + 0.12).bo(w * 0.64, 0.05, 0.16, BOIS, 0, 0.45, -h + 0.16);
      if (e == 0)
        rep(3, (r) =>
          rep(4, (i) =>
            q
              .bo(0.7, 0.05, 0.32, BOIS, -h + 0.7 + (i * (w - 1.4)) / 3, 0.42, -0.5 + r * 0.85)
              .bo(0.05, 0.42, 0.28, GRI, -h + 0.7 + (i * (w - 1.4)) / 3, 0, -0.5 + r * 0.85)
              .cy(0.11, 0.28, [B, R, J][r], -h + 0.7 + (i * (w - 1.4)) / 3, 0, -0.15 + r * 0.85, 0.11, 8),
          ),
        );
      else
        rep(3, (i) => {
          place(q, "med", -h + 0.8 + (i * (w - 1.6)) / 2, 0.3, -1, 1, "l", i);
          q.bl(0.14, "#e8b28c", -h + 0.8 + (i * (w - 1.6)) / 2, 0.62, -0.1, 8);
        });
    } else if (k == "log") {
      rep(3, (r) => {
        q.bo(w * 0.72, 0.05, 0.42, GRI, -0.4, 0.42, -h + 0.5 + r * 1.15).bo(
          w * 0.72,
          0.05,
          0.42,
          GRI,
          -0.4,
          0.92,
          -h + 0.5 + r * 1.15,
        );
        for (const a of [-1, 1]) q.bo(0.05, 1.1, 0.42, B, -0.4 + a * w * 0.36, 0, -h + 0.5 + r * 1.15);
        rep(12, (i) =>
          q.bo(
            0.3,
            0.26 + hh(i, r) * 0.12,
            0.3,
            [MA, BOIS, "#d8b36a", CI, BL][(i + r) % 5],
            -h + 0.75 + (i % 6) * 0.5,
            i < 6 ? 0.02 : 0.48,
            -h + 0.5 + r * 1.15,
          ),
        );
      });
      q.bo(0.6, 0.12, 1, J, h - 0.6, 0.1, 0.6)
        .bo(0.6, 0.9, 0.06, FE, h - 0.6, 0.15, 1.1)
        .bo(0.5, 0.4, 0.5, BOIS, h - 0.6, 0.22, 0.45);
    }
  };
  const hh = (a, b) => {
    const v = Math.sin(a * 91.7 + b * 47.3) * 4375.85;
    return v - Math.floor(v);
  };
  const plan = (b, et) => {
    const D = SERV[b.k],
      w = D.t * P - 0.35,
      h = w / 2,
      pf = D.lits ? parEtage(b, et) : 0,
      cols = b.k == "bloc" ? Math.max(1, pf) : Math.max(D.t == 3 ? 6 : 3, Math.ceil(pf / 2)),
      l = w / cols;
    return {
      D,
      w,
      h,
      pf,
      cols,
      l,
      pos: (i) =>
        b.k == "bloc"
          ? [-h + l * (i + 0.5), -h + 1.6, -1]
          : [-h + l * ((i % cols) + 0.5), i < cols ? -h + 0.86 : h - 0.86, i < cols ? -1 : 1],
    };
  };
  function bati(E, b, e, et, Q, occ) {
    vide(g);
    const pl = plan(b, et),
      { w, h, l, cols, pf, D } = pl,
      q = new Lot(),
      n = baties(b),
      cx = (b.x + D.t / 2) * P,
      cz = (b.z + D.t / 2) * P;
    g.position.set(cx, 0.06, cz);
    const sol = SOLS[b.k] || "#e2dfd6";
    q.bo(w + 0.3, 0.1, w + 0.3, "#8d8b85", 0, -0.06, 0).bo(w, 0.04, w, sol, 0, 0.03, 0);
    if (b.k != "bloc" && pf) q.bo(w, 0.02, w - 3.5 < 0.7 ? 0.7 : w - 3.5, CR, 0, 0.065, 0);
    /* les deux murs du fond restent hauts, ceux de devant s'abaissent. Q : le quart d'où l'on regarde */
    const hauts = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ].map(([x, z]) => (x * Q[0] + z * Q[1] > 0 ? 0.22 : 1.5)),
      mur = D.c;
    [
      [0, -h - 0.06, w + 0.24, 0.12],
      [0, h + 0.06, w + 0.24, 0.12],
      [-h - 0.06, 0, 0.12, w + 0.24],
      [h + 0.06, 0, 0.12, w + 0.24],
    ].forEach(([x, z, a, c], i) => {
      const H = hauts[i];
      q.bo(a, H, c, "#f3f0e6", x, 0.02, z).bo(a + 0.02, 0.08, c + 0.02, mur, x, H, z);
      if (H > 1) {
        const long = i < 2;
        rep(cols > 3 ? 5 : 3, (j) => {
          const u = -w / 2 + ((j + 0.5) * w) / (cols > 3 ? 5 : 3);
          q.bo(
            long ? 0.62 : 0.05,
            0.55,
            long ? 0.05 : 0.62,
            "#bfe0f2",
            long ? u : x + (x < 0 ? 0.06 : -0.06),
            0.72,
            long ? z + (z < 0 ? 0.06 : -0.06) : u,
          );
        });
      }
    });
    let i = 0,
      libre = places(E, b) - occ.filter(Boolean).length;
    const cv = b.k == "urg" ? convertis(E, b) : 0,
      etats = occ.map((p, j) =>
        !p && j < cv
          ? "a"
          : p
            ? p.b == b.id
              ? "o"
              : "e"
            : libre-- > 0
              ? "l"
              : i++ < Math.max(0, b.ouv - places(E, b))
                ? "x"
                : "f",
      );
    if (pf) {
      const tot = b.k == "bloc" ? cols : cols * 2;
      for (let s = 0; s < tot; s++) {
        const [x, z, o] = pl.pos(s),
          k = e * pf + s;
        if (s < pf && k < n) place(q, b.k, x, z, o, l, etats[k] ?? "f", s);
        else annexe(q, b.k, x, z, o, l, s + e);
        /* une cloison par chambre de deux ; un rideau aux urgences */
        const c = s % cols;
        if (c && (b.k == "bloc" || b.k == "urg" || b.k == "rea" || c % 2 == 0 || s >= pf)) {
          const dev = o * Q[1] > 0,
            H = dev ? 0.3 : b.k == "bloc" ? 1.1 : 0.95;
          q.bo(
            0.05,
            H,
            b.k == "bloc" ? 3 : 1.55,
            b.k == "urg" ? [CI, V2][c % 2] : "#f3f0e6",
            x - l / 2,
            0.03,
            b.k == "bloc" ? z : o * (h - 0.78),
          );
        }
      }
      if (b.k != "bloc") {
        q.bo(1.5, 0.5, 0.42, D.c, 0, 0.05, 0)
          .bo(1.56, 0.06, 0.48, CR, 0, 0.55, 0)
          .bo(0.32, 0.24, 0.05, FE, -0.35, 0.64, 0, 0.3)
          .bo(0.2, 0.1, 0.16, BL, 0.4, 0.61, 0)
          .bo(0.5, 0.42, 0.28, "#eceae3", h - 0.7, 0.05, 0.25)
          .bo(0.52, 0.05, 0.3, B, h - 0.7, 0.47, 0.25)
          .cy(0.13, 0.2, MA, -h + 0.35, 0.05, 0, 0.16, 8)
          .bl(0.24, V, -h + 0.35, 0.45, 0, 8);
      } else {
        q.bo(w, 0.02, 1.9, CR, 0, 0.065, h - 1)
          .bo(1.4, 0.55, 0.4, D.c, -h + 1.2, 0.05, h - 0.9)
          .cy(0.2, 0.5, GRI, h - 1.2, 0.05, h - 0.8, 0.2, 12);
        rep(4, (j) => q.bo(0.1, 0.5, 0.06, V2, h - 2.6 + j * 0.28, 0.7, h - 0.12));
      }
    } else atelier(q, b.k, h, e);
    q.fin(g);
    PT = [];
    return pl;
  }
  return {
    g,
    actif: () => cur,
    ouvre(id, e = 0) {
      cur = { id, e };
      cle = "";
      AG = [];
      g.visible = true;
    },
    etage(e) {
      if (cur) {
        cur.e = e;
        cle = "";
        AG = [];
      }
    },
    ferme() {
      cur = null;
      g.visible = false;
      vide(g);
      PT = [];
    },
    /* appelé à chaque image, après les gens du dehors */
    image(E, b, et, t, dt, vit, Q) {
      if (!cur) return;
      const e = (cur.e = Math.min(cur.e, et - 1)),
        occ = occupants(E, b),
        k = [
          b.id,
          e,
          et,
          b.niv,
          b.ouv,
          places(E, b),
          b.k == "urg" ? convertis(E, b) : 0,
          Q,
          occ.map((p) => (p ? (p.b == b.id ? 1 : 2) : 0)).join(""),
        ].join();
      if (k != cle) {
        cle = k;
        cur.pl = bati(E, b, e, et, Q, occ);
      }
      const pl = cur.pl,
        { x: X, z: Z } = g.position;
      PT = [];
      AP = [];
      if (pl.pf) {
        for (let s = 0; s < pl.pf; s++) {
          const p = occ[e * pl.pf + s];
          if (!p || p.b != b.id) continue;
          const [x, z, o] = pl.pos(s),
            a = allure(p.id, p.k),
            assis = b.k == "dia" || b.k == "hdj";
          if (b.k == "lab" || (b.k == "ima" && s % 3 == 9)) continue;
          const y = 0.06 + (b.k == "bloc" ? 0.86 : b.k == "ima" ? 0.58 : assis ? 0.42 : 0.46);
          pousse(
            "dc",
            a.v == "#e9e4d6" ? CI : SERV[b.k].c == J ? a.v : SERV[b.k].c,
            X + x,
            y,
            Z + z,
            o < 0 ? 0 : Math.PI,
          );
          pousse("dt", a.t, X + x, y, Z + z, o < 0 ? 0 : Math.PI);
          pousse("dh", a.c, X + x, y, Z + z, o < 0 ? 0 : Math.PI);
          if (p.et == "bloque" || p.aval) pousse("dm", J, X + x, y + 1.15 + Math.sin(t * 3 + s) * 0.07, Z + z, t);
          PT.push([p.id, X + x, Z + z]);
        }
      }
      if (b.k == "urg" && pl.pf) {
        const cv = convertis(E, b),
          n = baties(b);
        if (cv)
          assises(E, b).forEach((p, i) => {
            if (!p || p.b != b.id) return;
            const k = (i / 3) | 0,
              s = k - e * pl.pf;
            if (s < 0 || s >= pl.pf || occ[k]) return;
            const [x, z, o] = pl.pos(s),
              u = X + x + ((i % 3) - 1) * pl.l * 0.31,
              a = allure(p.id, p.k);
            qui(u, Z + z - o * 0.04, o < 0 ? 0 : Math.PI, { ...a, canne: 0 }, -0.04, 0.86, 1);
            PT.push([p.id, u, Z + z]);
          });
      }
      /* les équipes de service : une personne présente pour six agents, comme dans une vraie maquette sur vingt-quatre heures */
      const nt = Math.max(b.s ? 1 : 0, Math.round((b.s + (b.is || 0)) / 6.05)),
        ns = nt < et ? (e < nt ? 1 : 0) : Math.floor(nt / et) + (e < nt % et ? 1 : 0),
        nm = e == 0 || b.m > 5 ? Math.max(b.m ? 1 : 0, Math.round(b.m / 4)) : 0;
      cur.nt = nt;
      while (AG.length < ns + nm)
        AG.push({ x: (Math.random() - 0.5) * pl.w * 0.8, z: 0, r: 0, f: [], w: Math.random() * 3, i: AG.length });
      AG.length = ns + nm;
      for (const a of AG) {
        if (vit) {
          if (a.w > 0) a.w -= dt;
          else if (!a.f.length) {
            const n = pl.pf && b.k != "bloc" ? (Math.random() * pl.cols * 2) | 0 : -1;
            if (n >= 0) {
              const [x, z, o] = pl.pos(n);
              a.f = [
                [a.x, o * 0.38],
                [x + pl.l * 0.36, o * 0.38],
                [x + pl.l * 0.36, z - o * 0.3],
              ].map(([u, v], i) => (i ? [u, v] : [a.x, Math.sign(a.z || 1) * 0.38]));
              a.f.splice(1, 0, [a.x, o * 0.38]);
              a.v = o < 0 ? Math.PI : 0;
              a.pose = pl.pf ? -Math.PI / 2 : 0;
            } else {
              const h = pl.h - 0.5;
              a.f = [
                [a.x, 0.35],
                [(Math.random() * 2 - 1) * h, 0.35],
              ];
              if (b.k == "bloc") {
                const [x, z] = pl.pos(a.i % pl.cols);
                a.f = [
                  [a.x, 1.6],
                  [x + (a.i % 2 ? 0.62 : -0.62), 1.6],
                  [x + (a.i % 2 ? 0.62 : -0.62), z + ((a.i % 3) - 1) * 0.4],
                ];
                a.pose = a.i % 2 ? -Math.PI / 2 : Math.PI / 2;
              } else a.pose = Math.random() * 6;
            }
          }
          let d = dt * 1.15;
          while (d > 0 && a.f.length && a.w <= 0) {
            const [u, v] = a.f[0],
              dx = u - a.x,
              dz = v - a.z,
              l = Math.hypot(dx, dz);
            if (l <= d) {
              a.x = u;
              a.z = v;
              d -= l;
              a.f.shift();
              if (!a.f.length) {
                a.w = 3 + Math.random() * 6;
                a.but = a.pose;
              }
            } else {
              a.x += (dx / l) * d;
              a.z += (dz / l) * d;
              a.but = Math.atan2(dx, dz);
              d = 0;
            }
          }
        }
        let q = (a.but ?? 0) - a.r;
        q = Math.atan2(Math.sin(q), Math.cos(q));
        a.r += q * Math.min(1, dt * 8);
        const med = a.i >= ns,
          al = allure(a.i * 7 + b.id * 3);
        qui(
          X + a.x,
          Z + a.z,
          a.r,
          { ...al, canne: 0, h: Math.max(0.95, al.h), v: med ? BL : b.k == "bloc" ? V2 : "#8fd0c4" },
          0.05 + (vit && a.f.length && a.w <= 0 ? Math.abs(Math.sin(t * 8 + a.i)) * 0.05 : 0),
          0.92,
          1,
        );
        AP.push([X + a.x, Z + a.z, { t: med ? "med" : "equipe", b: b.id, i: a.i, n: a.i * 7 + b.id * 3 }]);
      }
    },
    points: () => PT,
    agents: () => AP,
    lit: () => cur,
  };
}
