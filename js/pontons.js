/* Les embarcadères et leurs navettes, dessinés (règles : entrees.js). Repère local : le large vers +z, l'origine au bord de la rive. */
import { KIND } from "./entrees.js";
import { rep, R, J, BL, FE, CI } from "./formes.js";
import * as T from "./trois.js";
export function ponton(q, p) {
  const D = KIND[p.k],
    BO = "#b98a52";
  rep(4, (i) => {
    for (const s of [-1, 1]) q.cy(0.13, 2.1, "#8a6a45", s * 1.15, -1.7, 1 + i * 1.7, 0.13, 6);
  });
  q.bo(2.5, 0.16, p.ok ? 7 : 3.4, BO, 0, -0.16, p.ok ? 3 : 1.2);
  if (!p.ok) {
    q.bo(1.5, 0.5, 1.1, J, 0, 0, 1.6).cy(0.08, 3.4, FE, 0.8, 0, 2.2, 0.06, 6).bo(2.4, 0.12, 0.12, FE, 0, 3.3, 2.2);
    return;
  }
  rep(9, (i) => q.bo(2.5, 0.02, 0.05, "#a07440", 0, 0.005, 0.1 + i * 0.78));
  /* l'abri, couleur du public qu'il sert */
  for (const s of [-0.95, 0.95]) for (const z of [2.1, 4.7]) q.cy(0.07, 2.1, FE, s, 0, z, 0.07, 6);
  q.bo(2.7, 0.18, 3.5, D.c, 0, 2.1, 3.4)
    .bo(0.08, 1.1, 2.3, CI, -1, 0.5, 3.4)
    .bo(0.4, 0.32, 1.9, "#c98d63", -0.7, 0.05, 3.4);
  q.bo(0.12, 2.7, 0.12, FE, 1.25, 0, 0.2).bo(0.16, 0.9, 1.2, D.c, 1.25, 2.1, 0.2);
  /* le signe : un visiteur, une blouse, un calendrier */
  for (const s of [-1, 1]) {
    const X = 1.25 + s * 0.1;
    if (p.k == "pub") q.bo(0.03, 0.3, 0.5, BL, X, 2.25, 0.2).bo(0.03, 0.22, 0.22, BL, X, 2.62, 0.2);
    else if (p.k == "soi") q.bo(0.03, 0.18, 0.6, BL, X, 2.46, 0.2).bo(0.03, 0.6, 0.18, BL, X, 2.25, 0.2);
    else q.bo(0.03, 0.5, 0.6, BL, X, 2.27, 0.2).bo(0.04, 0.12, 0.6, R, X, 2.66, 0.2);
  }
  for (const z of [0.8, 6.3]) q.cy(0.12, 0.45, FE, 1.1, 0, z, 0.1, 6);
  for (const s of [-1, 1]) q.to(0.26, 0.09, FE, s * 1.3, -0.28, 5.6, s * 1.57);
}
export function navette(q, c) {
  q.bo(1.7, 0.55, 4.6, BL, 0, -0.5, 0).bo(1.72, 0.16, 4.62, c, 0, -0.12, 0);
  q.geo(new T.CylinderGeometry(0.85, 0.85, 0.55, 3), BL, 0, -0.225, 2.3, 0);
  q.bo(1.4, 0.8, 2.7, "#9fd0e6", 0, 0.05, -0.5)
    .bo(1.6, 0.12, 3, c, 0, 0.85, -0.5)
    .bo(1.1, 0.7, 0.9, BL, 0, 0.97, 0.2)
    .bo(1.12, 0.3, 0.5, "#33506e", 0, 1.2, 0.5)
    .cy(0.04, 1, FE, 0, 1.6, 0.1, 0.03, 5);
  for (const s of [-1, 1]) q.to(0.2, 0.07, R, s * 0.88, -0.1, -1.6, 1.57);
}
