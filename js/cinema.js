/* Les scènes filmées, côté image : trois plans qui se suivent, puis un dernier après la réponse.
   Les visages, l'heure et le temps qu'il fait sont tirés au sort par partie : la même scène n'a jamais tout à fait la même tête. */
import { FILMS } from "./films.js";
import { VUE, OBJ, QUI, perso, dr, dc, dp, dl, dt, piece, enfant, fenetre, ecranM, rep } from "./vignettes.js";
import * as V from "./socle.js";
const nu = "#262624",
  BL = "#fff",
  R = "#c22d25",
  J = "#f0b91e",
  B = "#23479a",
  V1 = "#197754";
Object.assign(QUI, {
  pompier: ["#e8b28c", "court", "#3a2418", "#1e2a52", "#c22d25", "casque18", "neutre"],
  pompiere: ["#8a5a3c", "queue", "#1e1512", "#1e2a52", "#c22d25", "casque18", "gai"],
  capitaine: ["#f0c9a8", "barbe", "#d2d1cc", "#1e2a52", "#f0b91e", "casque18", "triste"],
  stagiaire: ["#c98d63", "court", "#1e1512", "#1e2a52", "#c22d25", "", "inquiet"],
  regulateur: ["#f0c9a8", "court", "#6b3f22", "#fff", "#23479a", "casque", "las"],
  regulatrice: ["#8a5a3c", "carre", "#1e1512", "#fff", "#23479a", "casque", "neutre"],
  apiculteur: ["#f0c9a8", "barbe", "#9b9b95", "#f6f2e4", "#f0b91e", "", "inquiet"],
  cuisinier: ["#c98d63", "barbe", "#1e1512", "#fff", "#c22d25", "calot", "inquiet"],
  lingere: ["#e8b28c", "chignon", "#6b3f22", "#c2409a", "#fff", "", "triste"],
  brancardier: ["#8a5a3c", "ras", "#1e1512", "#4fae88", "#fff", "badge", "gai"],
  inspecteur: ["#f0c9a8", "court", "#9b9b95", "#55554f", "#fff", "lunettes", "neutre"],
  jardinier: ["#c98d63", "casquette", "#197754", "#197754", "#e9e8e4", "", "gai"],
  acteur: ["#e8b28c", "court", "#1e1512", "#3f7f8c", "#3f7f8c", "stetho", "gai"],
  ancien: ["#f0c9a8", "ras", "#d2d1cc", "#6b5b45", "#fff", "lunettes", "neutre"],
  facteur: ["#e8b28c", "casquette", "#23479a", "#23479a", "#f0b91e", "sac", "gai"],
  sosie: ["#e8b28c", "ras", "#9b9b95", "#6a3f9c", "#fff", "", "inquiet"],
  kine: ["#c98d63", "queue", "#b5651d", "#fff", "#4fae88", "", "gai"],
});
const civiere = () =>
  `<g transform="translate(-56 0)">${dr(0, -34, 112, 9, "#f6f6f3")}${dr(2, -42, 26, 9, BL)}${dp("M34-34C40-46 70-44 104-36V-30H34z", J)}${dr(0, -25, 112, 5, "#9c9b95")}${dl("M16-20L92-4M92-20L16-4", "#8d8b85", 4)}${dc(16, -3, 5, nu)}${dc(94, -3, 5, nu)}</g>`;
