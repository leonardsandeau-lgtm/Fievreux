/* Les images animées des histoires et des crises : un lieu, une personne, un objet.
   Reprises du premier « Année 1 » et complétées. Tout est dessiné en formes simples, sans fichier image. */
export const dr = (x, y, w, h, f, a = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${a}/>`,
  dc = (x, y, r, f, a = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`,
  dp = (d, f, a = "") => `<path d="${d}" fill="${f}" ${a}/>`,
  dl = (d, s, w = 4, a = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${a}/>`,
  dt = (x, y, t, f, s = 12, a = "") =>
    `<text x="${x}" y="${y}" fill="${f}" font-size="${s}" font-family="Jost,sans-serif" font-weight="800" ${a}>${t}</text>`,
  rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
// personnage : [peau, coiffure, couleur des cheveux, vêtement, second vêtement, accessoire, humeur]
export const QUI = {
  interne: ["#e8b28c", "queue", "#3a2418", "#5fb0a5", "#fff", "stetho", "las"],
  chirurgien: ["#f0c9a8", "court", "#9b9b95", "#3f7f8c", "#3f7f8c", "calot", "dur"],
  urgentiste: ["#8a5a3c", "ras", "#1e1512", "#c22d25", "#fff", "stetho", "dur"],
  ide: ["#c98d63", "chignon", "#1e1512", "#fff", "#7fb2d9", "montre", "inquiet"],
  agentacc: ["#f0c9a8", "court", "#6b3f22", "#23479a", "#23479a", "badge", "inquiet"],
  fille: ["#e8b28c", "long", "#5a2d1a", "#6b3fa0", "#6b3fa0", "tel", "triste"],
  ide2: ["#e8b28c", "barbe", "#6b3f22", "#fff", "#7fb2d9", "montre", "las"],
  medecin: ["#8a5a3c", "tresses", "#1e1512", "#fff", "#4fae88", "stetho", "inquiet"],
  police: ["#f0c9a8", "casquette", "#1e2a52", "#1e2a52", "#1e2a52", "badge", "neutre"],
  fils: ["#e8b28c", "court", "#3a2418", "#44443f", "#e9e8e4", "", "triste"],
  voisine: ["#c98d63", "long", "#1e1512", "#197754", "#197754", "sac", "inquiet"],
  pere: ["#e8b28c", "barbe", "#1e1512", "#8a4b12", "#e9e8e4", "tel", "inquiet"],
  mere: ["#c98d63", "long", "#3a2418", "#cfe0ee", "#cfe0ee", "bracelet", "triste"],
  magistrat: ["#f0c9a8", "carre", "#9b9b95", "#262624", "#fff", "lunettes", "neutre"],
  cadre: ["#e8b28c", "ras", "#9b9b95", "#fff", "#23479a", "montre", "las"],
  renfort: ["#8a5a3c", "afro", "#1e1512", "#fff", "#d9641e", "badge", "gai"],
  idefat: ["#f0c9a8", "chignon", "#b5651d", "#fff", "#7fb2d9", "cernes", "las"],
  pharmacien: ["#e8b28c", "ras", "#6b3f22", "#fff", "#197754", "lunettes", "neutre"],
  syndicat: ["#e8b28c", "carre", "#a8322a", "#fff", "#c22d25", "papier", "dur"],
  agent: ["#8a5a3c", "casquette", "#262624", "#262624", "#f0b91e", "badge", "gai"],
  plombier: ["#f0c9a8", "barbe", "#b5651d", "#3a5bb5", "#d9641e", "cle", "neutre"],
  idedia: ["#8a5a3c", "chignon", "#1e1512", "#fff", "#6b3fa0", "montre", "dur"],
  sagefemme: ["#e8b28c", "queue", "#a8322a", "#f2a7c0", "#fff", "", "inquiet"],
  interne2: ["#c98d63", "afro", "#1e1512", "#5fb0a5", "#fff", "stetho", "las"],
  info: ["#f0c9a8", "long", "#1e1512", "#262624", "#4fae88", "casque", "inquiet"],
  biologiste: ["#8a5a3c", "ras", "#1e1512", "#fff", "#f0b91e", "lunettes", "las"],
  rea: ["#e8b28c", "carre", "#1e1512", "#3f7f8c", "#3f7f8c", "calot", "dur"],
  journaliste: ["#f0c9a8", "court", "#b5651d", "#d9641e", "#e9e8e4", "casque", "gai"],
  detenu: ["#e8b28c", "court", "#6b3f22", "#7d8aa3", "#7d8aa3", "", "triste"],
  generique: ["#c98d63", "court", "#3a2418", "#fff", "#7fb2d9", "badge", "neutre"],
};
export function perso(k, x, y, s = 1, parle = 0) {
  // y = sol
  const [pe, co, ch, v, w, ac, hu] = (Array.isArray(k) ? k : QUI[k]) || QUI.generique,
    mv = {
      "": "M-4 9H4",
      undefined: "M-4 9H4",
      las: "M-5 9H5",
      dur: "M-5 10L5 9",
      inquiet: "M-4 10Q0 7 4 10",
      triste: "M-5 11Q0 6 5 11",
      gai: "M-5 8Q0 13 5 8",
      neutre: "M-4 9H4",
    }[hu],
    so = {
      "": "M-9-6H-3M9-6H3",
      undefined: "M-9-6H-3M9-6H3",
      dur: "M-9-6L-3-4M9-6L3-4",
      inquiet: "M-9-4L-3-7M9-4L3-7",
      triste: "M-9-4L-3-6M9-4L3-6",
      las: "M-9-5H-3M9-5H3",
      gai: "M-9-6Q-6-8-3-6M9-6Q6-8 3-6",
      neutre: "M-9-6H-3M9-6H3",
    }[hu];
  const chev =
    {
      court: dp("M-15-2C-16-20 16-20 15-2L11-8H-11z", ch),
      ras: dp("M-14-3C-14-18 14-18 14-3L12-9H-12z", ch),
      queue: dp("M-15-2C-16-20 16-20 15-2L11-8H-11z", ch) + dp("M13-10C26-12 24 8 19 16 20 4 16 0 13-4z", ch),
      chignon: dp("M-15-2C-16-20 16-20 15-2L11-8H-11z", ch) + dc(0, -18, 7, ch),
      long: dp("M-15 14C-20-24 20-24 15 14L11 14C13-2 10-8 4-9L-11-8C-12 0-11 8-11 14z", ch),
      carre: dp("M-16 8C-19-22 19-22 16 8H11V-7H-11V8z", ch),
      afro: dc(0, -8, 19, ch) + dc(0, 1, 13, pe),
      tresses: dp("M-15-2C-16-20 16-20 15-2L11-8H-11z", ch) + dl("M-14-2V20M14-2V20", ch, 5, 'stroke-dasharray="6 2"'),
      barbe: dp("M-15-2C-16-20 16-20 15-2L11-8H-11z", ch),
      casquette: dp("M-15-4C-15-20 15-20 15-4z", ch) + dr(-18, -6, 30, 4, ch),
    }[co] || "";
  const arr = ["long", "afro"].includes(co) ? chev : "",
    dev = arr ? (co == "long" ? dp("M-13-4C-14-18 14-18 13-4L6-9z", ch) : "") : chev;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="respire">${dr(-13, -44, 11, 44, "#1d2b57")}${dr(2, -44, 11, 44, "#1d2b57")}${dp("M-22-44V-84C-22-96-12-100 0-100S22-96 22-84V-44z", v)}${v != w ? dp("M-7-100L0-86 7-100z", w) : ""}${dl("M-20-88Q-29-66-24-46M20-88Q29-66 24-46", v, 9, 'stroke-linecap="round"')}${dc(-24, -44, 5, pe)}${dc(24, -44, 5, pe)}
  ${ac == "stetho" ? dl("M-8-98Q-10-76 0-74T8-98", "#262624", 2.5) + dc(0, -72, 3.5, "#9c9b95") : ac == "badge" ? dr(7, -86, 9, 12, "#f0b91e") : ac == "tel" ? dr(20, -54, 9, 15, "#0d1c47") : ac == "papier" ? dr(-32, -58, 17, 22, "#fff") : ac == "cle" ? dl("M24-44V-66", "#9c9b95", 5) : ac == "sac" ? dr(18, -46, 18, 18, "#8a4b12") : ac == "montre" ? dr(-27, -52, 7, 4, "#262624") : ac == "bracelet" ? dr(-28, -52, 8, 4, "#f0b91e") : ""}
  ${dr(-5, -106, 10, 12, pe)}<g transform="translate(0 -116)"><g class="tete">${arr}${dc(0, 0, 14, pe)}${co == "barbe" ? dp("M-14 1C-13 20 13 20 14 1 8 6-8 6-14 1z", ch) : ""}${dev}${ac == "casque18" ? dp("M-17-3C-18-25 18-25 17-3z", "#d9dde0") + dr(-20, -5, 40, 4, "#d9dde0") + dr(-5, -17, 10, 9, "#c22d25") + dp("M-3-21h6l2-5h-10z", "#f0b91e") : ""}${ac == "calot" ? dp("M-15-4C-14-21 14-21 15-4z", "#7fc4bb") : ""}<g class="yeux">${dc(-6, 0, 1.9, "#262624")}${dc(6, 0, 1.9, "#262624")}</g>${dl(so, "#262624", 1.8)}${ac == "cernes" || hu == "las" ? dl("M-9 4H-4M4 4H9", "#a0705a", 1.4) : ""}${ac == "lunettes" ? `<g fill="none" stroke="#262624" stroke-width="1.6">${dc(-6, 0, 5, "none")}${dc(6, 0, 5, "none")}</g>` : ""}${ac == "casque" ? dl("M-15 0C-15-20 15-20 15 0", "#262624", 3) + dr(-18, -3, 6, 10, "#262624") + dr(12, -3, 6, 10, "#262624") : ""}
  ${parle ? `<ellipse class="bouche" cx="0" cy="9" rx="4" ry="3" fill="#7c2a24"/>` : dl(mv, co == "barbe" ? "#f0c9a8" : "#7c2a24", 2, 'stroke-linecap="round"')}</g></g></g></g>`;
}
export const enfant = (x, y, s = 1, a = "") =>
  `<g transform="translate(${x} ${y}) scale(${s})" ${a}><g class="respire">${dr(-8, -22, 7, 22, "#23479a")}${dr(1, -22, 7, 22, "#23479a")}${dr(-12, -52, 24, 32, "#d1342b")}${dr(-17, -50, 8, 26, "#f0b91e")}${dc(0, -64, 12, "#c98d63")}${dp("M-13-65C-13-81 13-81 13-65L8-70H-8z", "#3a2418")}<g class="yeux">${dc(-4, -63, 1.6, "#262624")}${dc(5, -63, 1.6, "#262624")}</g>${dl("M-3-57H4", "#7c2a24", 1.8)}</g></g>`;
const lit = (x, y, c = "#7fb2d9", occ = 1, tete = "#c98d63", w = 92) =>
  `<g transform="translate(${x} ${y})">${dr(0, -30, w, 8, "#9c9b95")}${dr(4, -22, 5, 18, "#9c9b95")}${dr(w - 9, -22, 5, 18, "#9c9b95")}${dc(7, -3, 4, "#262624")}${dc(w - 7, -3, 4, "#262624")}${dr(0, -40, w, 11, "#f6f6f3")}${dr(2, -47, 24, 9, "#fff")}${occ ? dc(17, -51, 8, tete) + dp(`M28-40C34-58 60-54 ${w - 4}-44V-30H28z`, c, 'class="respire"') : dp(`M34-40H${w - 10}L${w - 20}-34H34z`, c)}</g>`;
export const ecranM = (x, y, c = "#4fae88", a = "") =>
  dr(x, y, 46, 30, "#0d1c47", 'stroke="#9c9b95" stroke-width="3"') +
  `<path class="ecg" pathLength="1" d="M${x + 3} ${y + 16}h10l3-8 4 16 4-12 3 4h15" fill="none" stroke="${c}" stroke-width="2.5" ${a}/>`;
const porte = (x, y, w, h, c = "#9c9b95", o = 0) =>
  dr(x, y, w, h, o ? "#0a1536" : c) +
  (o ? dp(`M${x} ${y}l${w * 0.35} 9v${h - 18}l${-w * 0.35} 9z`, c) : dc(x + w - 7, y + h / 2, 2.5, "#262624"));
export const fenetre = (x, y, w, h, ouv = 0) =>
  dr(x, y, w, h, "#0a1536", 'stroke="#e9e8e4" stroke-width="5"') +
  rep(5, (i) =>
    dc(x + 8 + (i * (w - 16)) / 4, y + 6, 1.6, "#fff", `class="flocon" style="animation-delay:${-i * 0.7}s"`),
  ) +
  (ouv
    ? dp(`M${x} ${y}l-20-8v${h + 16}l20-8z`, "#e9e8e4", 'opacity=".85"') +
      dp(`M${x + w - 4} ${y - 6}q-26 ${h / 2}-6 ${h + 18}h16V${y - 6}z`, "#7fb2d9", 'class="rideau"')
    : dl(`M${x + w / 2} ${y}v${h}`, "#e9e8e4", 4));
export const piece = (m, s, pl = "") => dr(0, 0, 360, 240, m) + dr(0, 176, 360, 64, s) + pl;
const gyro = (x, y) => dc(x, y, 60, "#5aa2ff", 'class="gyro" opacity=".4"') + dr(x - 9, y - 6, 18, 9, "#5aa2ff");
const camion = (x, y, c, sig = "") =>
  `<g transform="translate(${x} ${y})">${dp("M0 0V-62H104V0z", c)}${dp("M104 0V-44H124L142-22V0z", c)}${dp("M109-39H121L133-23H109z", "#0a1536")}${sig}${dc(26, 2, 13, "#262624")}${dc(112, 2, 13, "#262624")}${dc(26, 2, 5, "#9c9b95")}${dc(112, 2, 5, "#9c9b95")}</g>`;
export const VUE = {
  couloir: (p) =>
    piece(
      "#a9c1c9",
      "#7d979f",
      dr(0, 150, 360, 8, "#c22d25") + rep(4, (i) => dr(24 + i * 92, 10, 54, 7, "#fff", i == 2 ? 'class="neon"' : "")),
    ) +
    porte(292, 58, 54, 118, "#e9e8e4", p.gyro) +
    (p.gyro ? gyro(318, 92) : "") +
    dt(300, 50, "SAS", "#fff", 13) +
    dr(54, 54, 62, 42, "#fff", 'stroke="#55554f" stroke-width="3"') +
    dt(66, 86, p.n > 4 ? "16" : "3", "#c22d25", 30) +
    rep(p.n || 3, (i) =>
      lit(
        [188, 20, 96, 214, 150, -22][i],
        [188, 214, 232, 232, 196, 186][i],
        ["#7fb2d9", "#f2a7c0", "#4fae88", "#f0b91e", "#cfe0ee", "#7fb2d9"][i],
        !(p.chute && i == 0),
        ["#c98d63", "#f0c9a8", "#8a5a3c", "#e8b28c", "#f0c9a8", "#8a5a3c"][i],
      ),
    ) +
    (p.chute
      ? `<g transform="translate(226 206)">${dc(0, -6, 8, "#f0c9a8")}${dp("M8-10C30-16 44-6 58-4V2H6z", "#7fb2d9", 'class="respire"')}</g>`
      : "") +
    (p.porte ? dr(286, 150, 38, 6, "#8a4b12") + dl("M290 156V182M320 156V182M290 150V122", "#8a4b12", 5) : ""),
  bureau: () =>
    piece(
      "#3a4a78",
      "#26335c",
      fenetre(250, 34, 78, 70) +
        dr(40, 40, 96, 62, "#fff", 'stroke="#9c9b95" stroke-width="4"') +
        rep(4, (i) => dr(50, 50 + i * 12, [70, 58, 74, 40][i], 5, i == 2 ? "#c22d25" : "#9c9b95")) +
        dr(20, 168, 200, 14, "#8a4b12") +
        dr(32, 182, 10, 46, "#6b3a0d") +
        dr(198, 182, 10, 46, "#6b3a0d") +
        dp("M150 168V146L134 130H176L160 146V168z", "#f0b91e") +
        dc(155, 138, 46, "#f0b91e", 'opacity=".18" class="lampe"') +
        dr(70, 160, 46, 8, "#fff", 'transform="rotate(-4 90 164)"'),
    ),
  cour: (p) =>
    dr(0, 0, 360, 240, "#0a1536") +
    dr(0, 170, 360, 70, "#c9d3e3") +
    rep(14, (i) => dc(i * 27 + 9, 8, 2, "#fff", `class="neige" style="animation-delay:${-i * 0.6}s"`)) +
    dr(210, 46, 150, 124, "#33436f") +
    rep(6, (i) => dr(224 + (i % 3) * 44, 60 + ((i / 3) | 0) * 36, 24, 18, i % 2 ? "#f0b91e" : "#1d2b57")) +
    dc(210, 64, 4, "#f0b91e") +
    dc(210, 64, 48, "#f0b91e", 'opacity=".14" class="lampe"') +
    (p.fourgon
      ? camion(70, 196, "#262624", dr(8, -52, 60, 30, "#3a3a37")) +
        `<g class="fumee">${dc(58, 190, 7, "#9c9b95")}${dc(46, 184, 10, "#9c9b95")}</g>` +
        `<g transform="translate(244 206)">${dp("M0 0V-18H16L28-36H70L84-18H98V0z", "#8a4b12")}${dp("M32-32H48V-19H22zM52-32H68L77-19H52z", "#cfe0ee")}${dc(22, 2, 9, "#262624")}${dc(78, 2, 9, "#262624")}</g>`
      : "") +
    (p.gyro
      ? camion(70, 196, "#f6f6f3", dr(0, -34, 142, 9, "#c22d25") + dt(40, -42, "SAMU", "#23479a", 15)) + gyro(180, 146)
      : ""),
  chambre: () =>
    piece(
      "#4a5b86",
      "#2f3c63",
      fenetre(262, 36, 70, 74) +
        dp("M130 26H250V170H130z", "#7fa8c4", 'class="rideau"') +
        rep(5, (i) => dl(`M${146 + i * 24} 26V170`, "#6a93b0", 3)) +
        dl("M120 26H262", "#e9e8e4", 4) +
        dr(236, 142, 46, 36, "#8a4b12") +
        dr(244, 134, 22, 8, "#fff") +
        dl("M270 138q5-6 10 0", "#262624", 2.5) +
        dc(256, 120, 10, "#f0b91e") +
        dr(254, 128, 4, 14, "#e9e8e4") +
        dc(256, 120, 54, "#f0b91e", 'opacity=".18" class="lampe"'),
    ),
  salon: () =>
    piece(
      "#51608c",
      "#364370",
      dr(34, 40, 60, 44, "#e9e8e4") +
        dp("M40 78L56 58 68 70 76 62 88 78z", "#4fae88") +
        dr(40, 140, 110, 26, "#8a4b12") +
        dr(40, 110, 110, 34, "#a35a18") +
        dr(230, 86, 60, 90, "#262624") +
        dr(238, 94, 44, 30, "#c22d25") +
        dt(243, 114, "CAFÉ", "#fff", 14) +
        dr(252, 140, 18, 20, "#0a1536"),
    ) + perso("ide", 96, 196, 0.72),
  route: () =>
    dr(0, 0, 360, 240, "#0a1536") +
    dp("M150 90H210L330 240H30z", "#26335c") +
    rep(4, (i) =>
      dp(`M${179 - i} ${100 + i * 32}h${3 + i * 2}l${2 + i} ${16 + i * 5}h${-7 - i * 4}z`, "#fff", 'class="bande-r"'),
    ) +
    dp("M0 90H360", "none", 'stroke="#33436f" stroke-width="3"') +
    dr(150, 74, 34, 24, "#262624") +
    dc(155, 92, 3, "#ff5a4d") +
    dc(179, 92, 3, "#ff5a4d") +
    rep(10, (i) => dc(i * 37 + 10, 20 + ((i * 29) % 60), 1.4, "#fff")) +
    gyro(276, 120),
  attente: (p) =>
    piece(
      "#86a8a0",
      "#5f7f78",
      dr(268, 60, 56, 116, "#d9641e") +
        rep(9, (i) => dr(276 + (i % 3) * 14, 70 + ((i / 3) | 0) * 18, 10, 12, ["#f0b91e", "#fff", "#4fae88"][i % 3])) +
        dc(190, 48, 20, "#fff", 'stroke="#262624" stroke-width="3"') +
        `<path class="aig" d="M190 48V34" stroke="#262624" stroke-width="3" style="transform-origin:190px 48px"/>` +
        dl("M190 48H200", "#262624", 3) +
        dr(20, 40, 70, 50, "#fff") +
        rep(3, (i) => dr(28, 50 + i * 12, [50, 40, 54][i], 5, "#9c9b95")),
    ) +
    rep(
      3,
      (i) =>
        dr(74 + i * 46, 150, 40, 10, "#23479a") +
        dr(74 + i * 46, 122, 6, 30, "#23479a") +
        dl(`M${80 + i * 46} 160v26M${108 + i * 46} 160v26`, "#262624", 4),
    ) +
    (p.enfant
      ? enfant(140, 186, 0.95)
      : p.dort
        ? `<g transform="translate(84 148)">${dc(8, -8, 10, "#c98d63")}${dp("M16-14C40-26 90-20 112-4V2H14z", "#8a4b12", 'class="respire"')}</g>` +
          dt(84, 118, "z", "#fff", 16, 'class="zz1"')
        : ""),
  poisson: (p) =>
    piece(
      "#2f7f94",
      "#23606f",
      rep(
        5,
        (i) =>
          `<g class="poisson" style="animation-delay:${-i * 1.7}s;animation-duration:${8 + i}s"><g transform="translate(${30 + i * 66} ${44 + ((i * 37) % 70)}) scale(${i == 2 ? 1.7 : 1})">${dp("M0 0C8-11 26-11 34 0 26 11 8 11 0 0zM0 0L-12-8V8z", ["#f0b91e", "#f2a7c0", "#d9641e", "#fff", "#4fae88"][i])}${dc(26, -2, 2, "#262624")}</g></g>`,
      ) +
        rep(7, (i) =>
          dc(
            40 + i * 46,
            150 - ((i * 31) % 90),
            3 + (i % 3),
            "none",
            `stroke="#8fd0de" stroke-width="2" class="bulle" style="animation-delay:${-i * 0.9}s"`,
          ),
        ),
    ) +
    lit(130, 206, "#f0b91e", 0) +
    (p.enfant
      ? p.cache
        ? `<g clip-path="inset(0)">${enfant(116, 208, 0.9)}</g>` + dr(126, 166, 8, 40, "#e9e8e4")
        : enfant(104, 214, 1)
      : ""),
  reveil: () =>
    piece(
      "#6f8f9c",
      "#4c6975",
      rep(3, (i) => dp(`M${26 + i * 112} 20h96v120h-96z`, "#8fb0bd")) +
        ecranM(262, 52) +
        dl("M60 40V150M52 40H68", "#9c9b95", 3) +
        dr(53, 44, 14, 22, "#cfe0ee") +
        dc(60, 74, 2.4, "#cfe0ee", 'class="goutte"'),
    ) + lit(110, 204, "#cfe0ee", 1, "#c98d63", 120),
  livraison: () =>
    piece(
      "#4a4f63",
      "#33384c",
      rep(3, (i) => dr(8 + i * 30, 132 - (i % 2) * 24, 28, 44 + (i % 2) * 24, ["#8a4b12", "#a35a18"][i % 2])),
    ) +
    dr(156, 40, 96, 136, "#0a1536") +
    rep(7, (i) => dc(164 + i * 13, 46, 1.8, "#fff", `class="flocon" style="animation-delay:${-i * 0.5}s"`)) +
    dr(156, 168, 96, 10, "#e3eaf5") +
    dp("M156 40l-26 10v136l26-10z", "#7d7c77", 'class="battant"') +
    rep(4, (i) => `<ellipse cx="${182 + i * 17}" cy="${172 - (i % 2) * 4}" rx="4" ry="2" fill="#8fa3c4"/>`) +
    `<g transform="translate(124 204)">${dp("M-14 0C-14-20 14-20 14 0z", "#d1342b")}${dr(-16, -3, 32, 7, "#fff")}${dc(0, -18, 5, "#fff")}</g>`,
  soins: (p) =>
    piece(
      p.alarme ? "#6e3b46" : "#35506b",
      "#24384d",
      rep(3, (i) =>
        ecranM(
          22 + i * 118,
          44,
          p.alarme && i == 1 ? "#ff6a5e" : ["#4fae88", "#7fb2d9", "#f0b91e"][i],
          p.alarme && i == 1 ? 'style="animation-duration:.5s"' : "",
        ),
      ) +
        rep(
          3,
          (i) =>
            dr(80 + i * 118, 52, 14, 54, "#e9e8e4") +
            rep(3, (k) => dr(83 + i * 118, 58 + k * 16, 8, 8, k == 0 ? "#4fae88" : "#9c9b95")),
        ),
    ) +
    rep(3, (i) =>
      lit(4 + i * 122, 200, ["#7fb2d9", "#4fae88", "#cfe0ee"][i], 1, ["#f0c9a8", "#8a5a3c", "#e8b28c"][i]),
    ) +
    (p.alarme ? dr(0, 0, 360, 240, "#ff3b2e", 'class="alarme"') : ""),
  hall: () =>
    piece(
      "#3b4b7c",
      "#28355f",
      dr(60, 30, 240, 146, "#0a1536") +
        rep(3, (i) => dl(`M${60 + i * 120} 30V176`, "#9c9b95", 6)) +
        rep(9, (i) => dc(72 + i * 27, 36, 1.8, "#fff", `class="flocon" style="animation-delay:${-i * 0.6}s"`)) +
        dr(22, 88, 26, 38, "#262624") +
        dc(35, 100, 6, "#ff5a4d", 'class="clig2"'),
    ),
  pharmacie: () =>
    piece(
      "#d5dfd4",
      "#a9b8a7",
      rep(
        4,
        (k) =>
          dr(14, 30 + k * 36, 190, 5, "#8a4b12") +
          rep(9, (i) =>
            dr(
              20 + i * 20,
              [12, 14, 10, 13][(i + k) % 4] + k * 36,
              14,
              [18, 16, 20, 17][(i + k) % 4],
              ["#7fb2d9", "#fff", "#4fae88", "#f0b91e", "#d9641e"][(i * 3 + k) % 5],
            ),
          ),
      ) +
        dr(120, 96, 86, 80, "#55554f") +
        dc(163, 136, 16, "#9c9b95") +
        dl("M163 122V150M149 136H177", "#262624", 4) +
        dc(194, 106, 5, "#ff5a4d", 'class="clig2"'),
    ),
  foule: () =>
    piece(
      "#5a6a94",
      "#3d4b74",
      dr(110, 28, 140, 54, "#fff", 'transform="rotate(-1 180 55)"') +
        rep(4, (i) => dr(122, 38 + i * 11, [96, 112, 84, 100][i], 5, "#262624")),
    ) +
    ["idefat", "medecin", "ide2", "renfort", "sagefemme"]
      .map((k, i) => perso(k, 38 + i * 70, [200, 192, 204, 190, 202][i], 0.78))
      .join(""),
  soussol: (p) => {
    const h = [0, 14, 34, 66][p.eau || 0];
    return (
      piece(
        p.noir ? "#1b2030" : "#4b5264",
        p.noir ? "#121622" : "#343a4a",
        dl("M0 34H250V96H360M60 34V0M150 34V74H60V176", "#8a8f9e", 12) +
          dl("M0 34H250", "#a5abba", 3) +
          dp("M150 20C176 4 232 8 238 26 226 38 170 40 150 20z", "#6b5326") +
          rep(3, (i) => dc(178 + i * 18, 34, 3.2, "#7fc6ee", `class="goutte" style="animation-delay:${-i * 0.4}s"`)) +
          dr(196, 92, 56, 80, "#d9a514") +
          dp("M229 100L215 132H225L219 160 237 124H226z", "#262624"),
      ) +
      (p.eau
        ? ""
        : `<g transform="translate(128 196)">${dp("M-16-26H16L11 2H-11z", "#c22d25")}${dl("M-15-26C-12-46 12-46 15-26", "#e9e8e4", 2.5)}</g>`) +
      (p.eau > 2
        ? `<g class="flotte"><g transform="translate(70 ${238 - h}) rotate(-8)">${dr(-20, -20, 40, 26, "#a35a18")}${dr(-20, -10, 40, 4, "#e9e8e4")}</g></g>`
        : "") +
      (h
        ? `<g class="onde">${dp(`M-60 ${240 - h}q15-7 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V244H-60z`, "#3f8fc0", 'opacity=".78"')}</g>`
        : "") +
      (p.etin
        ? `<g class="etin">${dp("M206 96l-14 10 8 2-12 14 20-14-7-2z", "#fff48a")}${dp("M250 120l14 8-8 3 10 12-17-12 7-3z", "#fff48a")}</g>`
        : "")
    );
  },
  dialyse: () =>
    piece(
      "#8fb3bd",
      "#6a909b",
      rep(
        4,
        (i) =>
          `<g transform="translate(${14 + i * 88} 190)">${dp("M0 0V-34L10-62H26L22-34H56V-6H50V0H44V-6H8V0z", "#23479a")}${dr(24, -42, 30, 9, "#f6f6f3")}${dr(60, -78, 20, 70, "#e9e8e4")}${dr(63, -74, 14, 12, "#0d1c47")}${dc(70, -48, 6, "#c22d25", 'class="tourne2"')}</g>`,
      ) + fenetre(130, 24, 100, 56),
    ),
  naissance: () =>
    piece(
      "#c98a9c",
      "#a56a7c",
      dc(180, 40, 60, "#fff", 'opacity=".16" class="lampe"') +
        dr(160, 14, 40, 10, "#e9e8e4") +
        dr(262, 112, 70, 64, "#e9e8e4") +
        dp("M280 112V96H296V102", "none", 'stroke="#9c9b95" stroke-width="6"') +
        dr(24, 132, 30, 44, "#7fc6ee") +
        dr(60, 132, 30, 44, "#7fc6ee") +
        dr(32, 124, 14, 8, "#23479a") +
        dr(68, 124, 14, 8, "#23479a") +
        ecranM(288, 46, "#f0b91e", 'style="animation-duration:.9s"'),
    ) + lit(124, 206, "#fff", 1, "#8a5a3c", 120),
  chambre214: (p) =>
    piece(
      p.alarme ? "#6e4b52" : "#5d6f8f",
      "#3c4b69",
      dt(24, 52, "214", "#fff", 26, 'opacity=".7"') +
        fenetre(158, 30, 64, 74, p.ouverte) +
        (p.ouverte
          ? dp("M161 102h58v-14l-18-5-40 8z", "#e3eaf5") +
            rep(3, (i) => `<ellipse cx="${172 + i * 15}" cy="${97 - i * 3}" rx="3.6" ry="1.8" fill="#8fa3c4"/>`)
          : ""),
    ) +
    lit(110, 204, "#b9c4d6", p.lit || 0, "#e8b28c", 110) +
    (p.lit ? dl("M212 170q8 10 12 2", "#c9ced8", 3) + dr(120, 150, 1, 1, "#fff") : "") +
    (p.flic ? dl("M38 206V166H66V206M38 166V136", "#8a4b12", 5) + perso("police", 54, 206, 0.7) : ""),
  chapelle: () =>
    piece(
      "#2b2447",
      "#1c1733",
      dp("M130 130V54C130 20 230 20 230 54V130z", "#0a1536") +
        rep(4, (i) =>
          dp(
            [
              "M134 126V84H178V126z",
              "M182 126V84H226V126z",
              "M134 80V56C134 34 160 30 178 29V80z",
              "M182 80V29C200 30 226 34 226 56V80z",
            ][i],
            ["#c22d25", "#23479a", "#f0b91e", "#197754"][i],
            'class="lampe"',
          ),
        ) +
        dp("M130 130H230L300 240H60z", "#f0b91e", 'opacity=".10"') +
        rep(
          2,
          (i) =>
            dr(60 + i * 220, 120, 6, 40, "#fff") +
            dp(`M${63 + i * 220} 118q-7-10 0-20 7 10 0 20z`, "#f0b91e", 'class="flamme"'),
        ),
    ) +
    perso("detenu", 168, 192, 0.66) +
    rep(2, (k) => dr(40, 176 + k * 30, 280, 10, "#6b3a0d") + dr(40, 186 + k * 30, 280, 12, "#4c2908")),
  toit: () =>
    dr(0, 0, 360, 240, "#0a1536") +
    dr(0, 40, 220, 140, "#33436f") +
    dr(0, 34, 232, 10, "#e3eaf5") +
    rep(4, (i) => dr(18 + i * 50, 66, 26, 24, i == 1 ? "#f0b91e" : "#1d2b57")) +
    dr(0, 180, 360, 60, "#d9e2f0") +
    dl("M196 44q14 60 30 132", "#8fa3c4", 3, 'stroke-dasharray="5 8"') +
    rep(14, (i) => dc(i * 27 + 6, 6, 2, "#fff", `class="neige" style="animation-delay:${-i * 0.55}s"`)) +
    `<g transform="translate(120 214)">${dc(-6, -10, 10, "#8a5a3c")}${dp("M-17-13C-16-26 5-26 6-12z", "#262624")}${dp("M4-16H40L66-4V4H4z", "#262624", 'class="respire"')}${dl("M66 0L84-10", "#1d2b57", 9)}</g>`,
  postes: (p) => {
    const n = p.etat == "noir";
    return (
      piece(
        n ? "#141a2e" : "#51608c",
        n ? "#0d1220" : "#364370",
        rep(
          2,
          (i) =>
            `<g transform="translate(${26 + i * 166} 72)">${dr(0, 0, 118, 76, "#262624")}${dr(6, 6, 106, 62, n ? "#7c1712" : "#cfe0ee")}${n ? dt(24, 34, "72:00:00", "#fff", 18, 'class="clig2"') + dr(34, 44, 50, 5, "#ff9d94") : `<g class="tourne" style="transform-origin:59px 37px">${rep(8, (k) => dc(59 + 15 * Math.cos(k * 0.785), 37 + 15 * Math.sin(k * 0.785), 3.2, "#23479a", `opacity="${(k + 1) / 8}"`))}</g>`}${dr(50, 76, 18, 14, "#262624")}${dr(30, 90, 58, 6, "#262624")}</g>`,
        ) + dr(0, 168, 360, 12, "#8a4b12"),
      ) + (n ? perso("ide", 180, 214, 0.8) : "")
    );
  },
  serveurs: () =>
    piece(
      "#1a2340",
      "#101730",
      rep(
        4,
        (i) =>
          dr(14 + i * 86, 22, 72, 156, "#262624") +
          rep(
            9,
            (k) =>
              dr(20 + i * 86, 30 + k * 16, 60, 11, "#3a3a37") +
              dc(
                26 + i * 86,
                35.5 + k * 16,
                2.6,
                "#4fae88",
                `class="led" style="animation-delay:${(i * 9 + k) * 0.09}s"`,
              ) +
              dc(
                35 + i * 86,
                35.5 + k * 16,
                2.6,
                "#f0b91e",
                `class="led" style="animation-delay:${(i * 5 + k) * 0.13}s"`,
              ),
          ),
      ),
    ),
  labo: () =>
    piece(
      "#dfe6ea",
      "#b3c0c8",
      dr(0, 150, 360, 12, "#fff") +
        dr(0, 162, 360, 14, "#9c9b95") +
        rep(
          8,
          (i) =>
            dr(150 + i * 20, 108, 11, 42, "#fff", 'stroke="#9c9b95" stroke-width="2"') +
            dr(
              152 + i * 20,
              [128, 122, 132, 118, 126, 120, 130, 124][i],
              7,
              [20, 26, 16, 30, 22, 28, 18, 24][i],
              i % 3 == 1 ? "#f0b91e" : "#a8221c",
            ),
        ) +
        `<g transform="translate(60 108)">${dc(0, 14, 28, "#7fb2d9")}<g class="tourne" style="transform-origin:0px 14px">${rep(6, (k) => dc(17 * Math.cos(k * 1.047), 14 + 17 * Math.sin(k * 1.047), 4.5, "#23479a"))}</g></g>` +
        rep(
          5,
          (i) =>
            dr(
              30 + i * 62,
              40,
              44,
              32,
              "#fff",
              `stroke="#c22d25" stroke-width="2" transform="rotate(${i % 2 ? 3 : -3} ${52 + i * 62} 56)"`,
            ) + dl(`M${36 + i * 62} 52h30M${36 + i * 62} 61h22`, "#55554f", 2.5),
        ),
    ),
  rea: () =>
    piece(
      "#2c4a5e",
      "#1e3444",
      ecranM(26, 40) +
        ecranM(82, 40, "#7fb2d9") +
        dl("M150 30V170M140 30H162", "#9c9b95", 4) +
        dp("M138 44H162V76C162 88 138 88 138 76z", "#a8221c") +
        dr(143, 50, 14, 10, "#fff") +
        dl("M150 86V130", "#a8221c", 2.5) +
        dc(150, 100, 3, "#a8221c", 'class="goutte"'),
    ) + lit(150, 204, "#4fae88", 1, "#f0c9a8", 120),
  standard: () =>
    piece(
      "#3a4a78",
      "#26335c",
      dr(24, 36, 150, 92, "#fff") +
        dt(36, 62, "HÔPITAL", "#262624", 19) +
        dt(36, 84, "PARALYSÉ ?", "#c22d25", 19) +
        rep(2, (i) => dr(36, 96 + i * 12, [120, 86][i], 5, "#9c9b95")) +
        dc(284, 74, 26, "#262624") +
        dc(284, 74, 12, "#9c9b95") +
        rep(3, (i) =>
          dc(
            284,
            74,
            36 + i * 12,
            "none",
            `stroke="#f0b91e" stroke-width="3" class="son" style="animation-delay:${i * 0.25}s"`,
          ),
        ) +
        dr(0, 168, 360, 14, "#8a4b12"),
    ),
  accueil: () =>
    piece(
      "#51608c",
      "#364370",
      dr(20, 120, 200, 60, "#8a4b12") +
        dr(20, 112, 200, 10, "#a35a18") +
        dr(50, 88, 44, 26, "#262624") +
        fenetre(250, 40, 76, 76),
    ),
};

/* ---------- les lieux propres à ce jeu */
const mer = (y, h = 70) =>
  dr(0, y, 360, h, "#3d8db5") +
  rep(
    4,
    (i) =>
      `<g class="onde" style="animation-delay:${-i * 0.7}s">${rep(7, (k) => dr(-60 + k * 70 + i * 17, y + 8 + i * 13, 30, 3, "#a8d6ec"))}</g>`,
  );
const tract = (x, y, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r})">${dr(0, 0, 22, 28, "#fff")}${rep(4, (i) => dr(4, 5 + i * 5, [14, 11, 14, 8][i], 2, i ? "#9c9b95" : "#c22d25"))}</g>`;
const pancarte = (x, y, t, c) =>
  `<g class="tete" style="transform-origin:${x}px ${y + 90}px">${dr(x - 3, y, 6, 96, "#8a4b12")}${dr(x - 44, y - 6, 88, 44, c)}${dt(x, y + 23, t, "#fff", 17, 'text-anchor="middle"')}</g>`;
