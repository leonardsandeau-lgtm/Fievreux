/* Les icônes de la barre : un petit bâtiment à la couleur du service, et son signe. */
const p = (d, f, x = "") => `<path d="${d}" fill="${f}" ${x}/>`,
  r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`,
  c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const W = "#fff",
  E = "#262624",
  J = "#f0b91e",
  R = "#c22d25",
  S = {
    coop: c(27, 18, 9, W) + c(47, 18, 9, J) + r(27, 16, 20, 4, W),
    grands:
      p("M10 34V22l10-8 10 8v12z", W) +
      p("M34 34V10h16v24z", J) +
      r(38, 14, 3, 4, E) +
      r(43, 14, 3, 4, E) +
      r(38, 21, 3, 4, E) +
      r(43, 21, 3, 4, E) +
      r(17, 26, 6, 8, E),
    grande: r(18, 12, 10, 20, W) + r(32, 4, 10, 28, J) + r(46, 16, 10, 16, W),
    urg: r(33, 7, 8, 22, W) + r(26, 14, 22, 8, W),
    med: r(20, 20, 34, 7, W) + r(20, 10, 4, 20, W) + r(50, 22, 4, 8, W) + c(29, 16, 4, W),
    ger: p("M30 30V14a7 7 0 0114 0", "none", `stroke="${E}" stroke-width="4.5"`) + c(26, 10, 0, W),
    chir: p("M20 28L46 6l6 5-26 19z", W) + p("M20 28l-2 5 8-3z", E),
    bloc: c(37, 16, 11, W) + c(37, 16, 5, J) + r(35, 2, 4, 6, W),
    ima: c(37, 18, 12, W) + c(37, 18, 6, "#5b9bcf"),
    lab: p("M33 4h8v9l9 17H24l9-17z", W) + p("M29 22h16l4 8H25z", J),
    smr: c(38, 8, 5, W) + p("M34 14h8l2 10 6 6-3 3-8-7-1 0-7 7-3-3 6-7z", W),
    hdj:
      c(37, 18, 8, J) +
      [0, 45, 90, 135, 180, 225, 270, 315]
        .map((a) => `<rect x="35.5" y="3" width="3" height="6" fill="${J}" transform="rotate(${a} 37 18)"/>`)
        .join(""),
    mat: p("M22 16h26a12 12 0 01-26 0z", W) + p("M35 15V4a12 12 0 0113 11z", W) + c(29, 31, 3, W) + c(43, 31, 3, W),
    rea: p("M16 19h12l4-9 6 17 5-12 3 4h12", "none", `stroke="${W}" stroke-width="4"`),
    dia: p("M37 4c9 12 11 16 11 19a11 11 0 01-22 0c0-3 2-7 11-19z", W),
    uhcd: c(37, 18, 12, W) + r(36, 9, 3, 10, E) + p("M37 17l8 5-1.500 2.500-8-5z", E),
    psy: r(35, 3, 4, 28, W) + p("M23 5h4v7a10 8 0 0020 0V5h4v7a14 12 0 01-28 0z", W) + r(31, 29, 12, 3, W),
    ped:
      p("M37 2l10 12-10 15-10-15z", J) +
      p("M37 2l10 12H37z", R) +
      p("M37 14v15l-10-15z", "#5b9bcf") +
      p("M37 29q-8 1-9 5", "none", `stroke="${W}" stroke-width="2.500"`),
    pal:
      p("M37 33C22 26 22 10 37 3c15 7 15 23 0 30z", W) +
      r(36, 10, 2, 24, "#6f8050") +
      p("M37 20l7-6M37 25l-7-6", "none", `stroke="#6f8050" stroke-width="2"`),
    dim: r(24, 7, 26, 24, W) + r(28, 12, 18, 3, E) + r(28, 18, 18, 3, E) + r(28, 24, 11, 3, E),
    rh: p("M24 18h26v8a8 8 0 01-8 8H32a8 8 0 01-8-8z", E) + r(30, 6, 3, 9, E) + r(37, 4, 3, 11, E),
    ifsi: p("M37 6l20 9-20 9-20-9z", W) + p("M27 22v7c6 5 14 5 20 0v-7l-10 5z", W),
    log: r(22, 18, 14, 14, W) + r(38, 18, 14, 14, W) + r(30, 3, 14, 13, J),
  };
export function icone(k, co, d) {
  if (k == "voie")
    return `<svg viewBox="0 0 74 58" aria-hidden="true">${p("M4 44L32 14h12L70 44z", co || "#5b7fa8")}${d ? r(33, 18, 8, 5, W) + r(32, 27, 10, 6, W) + r(31, 37, 12, 7, W) : r(33, 20, 8, 20, W) + r(27, 26, 20, 8, W)}</svg>`;
  if (k == "station")
    return `<svg viewBox="0 0 74 58" aria-hidden="true">${r(0, 40, 74, 18, "#5d6470")}${r(34, 26, 6, 20, "#262624")}${c(37, 20, 17, "#f0b91e")}${p("M28 28V12h4l5 8 5-8h4v16h-4V19l-5 7-5-7v9z", "#17264f")}</svg>`;
  if (k == "heli")
    return `<svg viewBox="0 0 74 58" aria-hidden="true">${r(11, 0, 52, 58, "#6a3f9c")}${c(37, 29, 20, "#44443f")}${r(27, 18, 5, 22, W)}${r(42, 18, 5, 22, W)}${r(27, 27, 20, 5, W)}</svg>`;
  if (k == "acces")
    return `<svg viewBox="0 0 74 58" aria-hidden="true">${r(0, 38, 74, 20, "#4b9cc6")}${r(4, 26, 66, 9, "#5b7fa8")}${r(12, 35, 8, 16, "#8d8b85")}${r(54, 35, 8, 16, "#8d8b85")}${r(24, 14, 22, 12, W)}${r(46, 18, 7, 8, W)}${r(33, 15, 4, 10, "#c22d25")}${r(30, 18, 10, 4, "#c22d25")}${c(30, 27, 4, E)}${c(47, 27, 4, E)}</svg>`;
  if (k == "allee")
    return `<svg viewBox="0 0 74 58" aria-hidden="true">${p("M4 44L32 14h12L70 44z", "#d2d1cc")}${p("M36 18h2l3 7h-8zM31 32h12l3 8H28z", W)}</svg>`;
  if (k == "dep")
    return `<svg viewBox="0 0 74 58" aria-hidden="true">${r(4, 26, 24, 32, "#d2d1cc")}${r(46, 14, 24, 44, "#1d4b8f")}${[0, 1].map((i) => r(51 + i * 9, 22, 6, 7, J) + r(51 + i * 9, 35, 6, 7, J)).join("")}${p("M10 14h18V6l12 11-12 11v-8H10z", E)}</svg>`;
  if (k == "dem")
    return `<svg viewBox="0 0 74 58" aria-hidden="true">${p("M6 58V28l8 5 7-9 9 10 6-4v28z", "#8f1f19")}${r(12, 42, 6, 7, J)}${r(23, 42, 6, 7, J)}${p("M30 4h34v5H30z", E)}${r(59, 4, 5, 54, E)}${r(40, 8, 3, 14, E)}${c(41.5, 28, 9, "#44443f")}</svg>`;
  if (k == "arb")
    return `<svg viewBox="0 0 74 58" aria-hidden="true">${r(34, 34, 6, 18, "#8a4b12")}${c(37, 24, 16, "#197754")}${c(47, 19, 9, "#4fae88")}</svg>`;
  if (k == "ile")
    return `<svg viewBox="0 0 74 58" aria-hidden="true">${r(20, 16, 34, 30, co)}${d == "o" ? r(4, 16, 14, 30, J) : d == "e" ? r(56, 16, 14, 30, J) : r(20, 2, 34, 12, J)}</svg>`;
  return `<svg viewBox="0 0 74 58" aria-hidden="true">${r(11, 0, 52, 38, co)}${r(11, 38, 52, 20, "#e4e2db")}${[0, 1, 2, 3].map((i) => r(17 + i * 11, 43, 7, 8, i % 3 ? J : "#7d93ad")).join("")}${S[k] || ""}</svg>`;
}