const roue = (x, y, r = 13) => dc(x, y, r, nu) + dc(x, y, r * 0.42, "#9c9b95");
/* un camion rouge, de profil */
const rouge = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${dr(0, -58, 112, 58, R)}${dp("M112 0V-50H138L154-26V0z", R)}${dp("M117-44H134L145-26H117z", "#cfe6f2")}${dr(0, -22, 154, 6, J)}${rep(3, (i) => dr(8 + i * 34, -50, 28, 22, "#e9e8e4") + dl(`M${22 + i * 34}-50V-28`, "#9c9b95", 2))}${dr(6, -68, 104, 6, "#c9ccd0")}${rep(7, (i) => dr(12 + i * 14, -68, 3, 6, "#8d8b85"))}${dr(120, -58, 14, 8, "#5aa2ff", 'class="gyro"')}${roue(28, 0)}${roue(126, 0)}</g>`;
Object.assign(VUE, {
  rue: () =>
    dr(0, 0, 360, 240, "#8fc7e6") +
    rep(3, (i) => {
      const x = i * 104 - 14,
        c = ["#efe0c4", "#e2b39a", "#cfd8c4"][i];
      return (
        dr(x, 64 - (i % 2) * 14, 98, 122 + (i % 2) * 14, c) +
        dp(
          `M${x - 6} ${66 - (i % 2) * 14}L${x + 49} ${28 - (i % 2) * 14}L${x + 104} ${66 - (i % 2) * 14}z`,
          ["#b5532f", "#6f7f8c", "#8f3a26"][i],
        ) +
        rep(
          4,
          (k) =>
            dr(x + 14 + (k % 2) * 44, 82 + (k >> 1) * 40 - (i % 2) * 14, 24, 26, "#33506e") +
            dr(x + 12 + (k % 2) * 44, 108 + (k >> 1) * 40 - (i % 2) * 14, 28, 4, BL),
        )
      );
    }).replace(/^/, "") +
    dr(0, 186, 360, 54, "#77787c") +
    dr(0, 182, 360, 8, "#d9d2c1") +
    rep(6, (i) => dr(i * 66, 212, 34, 4, BL)),
  caserne: () =>
    piece(
      "#e9e1d2",
      "#a9a59b",
      dr(0, 30, 360, 10, R) +
        rep(2, (i) => dr(14 + i * 150, 52, 136, 124, "#3a3f49")) +
        dt(30, 24, "CASERNE", nu, 17) +
        rep(
          6,
          (i) =>
            dl(`M${318 + (i % 3) * 14} 70V104`, "#8d8b85", 2) +
            dp(`M${311 + (i % 3) * 14} ${84}h13v22h-13z`, ["#1e2a52", "#262b45"][i % 2]),
        ) +
        dl("M306 70H352", nu, 4),
    ) +
    rouge(12, 184, 0.86) +
    rouge(166, 180, 0.8) +
    `<g class="tete">${dr(296, 40, 6, 136, "#d9c06a")}</g>`,
  regulation: () =>
    piece(
      "#22305a",
      "#182242",
      dr(16, 30, 210, 86, "#0d1730") +
        dp("M30 98L52 60 84 74 110 46 148 58 176 42 208 66 196 102 120 108z", "#2f6f92") +
        rep(6, (i) =>
          dc(
            [60, 98, 128, 160, 186, 84][i],
            [78, 66, 84, 60, 82, 94][i],
            4,
            [R, J, "#4fae88"][i % 3],
            `class="led" style="animation-delay:${i * 0.23}s"`,
          ),
        ) +
        rep(3, (i) => ecranM(240 + (i % 2) * 56, 34 + (i >> 1) * 42, ["#4fae88", J, "#7fb2d9"][i])) +
        dr(0, 176, 360, 12, "#8a4b12"),
    ) +
    rep(
      3,
      (i) =>
        dr(18 + i * 76, 140, 52, 34, "#0d1c47", 'stroke="#9c9b95" stroke-width="3"') +
        rep(3, (k) => dr(24 + i * 76, 146 + k * 8, [34, 24, 30][(i + k) % 3], 3, k ? "#7fb2d9" : J)),
    ),
  ambulance: () =>
    piece(
      "#dfe6e9",
      "#9fb0b8",
      dr(0, 30, 360, 16, R) +
        dr(20, 60, 96, 50, "#33506e") +
        `<g class="bande-h">${dr(30, 84, 30, 4, J)}${dr(80, 72, 20, 4, BL)}</g>` +
        rep(
          3,
          (i) =>
            dr(140 + i * 46, 56, 40, 58, BL, 'stroke="#b9c4c9" stroke-width="3"') +
            dr(148 + i * 46, 66, 24, 8, [R, B, V1][i]) +
            dr(148 + i * 46, 82, 18, 20, "#e9e8e4"),
        ) +
        dl("M60 30V44M64 44h-8v18h8z", "#9c9b95", 3),
    ) +
    `<g class="respire">${dr(20, 170, 170, 10, "#9c9b95")}${dr(22, 150, 166, 20, "#f6f6f3")}${dp("M70 150q40-30 110-6v10H70z", J)}${dc(46, 142, 12, "#c98d63")}${dr(24, 152, 30, 8, BL)}</g>` +
    roue(50, 188, 8) +
    roue(166, 188, 8),
  terrasse: () =>
    dr(0, 0, 360, 240, "#8fc7e6") +
    dc(54, 72, 20, "#fff1c4") +
    `<g class="flotte">${dl("M120 66q8-9 16 0q8-9 16 0M176 84q7-8 14 0q7-8 14 0", nu, 3)}</g>` +
    dr(0, 126, 360, 54, "#3d8db5") +
    dr(0, 150, 360, 28, "#d9d2c1") +
    dr(0, 146, 360, 6, BL) +
    rep(8, (i) => dr(20 + i * 46, 150, 5, 26, BL)) +
    dr(0, 176, 360, 64, "#b9b4a6") +
    dr(24, 96, 54, 80, "#9c9b95") +
    rep(4, (i) => dr(30, 104 + i * 16, 42, 6, "#6f7785")) +
    dr(0, 176, 360, 5, "#8d8b85"),
  nuit: () =>
    dr(0, 0, 360, 240, "#14204a") +
    dc(292, 68, 22, "#f5efd8") +
    dc(302, 62, 19, "#14204a") +
    rep(16, (i) =>
      dc((i * 53) % 360, 40 + ((i * 31) % 70), 1.5, BL, `class="led" style="animation-delay:${i * 0.17}s"`),
    ) +
    dr(0, 110, 360, 70, "#1d2b57") +
    rep(12, (i) => dr(12 + i * 30, 122 + (i % 3) * 14, 14, 14, i % 3 ? "#33436f" : J)) +
    dr(0, 176, 360, 64, "#33406b") +
    dl("M0 92Q90 116 180 92T360 92", nu, 2) +
    rep(9, (i) =>
      dc(20 + i * 40, [98, 104, 102, 96, 93, 97, 103, 102, 95][i], 5, [R, J, "#4fae88"][i % 3], 'class="lampe"'),
    ),
  ascenseur: () =>
    piece(
      "#7a8288",
      "#565d63",
      dr(40, 30, 230, 150, "#b9c0c4") +
        dr(48, 30, 104, 150, "#cfd5d8") +
        dr(158, 30, 104, 150, "#cfd5d8") +
        dl("M155 30V180", "#565d63", 4) +
        dr(286, 80, 38, 70, "#e9e8e4") +
        rep(6, (i) => dc(296 + (i % 2) * 18, 94 + (i >> 1) * 18, 6, i == 3 ? R : "#fff", i == 3 ? 'class="led"' : "")) +
        dr(120, 34, 70, 18, nu) +
        dt(155, 48, "2 ½", J, 14, 'text-anchor="middle" class="led"'),
    ),
  cuisine: () =>
    piece(
      "#dfe9ea",
      "#a9b8bc",
      rep(
        3,
        (i) =>
          dr(14 + i * 78, 40, 70, 8, "#9c9b95") +
          rep(
            4,
            (k) =>
              dc(24 + i * 78 + k * 16, 56, 7, ["#c98d63", "#9c9b95"][k % 2]) +
              dl(`M${24 + i * 78 + k * 16} 48v6`, nu, 2),
          ),
      ) +
        dr(0, 130, 250, 50, "#c9ccd0") +
        rep(3, (i) => dr(16 + i * 78, 140, 62, 34, "#8d8b85") + dc(47 + i * 78, 157, 6, J, 'class="lampe"')),
    ) +
    rep(
      3,
      (i) =>
        `<g class="fumee"><circle cx="${46 + i * 78}" cy="104" r="7" fill="#fff"/><circle cx="${50 + i * 78}" cy="96" r="9" fill="#fff"/></g>` +
        dr(24 + i * 78, 110, 46, 20, "#6f7f8c"),
    ),
});
const chat = () =>
  dp("M-20 0V-22Q-22-40 0-40T20-22V0z", "#e08a1e") +
  dc(0, -46, 14, "#e08a1e") +
  dp("M-13-52L-12-66-3-58zM13-52L12-66 3-58z", "#e08a1e") +
  `<g class="yeux">${dc(-5, -47, 2, nu)}${dc(5, -47, 2, nu)}</g>` +
  dl("M-4-41Q0-38 4-41", nu, 1.6) +
  dl("M20-6Q38-8 34-28", "#e08a1e", 7, 'stroke-linecap="round" class="queue2"') +
  rep(3, (i) => dl(`M${-10 + i * 10}-34v8`, "#b5651d", 3));
const canard = (x, s, c) =>
  `<g transform="translate(${x} 0) scale(${s})"><g class="respire">${dp("M-16-4Q-20-20 0-18L10-20V-4Q0 4-16-4z", c)}${dc(12, -24, 8, c)}${dp("M18-24h10l-10 5z", "#d9641e")}${dc(14, -26, 1.5, nu)}</g></g>`;
Object.assign(OBJ, {
  chat,
  civiere,
  echelle: () =>
    `<g transform="rotate(-14)">${dl("M-14 0V-170M14 0V-170", "#c9ccd0", 5)}${rep(11, (i) => dl(`M-14 ${-10 - i * 15}H14`, "#c9ccd0", 4))}</g>`,
  cle: () =>
    `<g class="tete">${dl("M-20 0L14-44", "#8d8b85", 9, 'stroke-linecap="round"')}${dc(18, -50, 13, "#8d8b85")}${dc(24, -58, 7, "#e9e1d2")}</g>`,
  gateau: () =>
    dr(-36, -24, 72, 24, "#f2a7c0") +
    dr(-36, -28, 72, 8, BL) +
    dr(-24, -46, 48, 20, "#f0d9b0") +
    dr(-24, -50, 48, 7, BL) +
    rep(
      5,
      (i) =>
        dr(-20 + i * 9, -64, 3, 14, [B, R, J, V1, "#6a3f9c"][i]) +
        `<g class="flamme">${dc(-18.5 + i * 9, -68, 3.4, "#e08a1e")}</g>`,
    ),
  note: () =>
    rep(
      3,
      (i) =>
        `<g class="bulle" style="animation-delay:${-i * 1.3}s">${dt(-24 + i * 24, -30 - i * 14, ["♪", "♫", "♩"][i], [J, "#f2a7c0", "#7fc6ee"][i], 34)}</g>`,
    ),
  casquef: () =>
    dp("M-28-6Q-28-44 0-44T28-6z", "#d9dde0") +
    dr(-34, -10, 68, 8, "#d9dde0") +
    dp("M-4-44h8l3-8h-14z", J) +
    dr(-9, -34, 18, 18, R) +
    dt(0, -20, "18", BL, 12, 'text-anchor="middle"'),
  bouquetr: () => "",
  camionr: () => `<g class="flotte">${rouge(-150, 0, 0.95)}</g>`,
  essaim: () =>
    dp("M-22-96Q-30-60 0-48T22-96z", "#8a4b12") +
    rep(
      14,
      (i) =>
        `<g class="poisson" style="animation-duration:${1.4 + (i % 4) * 0.5}s;animation-delay:${-i * 0.3}s">${dc(-44 + ((i * 37) % 88), -120 + ((i * 23) % 90), 3.4, i % 2 ? J : nu)}</g>`,
    ),
  miel: () =>
    rep(
      3,
      (i) =>
        dr(-40 + i * 28, -30, 24, 30, J) + dr(-41 + i * 28, -36, 26, 8, "#8a4b12") + dr(-36 + i * 28, -22, 16, 12, BL),
    ),
  borne: () =>
    `<g transform="rotate(58)">${dr(-9, -52, 18, 52, BL)}${dr(-9, -40, 18, 10, R)}</g>` + dr(-20, -6, 40, 6, "#8d8b85"),
  canards: () => canard(30, 1.5, "#8a5a3c") + rep(6, (i) => canard(-2 - i * 17, 0.55, J)),
  calendrier: () =>
    dr(-26, -72, 52, 66, BL) +
    dr(-26, -72, 52, 14, R) +
    dr(-20, -54, 40, 24, "#7fb2d9") +
    dc(-6, -42, 6, "#c98d63") +
    dc(9, -42, 6, "#8a5a3c") +
    rep(12, (i) => dr(-20 + (i % 6) * 7, -26 + ((i / 6) | 0) * 8, 4, 4, "#9c9b95")),
  piano: () =>
    dr(-70, -86, 132, 14, "#3a2418") +
    dr(-66, -72, 124, 72, "#5a2d1a") +
    dr(-72, -44, 136, 12, BL) +
    rep(13, (i) => dr(-66 + i * 10, -44, 5, 7, nu)) +
    dr(-72, -32, 136, 6, "#3a2418") +
    dr(-30, -70, 44, 20, "#fff"),
  perroquet: () =>
    dr(-2, -52, 4, 52, "#8a4b12") +
    dr(-24, -54, 48, 5, "#8a4b12") +
    `<g class="tete">${dp("M-12-56Q-18-96 2-100T16-70L8-54z", V1)}${dp("M-10-60L-18-26-6-54z", R)}${dc(6, -92, 11, R)}${dp("M15-94q12 2 6 13l-8-5z", J)}${dc(8, -95, 2.2, nu)}</g>`,
  chariot: () =>
    dr(-34, -62, 68, 52, "#c9ccd0") +
    rep(3, (i) => dr(-30, -56 + i * 15, 60, 10, i % 2 ? "#f0d9b0" : BL)) +
    roue(-24, -5, 6) +
    roue(24, -5, 6),
  robot: () =>
    `<g class="flotte">${dr(-28, -58, 56, 52, "#e9e8e4")}${dr(-28, -58, 56, 18, B)}<g class="yeux">${dc(-9, -49, 4, "#7fc6ee")}${dc(9, -49, 4, "#7fc6ee")}</g>${dr(-22, -34, 44, 20, "#c9ccd0")}${roue(-18, -4, 6)}${roue(18, -4, 6)}</g>`,
  lapin: () =>
    `<g class="tete">${dr(-11, -78, 8, 28, "#6fa8cf")}${dc(0, -44, 15, "#7fb2d9")}${dp("M-16-2Q-20-34 0-34T16-2z", "#7fb2d9")}${dc(-5, -46, 2, nu)}${dc(5, -46, 2, nu)}${dl("M-4-38Q0-34 4-38", nu, 1.6)}${dc(0, -14, 7, BL)}</g>`,
  pigeon: () =>
    `<g class="tete">${dp("M-26-10Q-10-34 12-28L18-10Q0 0-26-10z", "#8d95a3")}${dp("M-20-12L4-24 10-12z", "#6f7785")}${dc(16, -32, 8, "#6a8f8a")}${dp("M23-32h8l-8 4z", J)}${dc(18, -34, 1.8, nu)}</g>${dl("M-2-6V0M8-6V0", "#d9641e", 2.5)}`,
  plante: () =>
    dp("M-18-22H18L12 0H-12z", "#b5532f") +
    rep(
      9,
      (i) =>
        `<g class="tete" style="animation-delay:${-i * 0.4}s"><g transform="rotate(${-64 + i * 16})">${dl("M0-20V-80", V1, 3)}<ellipse cx="0" cy="${-84 - (i % 3) * 12}" rx="9" ry="22" fill="${i % 2 ? "#4fae88" : V1}"/></g></g>`,
    ),
  clef: () =>
    `<g class="tete">${dc(0, -60, 13, J)}${dc(0, -60, 6, "#e9e1d2")}${dr(-3, -48, 6, 40, J)}${dr(3, -20, 10, 5, J)}${dr(3, -12, 8, 5, J)}</g>`,
  coffre: () => porteO(),
  poissonv: () =>
    `<g transform="translate(-40 0)">${dr(-60, -38, 130, 10, "#9c9b95")}${dr(-34, -92, 76, 54, "#8fd0de", 'opacity=".85"')}${rep(3, (i) => `<g class="poisson" style="animation-delay:${-i * 1.1}s"><g transform="translate(${-18 + i * 20} ${-76 + i * 12})">${dp("M0 0C5-7 15-7 20 0 15 7 5 7 0 0zM0 0L-7-5V5z", ["#d9641e", J, R][i])}</g></g>`)}${roue(-46, -10, 8)}${roue(56, -10, 8)}</g>`,
  camera: () =>
    dl("M0-60L-22 0M0-60L22 0M0-60V0", nu, 4) +
    dr(-24, -88, 40, 28, nu) +
    dp("M16-82L34-90V-58L16-66z", "#55554f") +
    dc(-14, -96, 10, nu) +
    dc(6, -96, 10, nu) +
    dc(-18, -80, 3, R, 'class="led"'),
  drone: () =>
    `<g class="flotte"><g transform="translate(0 -74)">${dr(-14, -8, 28, 14, nu)}${dl("M-34-10H34", nu, 4)}<g class="pale">${dr(-52, -18, 36, 4, "#9c9b95")}</g><g class="pale">${dr(16, -18, 36, 4, "#9c9b95")}</g>${dl("M0 6V20", nu, 2)}${dr(-12, 20, 24, 18, R)}${dr(-3, 23, 6, 12, BL)}${dr(-6, 26, 12, 6, BL)}</g></g>`,
  chrono: () =>
    dc(0, -44, 26, BL, 'stroke="#262624" stroke-width="5"') +
    dr(-5, -80, 10, 10, nu) +
    `<path class="aig" style="transform-origin:0 -44px;animation-duration:2s" d="M0-44V-62" stroke="${R}" stroke-width="4"/>`,
  coupe: () =>
    dp("M-20-62H20Q20-26 4-22V-10H14V0H-14V-10H-4V-22Q-20-26-20-62z", J) +
    dl("M-20-56Q-36-52-18-34M20-56Q36-52 18-34", J, 5),
  baleine: () =>
    `<g class="houle"><g transform="translate(-24 -44) scale(.86)">${dp("M-60 26Q-54-30 10-30 70-30 92 6L112-14 118 0 104 14Q92 26 60 26z", "#3a4f6b")}${dp("M-58 14Q-20 30 40 26L-40 26z", "#dfe7f2")}${dc(-36, 2, 3, BL)}${dl("M-6-32Q-10-58-26-60M-6-32Q-2-58 14-60", "#dff1fa", 5, 'class="lampe" stroke-linecap="round"')}</g></g>`,
});
const porteO = () =>
  dr(-40, -96, 80, 96, "#33383f") +
  rep(3, (i) => dr(-32, -28 - i * 24, 64, 6, "#9c9b95") + dr(-30, -40 - i * 24, 26, 12, "#cfe0ee")) +
  dp("M-40-96L-66-88V8L-40 0z", "#6f7785");