Object.assign(VUE, {
  parvis: () =>
    dr(0, 0, 360, 240, "#8fc7e6") +
    dr(0, 40, 240, 136, "#f1efe8") +
    dr(0, 34, 250, 10, "#c22d25") +
    dt(24, 66, "ENTRÉE", "#262624", 18) +
    dr(80, 86, 90, 90, "#33506e") +
    dl("M125 86V176", "#fff", 4) +
    dr(0, 176, 360, 64, "#77787c"),
  arret: () =>
    dr(0, 0, 360, 240, "#8fc7e6") +
    dr(0, 150, 360, 30, "#5f9c78") +
    dr(0, 176, 360, 64, "#77787c") +
    rep(5, (i) => dr(20 + i * 80, 210, 40, 4, "#fff", 'class="bande-h"')) +
    dr(40, 60, 120, 8, "#23479a") +
    dr(46, 68, 6, 112, "#262624") +
    dr(148, 68, 6, 112, "#262624") +
    dr(54, 72, 92, 70, "#cfe6f2") +
    dr(60, 140, 84, 8, "#8a4b12") +
    dr(200, 70, 5, 110, "#262624") +
    dc(202, 66, 18, "#f0b91e") +
    dt(202, 73, "4", "#262624", 20, 'text-anchor="middle"'),
  heli: () =>
    dr(0, 0, 360, 240, "#8fc7e6") +
    dr(0, 176, 360, 64, "#77787c") +
    dc(110, 210, 52, "#5e5f63") +
    dt(110, 222, "H", "#fff", 36, 'text-anchor="middle"') +
    `<g class="flotte"><g transform="translate(104 84)">${dp("M-40 0C-40-26 20-34 40-6L108-12V-2L40 12C20 26-40 24-40 0z", "#c22d25")}${dp("M-38-2C-36-18-14-22-6-20V2z", "#cfe0ee")}${dr(100, -26, 7, 24, "#c22d25")}${dr(-3, -40, 5, 16, "#262624")}<g class="pale">${dr(-66, -43, 132, 5, "#262624")}</g>${dl("M-34 30H34M-20 20V30M18 20V30", "#262624", 4)}</g></g>`,
  irm: () =>
    piece(
      "#cfdde3",
      "#9fb2ba",
      dc(110, 112, 74, "#fff") +
        dc(110, 112, 38, "#26335c") +
        dc(110, 112, 38, "none", 'stroke="#7fb2d9" stroke-width="5" class="son"') +
        dr(60, 122, 170, 12, "#e9e8e4") +
        dr(76, 134, 18, 50, "#9c9b95") +
        ecranM(282, 40, "#7fb2d9"),
    ),
  mer: () =>
    dr(0, 0, 360, 240, "#f2c98a") +
    dc(110, 96, 34, "#f0b91e", 'class="lampe"') +
    mer(108, 60) +
    dr(0, 166, 360, 74, "#e6d3a3") +
    rep(8, (i) => dc(20 + i * 46, 190 + (i % 3) * 14, 2, "#c9b27c")) +
    `<g class="flotte">${dp("M190 108h44l-8 12h-28z", "#fff")}${dp("M210 106V74l20 30z", "#c22d25")}</g>`,
  neige: () =>
    dr(0, 0, 360, 240, "#26335c") +
    dr(0, 176, 360, 64, "#dfe7f2") +
    dr(24, 60, 150, 116, "#3a4a78") +
    rep(6, (i) => dr(38 + (i % 3) * 44, 74 + ((i / 3) | 0) * 40, 26, 22, i % 4 ? "#1d2b57" : "#f0b91e")) +
    dr(196, 96, 60, 6, "#9c9b95") +
    rep(20, (i) =>
      dc(i * 18 + 6, 10 + ((i * 37) % 60), 2.2, "#fff", `class="neige2" style="animation-delay:${-i * 0.31}s"`),
    ),
  bloc: () =>
    piece(
      "#3f8a80",
      "#2f6b63",
      dc(110, 34, 30, "#e9e8e4") +
        rep(5, (i) =>
          dc(110 + 16 * Math.cos(i * 1.257), 34 + 16 * Math.sin(i * 1.257), 6, "#fff1c4", 'class="lampe"'),
        ) +
        dp("M84 60L40 176H180L136 60z", "#fff", 'opacity=".12"') +
        ecranM(196, 40),
    ) + lit(48, 204, "#4fae88", 1, "#f0c9a8", 120),
  journal: () =>
    piece(
      "#d9d4c6",
      "#b9b3a2",
      `<g transform="rotate(-3 120 110)">${dr(30, 34, 178, 140, "#fff")}${dt(44, 62, "LE COURRIER", "#262624", 23)}${dr(44, 72, 150, 3, "#262624")}${dr(44, 82, 70, 56, "#9fb2ba")}${dl("M78 138V112M78 118q-14-4-16-16M78 116q12-2 16-18", "#6b5326", 4)}${dr(68, 128, 20, 10, "#a8431a")}${rep(7, (i) => dr(124, 84 + i * 9, [70, 62, 70, 54, 70, 66, 40][i], 4, "#c4c2bb"))}${dr(44, 146, 150, 5, "#c4c2bb")}${dr(44, 156, 110, 5, "#c4c2bb")}</g>`,
    ),
  reserve: () =>
    piece(
      "#6d6a5c",
      "#4f4c41",
      rep(
        3,
        (k) =>
          dr(10, 36 + k * 46, 200, 6, "#8a4b12") +
          rep(6, (i) =>
            dr(
              14 + i * 32,
              14 + k * 46 + (i % 2) * 4,
              28,
              22 - (i % 2) * 4,
              ["#c98d63", "#a35a18", "#e0b078"][(i + k) % 3],
            ),
          ),
      ),
    ),
  piquet: () =>
    dr(0, 0, 360, 240, "#8fc7e6") +
    dr(0, 150, 360, 30, "#c9c7bf") +
    dr(0, 176, 360, 64, "#77787c") +
    mer(120, 30) +
    dr(0, 146, 360, 8, "#d2d1cc") +
    ["syndicat", "renfort", "ide2", "plombier"].map((k, i) => perso(k, 40 + i * 56, 214 - (i % 2) * 8, 0.86)).join("") +
    pancarte(46, 60, "DES LITS", "#c22d25") +
    pancarte(150, 52, "DU REPOS", "#6a3f9c") +
    `<g transform="translate(250 212)">${dr(-16, -26, 32, 26, "#44443f")}${dp("M-12-26C-16-46-2-44-2-62 8-50 16-44 12-26z", "#e08a1e", 'class="flamme"')}${dp("M-6-26C-8-38 0-38 1-46 6-38 8-34 6-26z", "#f0b91e", 'class="flamme"')}</g>`,
  incendie: () =>
    dr(0, 0, 360, 240, "#26335c") +
    dr(60, 40, 200, 140, "#5d6a8c") +
    rep(8, (i) =>
      dr(
        76 + (i % 4) * 46,
        58 + ((i / 4) | 0) * 50,
        28,
        30,
        i == 2 || i == 3 || i == 6 ? "#e08a1e" : "#1d2b57",
        i == 2 || i == 3 || i == 6 ? 'class="etin2"' : "",
      ),
    ) +
    rep(3, (i) =>
      dp(
        `M${168 + i * 28} 40C${160 + i * 28} 16 ${180 + i * 28} 20 ${180 + i * 28}-6 ${194 + i * 28} 14 ${200 + i * 28} 22 ${192 + i * 28} 40z`,
        ["#c22d25", "#e08a1e", "#f0b91e"][i],
        'class="flamme"',
      ),
    ) +
    dr(0, 180, 360, 60, "#44443f"),
  tempete: () =>
    dr(0, 0, 360, 240, "#4d5f77") +
    dr(0, 112, 360, 14, "#c9c7bf") +
    rep(4, (i) => dr(40 + i * 92, 126, 16, 60, "#8d8b85")) +
    `<g class="houle">${dp("M-40 240V150Q-10 110 30 146T110 146 190 146 270 146 350 146 430 146V240z", "#2f6f92")}</g><g class="houle" style="animation-delay:-1.4s">${dp("M-40 240V178Q0 142 40 174T130 174 220 174 310 174 400 174V240z", "#3d8db5")}</g>` +
    rep(16, (i) =>
      dl(
        `M${i * 25} ${10 + ((i * 31) % 70)}l-8 22`,
        "#cfdde6",
        2,
        `class="pluie2" style="animation-delay:${-i * 0.13}s"`,
      ),
    ),
  soleil: () =>
    dr(0, 0, 360, 240, "#f2b45a") +
    dc(110, 80, 48, "#fff1c4", 'class="lampe"') +
    dc(110, 80, 34, "#f0b91e") +
    dr(0, 176, 360, 64, "#d9a05a") +
    dr(200, 90, 120, 86, "#c98d63") +
    rep(3, (i) => dr(214 + i * 34, 106, 22, 26, "#8a5a3c")) +
    rep(4, (i) => dl(`M${30 + i * 46} 172q8-10 0-20t0-20`, "#e08a1e", 3, 'class="lampe"')),
  clinique: () =>
    dr(0, 0, 360, 240, "#8fc7e6") +
    mer(150, 90) +
    dp("M20 176Q120 140 230 176z", "#8ec76f") +
    dr(56, 66, 130, 100, "#f1efe8") +
    dr(50, 60, 142, 8, "#8d8b85") +
    rep(8, (i) => dr(68 + (i % 4) * 29, 82 + ((i / 4) | 0) * 34, 18, 20, "#f0b91e")) +
    dr(110, 40, 22, 20, "#fff") +
    dr(118, 42, 6, 16, "#c2409a") +
    dr(113, 47, 16, 6, "#c2409a"),
  pelouse: () =>
    dr(0, 0, 360, 240, "#8fc7e6") +
    dr(0, 150, 360, 90, "#8ec76f") +
    dr(20, 60, 220, 56, "#fff", 'stroke="#262624" stroke-width="3"') +
    rep(3, (i) => dr(34, 72 + i * 13, [180, 150, 110][i], 6, "#c22d25")) +
    `<g transform="translate(60 206)">${dp("M0 0V-24H20L36-48H92L112-24H134V0z", "#197754")}${dp("M42-44H62V-26H30zM68-44H88L102-26H68z", "#cfe0ee")}${dc(28, 2, 13, "#262624")}${dc(108, 2, 13, "#262624")}</g>`,
  tableau: () =>
    piece(
      "#d5dfd4",
      "#a9b8a7",
      dr(30, 30, 180, 110, "#fff", 'stroke="#9c9b95" stroke-width="4"') +
        rep(5, (i) =>
          dr(
            46 + i * 32,
            120 - [30, 46, 40, 66, 80][i],
            20,
            [30, 46, 40, 66, 80][i],
            ["#23479a", "#197754", "#f0b91e", "#d9641e", "#c22d25"][i],
          ),
        ) +
        dr(20, 168, 200, 12, "#8a4b12"),
    ),
  eau: () =>
    piece(
      "#b7c9cf",
      "#8da3aa",
      rep(3, (k) =>
        rep(
          6 - k,
          (i) =>
            `<g transform="translate(${34 + i * 30 + k * 15} ${200 - k * 38})">${dr(-9, -30, 18, 30, "#7fc6ee")}${dr(-4, -37, 8, 8, "#23479a")}${dr(-9, -20, 18, 8, "#fff")}</g>`,
        ),
      ),
    ),
});
VUE.reunion = () =>
  piece("#7a86a6", "#4c587a", dr(40, 30, 150, 86, "#fff") + dl("M54 100L84 78 110 88 140 56 176 44", "#c22d25", 5)) +
  ["cadre", "voisine", "agent", "medecin"].map((k, i) => perso(k, 30 + i * 56, 206, 0.74)).join("") +
  dr(0, 176, 236, 18, "#8a4b12") +
  rep(4, (i) => dr(20 + i * 56, 168, 20, 8, "#fff"));

