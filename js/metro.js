/* La station de métro, dessinée (règles : station.js). Un kiosque de fer forgé, puis une verrière quand la métropole a grandi. Centre en 0, côté w. */
import { pignon } from "./decor.js";
import * as T from "./trois.js";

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