/* ---------- le tirage : visages, heure, temps qu'il fait */
const PE = ["#f0c9a8", "#e8b28c", "#c98d63", "#8a5a3c"],
  CO = ["court", "long", "carre", "chignon", "queue", "tresses", "afro", "barbe", "ras"],
  CC = ["#3a2418", "#1e1512", "#6b3f22", "#b5651d", "#a8322a", "#9b9b95"],
  VE = ["#23479a", "#197754", "#6a3f9c", "#d9641e", "#8a4b12", "#44443f", "#c2409a", "#3f7f8c"],
  HU = ["neutre", "gai", "inquiet", "las"];
const DEHORS = new Set(["rue", "parvis", "route", "terrasse", "mer"]);
const tire = (E, k, L) => L[Math.floor(V.de1(E, k) * L.length) % L.length];
function qui(E, k, w, h) {
  if (!w.startsWith("@")) return [...(QUI[w] || QUI.generique)];
  if (w == "@m") return "enfant";
  const t = (z) => k + w + z,
    v = w == "@v";
  return [
    tire(E, t("p"), PE),
    v ? "chignon" : tire(E, t("c"), CO),
    v ? "#d2d1cc" : tire(E, t("h"), CC),
    tire(E, t("v"), VE),
    tire(E, t("w"), ["#fff", "#e9e8e4", "#f0b91e", "#7fb2d9"]),
    v ? "lunettes" : tire(E, t("a"), ["", "", "sac", "tel", "lunettes"]),
    h || tire(E, t("u"), HU),
  ];
}
/* la réplique : un phylactère à angles droits, au-dessus de celui qui parle */
const bulle = (t, x, ox) => {
  if (!t) return "";
  if (t[0] == "^") {
    t = t.slice(1);
    x = ox;
  }
  const l = Math.min(330, t.length * 8.3 + 26),
    g = Math.max(8, Math.min(352 - l, x - l / 2));
  return (
    dr(g, 38, l, 27, BL) +
    dp(`M${x - 7} 64h15l-6 11z`, BL) +
    dt(g + l / 2, 56.5, t, nu, 15.5, 'text-anchor="middle" font-weight="600"')
  );
};
/* de la pluie, de la neige ou la nuit, dehors seulement */
const temps = (E, k, s) => {
  if (!DEHORS.has(s)) return "";
  const m = Math.floor((E.t % 364) / 30.4),
    r = V.de1(E, k + "m"),
    hiver = m < 2 || m > 10;
  return (
    (V.de1(E, k + "n") < 0.3 ? dr(0, 34, 360, 190, "#0a1536", 'opacity=".42"') : "") +
    (r < 0.28
      ? hiver
        ? rep(16, (i) =>
            dc(i * 23 + 6, 34 + ((i * 37) % 60), 2.3, BL, `class="neige2" style="animation-delay:${-i * 0.31}s"`),
          )
        : rep(20, (i) =>
            dl(
              `M${i * 19} ${30 + ((i * 31) % 60)}l-7 20`,
              "#dfeaf2",
              2,
              `class="pluie2" style="animation-delay:${-i * 0.09}s"`,
            ),
          )
      : "")
  );
};
function plan(E, k, [s, Q, o, t], n) {
  const L = Q.slice(0, 3),
    X = [[292], [126, 300], [70, 186, 304]][L.length - 1] || [180],
    P = n % 2;
  /* les lieux qui ont déjà leur monde n'ajoutent que l'objet */
  const G = L.map((w, i) => {
      const q = qui(E, k, w),
        d = i == L.length - 1 && !!t && L.length;
      return q == "enfant" ? enfant(X[i], 226, 1.7) : perso(q, X[i], 234, L.length > 2 ? 1.02 : 1.14, d);
    }).join(""),
    ox = L.length == 1 ? 120 + P * 44 : L.length == 2 ? 214 : 128;
  return (
    (VUE[s] || VUE.couloir)({}) +
    temps(E, k, s) +
    `<g>${o && OBJ[o] ? `<g transform="translate(${o == "echelle" && L.length == 2 ? 206 : ox} ${o == "essaim" ? 186 : 220}) scale(${L.length > 1 ? 0.92 : 1.15})">${OBJ[o]()}</g>` : ""}${G}</g>` +
    bulle(t, L.length ? X[L.length - 1] : 180, ox)
  );
}
const film = (k) => FILMS[k.replace(/^h:/, "")];
export const estFilm = (k) => !!film(k);
export function projette(E, k, fin) {
  const F = film(k);
  k = k.replace(/^h:/, "");
  if (!F) return "";
  const L = fin ? [F.fin] : F.f,
    s = 3.4;
  return `<svg class="vg film" viewBox="0 34 360 190" role="img" aria-label="${F.n}">${L.map((p, i) => `<g class="pl${L.length > 1 ? ` n${L.length}` : ""}" style="${L.length > 1 ? `animation-duration:${L.length * s}s;animation-delay:${i * s - (i ? L.length * s : 0)}s` : ""}"><g class="zo">${plan(E, k, p, i)}</g></g>`).join("")}</svg>`;
}