/* ---------- les objets, posés au premier plan. L'origine est au sol */
const berceau = (x) =>
  `<g transform="translate(${x} 0)" class="respire">${dr(-15, -26, 30, 14, "#cfe0ee")}${dc(-5, -28, 6, "#f0c9a8")}${dr(-12, -12, 3, 12, "#9c9b95")}${dr(9, -12, 3, 12, "#9c9b95")}</g>`;
export const OBJ = {
  chien: () =>
    `<g>${dp("M-34-12H18C28-12 28-22 34-24L46-18 40-10 30-8 26-2H-34z", "#8a4b12")}${dc(38, -19, 2, "#262624")}${dp("M28-24l-4 14-6-8z", "#6b3a0d")}${rep(4, (i) => dr(-30 + i * 16, -4, 6, 6, "#6b3a0d"))}${dl("M-34-10q-12-4-12-14", "#8a4b12", 5, 'class="queue2"')}</g>`,
  jambe: () =>
    `<g transform="rotate(12)">${dp("M-8-62H10L7-14H22V0H-6z", "#e0b078")}${dr(-10, -66, 22, 10, "#9c9b95")}${dr(-7, -6, 30, 7, "#262624")}</g>`,
  pile: () => rep(9, (i) => dr(-26 + (i % 3) * 2, -6 - i * 6, 50, 5, i % 2 ? "#fff" : "#e9e8e4", 'stroke="#c4c2bb"')),
  papier: () => tract(-12, -54, -6),
  tel: () =>
    `<g class="tete">${dr(-15, -56, 30, 54, "#262624")}${dr(-12, -51, 24, 42, "#7fc6ee")}${dp("M-4-38l12 8-12 8z", "#fff")}</g>`,
  brancard: () =>
    `<g transform="translate(-60 0)">${lit(0, 0, "#7fb2d9", 0)}${dt(46, -46, "Brigitte", "#262624", 13, 'text-anchor="middle"')}</g>`,
  valise: () =>
    dr(-26, -38, 52, 38, "#6a3f9c") + dl("M-10-38V-48H10V-38", "#262624", 5) + dr(-26, -22, 52, 5, "#f0b91e"),
  mallette: () =>
    dr(-28, -34, 56, 34, "#262624") + dl("M-10-34V-43H10V-34", "#262624", 5) + dr(-5, -22, 10, 7, "#f0b91e"),
  bouquet: () =>
    dp("M-10-4L0-34 10-4z", "#197754") +
    [
      [-10, -42, "#c22d25"],
      [8, -46, "#f0b91e"],
      [0, -56, "#f2a7c0"],
      [-14, -54, "#fff"],
      [15, -57, "#6a3f9c"],
    ]
      .map(([x, y, c]) => dc(x, y, 8, c))
      .join(""),
  zzz: () =>
    rep(3, (i) =>
      dt(-10 + i * 16, -46 - i * 18, "Z", "#fff", 18 + i * 7, `class="bulle" style="animation-delay:${-i * 1.2}s"`),
    ),
  bille: () =>
    dc(-14, -9, 9, "#23479a") + dc(10, -9, 9, "#197754") + dc(-1, -24, 11, "#c22d25") + dc(-5, -28, 3, "#fff"),
  fauteuil: () => dp("M-28 0V-50H-14V-24H22V0z", "#c22d25") + dr(16, -34, 10, 34, "#8f1f19"),
  fleche: () =>
    dr(-3, -70, 6, 70, "#262624") +
    dp("M-34-70H18L34-58 18-46H-34z", "#f0b91e") +
    dp("M34-42H-18L-34-30-18-18H34z", "#197754"),
  tournevis: () =>
    `<g class="aimant"><g transform="rotate(-90)">${dr(-6, -24, 12, 26, "#c22d25")}${dr(-2.5, -52, 5, 28, "#9c9b95")}</g></g>`,
  sac: () => dp("M-22 0V-34Q0-50 22-34V0z", "#55554f") + dl("M-12-38Q0-58 12-38", "#262624", 4),
  cigarette: () =>
    dr(-20, -8, 28, 6, "#fff") +
    dr(8, -8, 10, 6, "#d9641e") +
    `<g class="fumee">${dc(20, -14, 5, "#fff")}${dc(16, -20, 6, "#fff")}</g>`,
  horloge: () => dc(0, -56, 24, "#fff", 'stroke="#262624" stroke-width="4"') + dl("M0-56V-72M0-56L10-44", "#262624", 4),
  berceaux: () => [-38, 0, 38].map(berceau).join(""),
  bulle: () =>
    dp("M-40-86H44V-50H-14L-26-38V-50H-40z", "#fff") + dt(2, -62, "Ja, ja.", "#262624", 18, 'text-anchor="middle"'),
  assiette: () =>
    `<ellipse cx="0" cy="-6" rx="34" ry="9" fill="#fff"/>` +
    dp("M-18-9Q0-26 18-9z", "#e0b078") +
    rep(2, (i) => dl(`M${-6 + i * 12}-24q5-6 0-12`, "#fff", 2.5, 'class="lampe"')),
  ordi: () =>
    dr(-34, -62, 68, 44, "#262624") +
    dr(-30, -58, 60, 36, "#0d1c47") +
    dt(0, -36, "DÉCÉDÉE", "#ff9d94", 12, 'text-anchor="middle" class="clig2"') +
    dr(-8, -18, 16, 10, "#262624") +
    dr(-22, -8, 44, 6, "#262624"),
  goutte: () =>
    dp("M-20-26H20L15 0H-15z", "#9c9b95") +
    rep(2, (i) => dc(0, -120, 4, "#7fc6ee", `class="goutte" style="animation-delay:${-i * 0.55}s"`)),
  cadre: () =>
    dr(-26, -66, 52, 56, "#f0b91e") +
    dr(-20, -60, 40, 44, "#cfe0ee") +
    dc(0, -34, 11, "#44443f") +
    dp("M-10-40l-2-12 9 6zM10-40l2-12-9 6z", "#44443f") +
    dc(-4, -35, 1.8, "#f0b91e") +
    dc(4, -35, 1.8, "#f0b91e"),
  vitre: () =>
    dr(-40, -88, 80, 70, "#cfe6f2", 'opacity=".8"') +
    dl("M0-54L-26-80M0-54L22-84M0-54L30-40M0-54L-20-28M0-54L6-26", "#fff", 2.5) +
    dr(-46, -18, 92, 18, "#8a4b12"),
  foule: () =>
    [-58, -30, 0, 28]
      .map((x, i) => `<g opacity="1">${perso(["fils", "voisine", "pere", "mere"][i], x, 0, 0.62)}</g>`)
      .join(""),
  helico: () => "",
  voiture: () =>
    `<g transform="translate(-170 -6)">${dp("M0 0V-36L14-58H118L140-30H166V0z", "#262624")}${dp("M20-52H52V-34H12zM58-52H88V-34H58zM94-52H114L130-34H94z", "#9fb2ba")}${dc(34, 2, 14, "#0a0a0a")}${dc(134, 2, 14, "#0a0a0a")}<g class="fumee">${dc(-6, -4, 6, "#9c9b95")}${dc(-10, -8, 8, "#9c9b95")}</g></g>`,
  banc: () => "",
  jumeau: () => perso(["#f0c9a8", "court", "#9b9b95", "#7fb2d9", "#fff", "badge", "neutre"], 0, 8, 1.05),
};

/* les crises et les décisions : un lieu, un visage, un objet */
const CRI = {
  ete: ["poisson", "idefat"],
  tarif: ["tableau", "cadre"],
  eau: ["eau", "medecin"],
  demandes: ["reunion", "urgentiste"],
  projet: ["reunion", "medecin"],
  banderole: ["pelouse", "pere"],
  greve: ["piquet", "syndicat"],
  panne: ["clinique", ["#f0c9a8", "ras", "#9b9b95", "#44443f", "#c2409a", "montre", "gai"]],
  normes: ["couloir", "plombier"],
  cyber: ["serveurs", "info"],
  sauvegarde: ["postes", "info"],
  canicule: ["soleil", "idefat"],
  grippe: ["attente", "urgentiste"],
  brancard: ["couloir", "agent"],
  heberge: ["chambre", "interne2"],
  ville: ["standard", "medecin"],
  pontdor: ["clinique", "chirurgien"],
  maire: ["naissance", ["#f0c9a8", "court", "#d2d1cc", "#152a63", "#fff", "tel", "gai"]],
  robot: ["bloc", "chirurgien"],
  plan: ["bureau", "magistrat"],
  vide: ["chambre", "magistrat"],
  certif: ["hall", "magistrat"],
  depart: ["bureau", "cadre"],
  absents: ["bureau", "idefat"],
  cadre: ["bureau", "ide"],
  erreur: ["pharmacie", "idefat"],
  homonymes: ["chambre", "agentacc"],
  logement: ["arret", "renfort"],
  usagers: ["reunion", "voisine"],
  vacataires: ["couloir", "ide2"],
  machine: ["labo", "biologiste"],
  feu: ["incendie", "agent"],
  feu2: ["chambre", "plombier"],
  tempete: ["tempete", "agent"],
  coupure: ["soussol", "plombier"],
  epidemie: ["soins", "ide"],
  penurie: ["pharmacie", "pharmacien"],
  violence: ["couloir", "police"],
  vote: ["reunion", "magistrat"],
};
/* i : { f visage, s lieu, o objet, h humeur } */
export function vignette(k, i) {
  const c = CRI[k];
  if (!c && !i) return "";
  let s, f, o;
  if (i) {
    s = i.s;
    f = i.f ? [...i.f.slice(0, 6), i.h || "neutre"] : "cadre";
    o = i.o;
  } else {
    [s, f] = c;
  }
  return `<svg class="vg" viewBox="0 34 360 190" aria-hidden="true">${(VUE[s] || VUE.couloir)({})}${o && OBJ[o] ? `<g transform="translate(${o == "foule" ? 150 : o == "goutte" ? 120 : o == "tournevis" ? 170 : o == "brancard" ? 130 : 206} 214)">${OBJ[o]()}</g>` : ""}${i?.e ? enfant(300, 222, 1.7) + enfant(250, 220, 1.35) : perso(f, 306, 222, 1.24)}</svg>`;
}
export const portrait = (f, h) =>
  `<svg class="po" viewBox="-30 -142 60 62" aria-hidden="true">${perso([...f.slice(0, 6), h || "neutre"], 0, 0, 1)}</svg>`;
export const tetes = (f, h, x, y, s) => perso([...f.slice(0, 6), h || "neutre"], x, y, s);
export const picto = (k, x, y) => `<g transform="translate(${x} ${y})">${OBJ[k]()}</g>`;
