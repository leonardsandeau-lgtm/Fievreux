/* Les textes et les plans des quatre flux et du niveau -1. Aucune règle ici : tout vient de reseau.js. */
import { SERV, N, pont, C } from "./donnees.js";
import * as R from "./reseau.js";
import { panneau } from "./entrees.js";
import * as CH from "./chariots.js";
import { CH as CHAR, genes } from "./trafic.js";
import { CIRC } from "./logistique.js";
const nb = (n, m) => `${n.toLocaleString("fr")} ${m}${n > 1 ? "s" : ""}`,
  ln = (v) => Math.round(v).toLocaleString("fr"),
  pc = (v) => Math.round(v * 100) + " %",
  clair = (c) => (c == C.J ? "#262624" : "#fff");
const O = { pat: -2.6, soi: 2.6, pub: 7.8, logi: -7.8 };
/* le plan de l'île, vu de dessus, avec les rubans d'un type ou de tous */
/* q : un seul circuit de la logistique, ou les malades conduits d'un service à l'autre */
export function plan(E, type, niv = 0, q = null) {
  const n = R.net(E),
    i = E.ile,
    K = 24,
    W = (i.x1 - i.x0 + 1) * K,
    H = (i.z1 - i.z0 + 1) * K,
    x = (c) => ((c % N) - i.x0 + 0.5) * K,
    y = (c) => (((c / N) | 0) - i.z0 + 0.5) * K,
    A = {};
  let s = "";
  for (const r of n.RT) {
    if (r.niv != niv || (type && r.t != type)) continue;
    if (q == "bra" && !(typeof r.a == "number" && typeof r.b == "number")) continue;
    if (q && q != "bra" && r.qs && !r.qs.some((z) => z[0] == q)) continue;
    for (let j = 1; j < r.c.length; j++) {
      const a = Math.min(r.c[j - 1], r.c[j]),
        b = Math.max(r.c[j - 1], r.c[j]),
        k = r.t + a + "," + b;
      (A[k] ??= { t: r.t, a, b, v: 0 }).v += r.v;
    }
  }
  for (let z = i.z0; z <= i.z1; z++)
    for (let q = i.x0; q <= i.x1; q++) {
      const c = z * N + q;
      if (niv ? R.galerieEn(E, c) : E.g[c] == 1)
        s += `<rect x="${(q - i.x0) * K}" y="${(z - i.z0) * K}" width="${K}" height="${K}" fill="${niv ? (n.cr.has(c) ? "#d8584f" : ["#fff", "#fff", "#b9d4ec", "#e3c67c", "#7fae9a"][R.sous(E).g[c] || 1]) : n.fr[c] ? "#e9a7a1" : "#fff"}"/>`;
    }
  for (const b of E.bats)
    if (b.k != "arb") {
      const t = SERV[b.k].t * K,
        X = (b.x - i.x0) * K,
        Y = (b.z - i.z0) * K,
        rel = !niv || n.P[b.id] != null;
      s += `<rect x="${X + 1}" y="${Y + 1}" width="${t - 2}" height="${t - 2}" fill="${SERV[b.k].c}" opacity="${niv ? (rel ? 0.55 : 0.18) : 0.9}"><title>${SERV[b.k].nom}</title></rect>`;
    }
  if (niv)
    for (const r of R.sous(E).r) {
      const D = R.LOC[r.k];
      s += `<rect x="${(r.x - i.x0) * K + 2}" y="${(r.z - i.z0) * K + 2}" width="${D.w * K - 4}" height="${D.h * K - 4}" fill="${D.c}"><title>${D.nom}</title></rect>`;
    }
  const L = Object.values(A),
    mx = Math.max(20, ...L.map((z) => z.v));
  for (const z of L) {
    const w = 1.5 + 5 * Math.sqrt(z.v / mx),
      o = type ? 0 : O[z.t] * 0.9;
    s += `<path d="M${x(z.a) + o} ${y(z.a) + o}L${x(z.b) + o} ${y(z.b) + o}" stroke="${q ? CIRC[q].c : R.TYPES[z.t].c}" stroke-width="${w.toFixed(1)}" stroke-linecap="square"/>`;
  }
  const bx = E.bats.filter((b) => b.k != "arb"),
    X0 = Math.max(0, Math.min(pont(E), ...bx.map((b) => b.x)) - i.x0 - 1) * K,
    X1 = Math.min(W / K, Math.max(pont(E), ...bx.map((b) => b.x + SERV[b.k].t)) - i.x0 + 1) * K,
    Y0 = Math.max(0, Math.min(...bx.map((b) => b.z)) - i.z0 - 1) * K;
  return `<svg viewBox="${X0} ${Y0} ${X1 - X0} ${H - Y0}" class="pln" style="background:${niv ? "#b59a7c" : "#cfe0b4"}" role="img" aria-label="Plan ${niv ? "du niveau -1" : "de l'île"}">${s}</svg>`;
}
export const onglets = (E, cur) =>
  `<div class="sg fxo">${Object.entries(R.TYPES)
    .map(([k, t]) => {
      const v = R.vu(E, k);
      return `<button data-fx="${k}" aria-pressed="${cur == k}" ${v ? "" : "disabled"} style="--c:${t.c};--i:${clair(t.c)}">${t.t}</button>`;
    })
    .join("")}</div>`;
export function ecranType(E, t, { eur, choix }) {
  if (t == "logi" && E.lg) return CH.ecran(E, { eur, plan, onglets: onglets(E, t), encombre });
  const n = R.net(E),
    s = n.st[t],
    F = R.regl(E),
    T = R.TYPES[t],
    bas = Object.keys(R.sous(E).g).length > 0;
  const D = (q, v, mal) => `<dt>${q}</dt><dd class="${mal ? "m" : ""}">${v}</dd>`;
  let ch = "",
    re = "",
    lev = "";
  if (t == "soi") {
    ch =
      D(
        "Pas par agent et par poste",
        `${(s.tot ? n.st.pas / 1000 : 0).toLocaleString("fr", { maximumFractionDigits: 1 })} km`,
        n.st.pas > 5600,
      ) + D("Équipes qui arrivent par le bas", pc(n.st.vet));
    re = `Les longs trajets et les allées pleines fatiguent. Effet du moment : <b>${pt(
      R.modifs(E)
        .filter((z) => z.cle == "fat")
        .reduce((a, z) => a + z.v, 0),
      "de fatigue",
    )}</b>.`;
    lev = `<h3>Matériel et tenues des services</h3>${choix(
      "fxr",
      R.ARM.map((z, i) => ["arm:" + i, z[0]]),
      "arm:" + F.arm,
    )}<p>Des agents de logistique remplissent les armoires la nuit : moitié moins d'allers-retours, 90 000 € par an.</p>`;
  }
  if (t == "pub") {
    ch = D("Visiteurs par jour", ln(s.v / 2)) + D("Trajet dans des allées pleines", pc(s.g), s.g > 0.6);
    re =
      "Une visite aide un malade. Une foule dans l'allée des brancards irrite tout le monde, et cela se lit dans la confiance des habitants.";
    lev = `<h3>Heures de visite</h3>${choix(
      "fxr",
      R.VISITES.map((z, i) => ["vis:" + i, z[0]]),
      "vis:" + F.vis,
    )}<p>${["Un visiteur sur deux en plus. Les familles apprécient, les équipes sont souvent interrompues.", "Le réglage habituel.", "Moitié moins de monde. Les familles vous le reprocheront."][F.vis]}</p>`;
  }
  if (t == "logi") {
    ch = D("Sur le chemin des malades", pc(Math.min(1, n.st.x)), n.st.x > 0.7) + D("Par le niveau -1", pc(s.bas));
    re =
      "Un chariot de linge sale qui croise un brancard ralentit les deux, et transporte des microbes. Séparer les circuits réduit les événements indésirables, jusqu'à 18 %.";
    lev = `<h3>Heures de livraison</h3>${choix(
      "fxr",
      R.LIVR.map((z, i) => ["liv:" + i, z[0]]),
      "liv:" + F.liv,
    )}<p>${["Repas et linge circulent en même temps que les visites et les brancards.", "Moitié moins de croisements. 70 000 € d'heures de nuit par an.", "Presque plus de croisements. 160 000 € par an."][F.liv]}</p>`;
  }
  const nc = n.nc;
  return `${onglets(E, t)}<div class="g2 gf"><section class="pan"><h2>${T.t}, sur une journée</h2><div class="pls">${plan(E, t)}${bas ? plan(E, t, 1) : ""}</div><p class="leg"><span><i style="background:${T.c}"></i>plus le trait est large, plus il passe de monde</span>${nc ? '<span><i style="background:#e9a7a1"></i>allée pleine</span>' : ""}${bas ? "<span>à droite, le niveau -1</span>" : ""}</p></section><div><section class="pan"><dl class="cq gros">${D("Passages par jour", ln(s.v))}${ch}</dl><p>${re}</p><button class="bt" data-fxv="${t}">Voir sur la carte</button></section>${t == "logi" ? "" : panneau(E)}<section class="pan">${lev}</section>${encombre(E)}</div></div>`;
}
const pt = (v, q) =>
  `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toLocaleString("fr", { maximumFractionDigits: 1 })} ${Math.abs(v) >= 2 ? "points" : "point"} ${q}`;
function encombre(E) {
  const n = R.net(E);
  if (!n.nc) return '<section class="pan"><h3>Aucune allée pleine</h3></section>';
  let c = -1;
  for (let i = 0; i < N * N; i++) if (n.fr[i] && (c < 0 || n.Q[i] > n.Q[c])) c = i;
  const P = { pat: 2.6, soi: 0.22, pub: 0.42, logi: 1.7 },
    L = Object.keys(P)
      .map((t) => [t, n.L[t][c] * P[t]])
      .filter((z) => z[1] > 1),
    S = L.reduce((a, z) => a + z[1], 0);
  return `<section class="pan"><h3>${nb(n.nc, "case")} d'allée ${n.nc > 1 ? "trop pleines" : "trop pleine"}</h3><p>Dans la plus chargée, tout le monde va ${pc(1 - 1 / n.fr[c])} moins vite. Qui prend la place :</p><i class="bl">${L.map(([t, v]) => `<i style="width:${((v / S) * 100).toFixed(1)}%;background:${R.TYPES[t].c}" title="${R.TYPES[t].t} : ${pc(v / S)}"></i>`).join("")}</i><p>Tracez une seconde allée en parallèle${R.ouvertSS(E) ? ", ou faites descendre une partie des trajets au niveau -1" : ""}.</p></section>`;
}
/* la légende de la carte des flux */
export const legende = (E, cur, bas) => {
  const V = R.vus(E),
    T = (t) =>
      `<button data-fxl="${t}" aria-pressed="${cur.split(":")[0] == t}" style="--c:${R.TYPES[t].c};--i:${clair(R.TYPES[t].c)}">${R.TYPES[t].t}</button>`,
    n = R.net(E),
    g = bas ? 0 : genes(E, cur).size;
  /* un flux à la fois ; la logistique se détaille par circuit */
  return (
    V.map(T).join("") +
    (cur.startsWith("logi")
      ? `<div class="fc">${Object.entries(CHAR)
          .map(
            ([k, [c, n]]) =>
              `<button data-fxl="logi:${k}" aria-pressed="${cur == "logi:" + k}" style="--c:${c};--i:${clair(c)}">${n.replace(/^./, (z) => z.toUpperCase())}</button>`,
          )
          .join("")}</div>`
      : "") +
    `<p>${!cur ? "Choisissez un flux : lui seul se colore. " : "Les nombres sont des passages par jour. Touchez un service pour ne voir que ses trajets. "}${bas ? `${Object.keys(n.P2).length ? `En bas : ${pc(n.st.soi.bas)} des trajets de soignants, ${pc(n.st.logi.bas)} des chariots.` : "Rien ne passe encore en bas."}` : g ? "En rouge, les passages bouchés : touchez-les pour savoir par qui." : "Aucun passage bouché sur ce trajet."}${V.length < 4 ? " D'autres flux se distingueront quand l'hôpital grandira." : ""}</p>`
  );
};

/* ---------- le niveau -1 */
export function ficheSous(E, entete, eur) {
  const n = R.net(E),
    G = R.sous(E),
    L = E.bats.filter((b) => b.k != "arb" && b.ok),
    re = L.filter((b) => n.P[b.id] != null),
    no = L.filter((b) => n.P[b.id] == null),
    ch = G.r.reduce((s, r) => s + R.LOC[r.k].ch, 0) + Object.keys(G.g).length * 1.2,
    quai = R.aLocal(E, "quai"),
    vet = R.aLocal(E, "vet");
  return (
    entete("Niveau -1", "#7a5a3f") +
    `<section>${R.noye(E) ? `<p class="gr"><b>Sous l'eau encore ${nb(Math.ceil(E.ss.eau - E.t), "jour")}.</b> Des pompes l'éviteraient.</p>` : !re.length ? `<p class="gr">Creusez une galerie depuis la rampe jusque sous un service. Il aura son monte-charge.</p><p>Ensuite, le quai de livraison fait descendre les chariots, et les vestiaires font descendre les équipes. En haut, les allées se vident pour les malades.</p>` : ""}<dl class="cq gros"><dt>Services reliés</dt><dd>${re.length} sur ${L.length}</dd><dt>Chariots qui passent en bas</dt><dd>${quai ? pc(n.st.logi.bas) : "aucun"}</dd><dt>Équipes qui passent en bas</dt><dd>${vet ? pc(n.st.vet) : "aucune"}</dd><dt>Coût de fonctionnement</dt><dd>${eur(ch)} par an</dd></dl>${re.length && !quai ? "<p><b>Il manque un quai de livraison :</b> sans lui, les chariots restent en haut.</p>" : ""}${n.cr.size ? "<p><b>En rouge, le sale passe par les galeries du propre.</b> Donnez-lui les siennes, jusqu'au local des déchets.</p>" : ""}${re.length && !vet ? "<p><b>Il manque des vestiaires :</b> sans eux, les équipes arrivent par le haut.</p>" : ""}</section>${re.length > 1 ? `<section><h3>Brancards entre deux services reliés</h3><div class="sg"><button data-ssp="0" aria-pressed="${!G.pat}">Par les allées</button><button data-ssp="1" aria-pressed="${!!G.pat}">Par le niveau -1</button></div><p>En bas, personne à croiser et 25 % plus vite.</p></section>` : ""}${no.length && re.length ? `<section><h3>Pas encore reliés</h3><p>${no.map((b) => SERV[b.k].nom).join(", ")}.</p></section>` : ""}`
  );
}
export function ficheLocal(E, r, entete, eur) {
  const D = R.LOC[r.k],
    n = R.net(E),
    j = Math.ceil((r.f - E.t) / 7);
  return (
    entete(D.nom, D.c) +
    `<section><p class="gr">${D.quoi}</p><p><b>${j > 0 ? `Chantier, encore ${nb(j, "semaine")}.` : n.R[r.id] == null ? "Aucune galerie n'y mène depuis la rampe : le local ne sert pas." : R.noye(E) ? "Sous l'eau." : "En service."}</b></p><dl class="cq"><dt>Fonctionnement</dt><dd>${eur(D.ch)} par an</dd></dl>${r.k == "mort" ? '<button class="bt" data-f="deces">Voir le circuit du décès</button>' : ""}<button class="bt g" data-ssr="${r.id}">Enlever ce local<em>${eur(Math.round(D.cout * 0.03) * 10)} récupérés</em></button></section>`
  );
}
export function ficheOutilSS(E, k, entete, eur) {
  if (R.estGal(k)) {
    const x = R.net(E).cr.size;
    return (
      entete(R.GAL[k].t, "#7a5a3f") +
      `<section><p class="gr">${R.GAL[k].x}</p><p>${k == "gal4" ? "Touchez la case où les deux galeries se coupent." : "Appuyez n'importe où, glissez, relâchez. Un service se relie quand une galerie passe sous lui."}</p><dl class="cq">${k == "gal4" ? `<dt>Un passage</dt><dd>${eur(R.PRIXPONT)}</dd><dt>Déjà construits</dt><dd>${R.ponts(E)} sur ${R.MAXPONT}</dd>` : `<dt>Une case</dt><dd>${eur(R.PRIXGAL)}</dd><dt>Changer l'usage d'une case</dt><dd>${eur(R.PRIXTYPE)}</dd>`}<dt>Cases où le propre croise le sale</dt><dd class="${x ? "m" : "p"}">${x}</dd></dl><p>Un clic sur une galerie du même usage la rebouche, et la rembourse pendant trois jours.</p></section>`
    );
  }
  const D = R.LOC[k.slice(2)];
  return (
    entete(D.nom, D.c) +
    `<section><p class="gr">${D.quoi}</p><dl class="cq"><dt>Travaux</dt><dd>${eur(D.cout)}</dd><dt>Durée</dt><dd>${nb(D.j / 7, "semaine")}</dd><dt>Fonctionnement</dt><dd>${eur(D.ch)} par an</dd><dt>Surface</dt><dd>${D.w} × ${D.h} cases</dd></dl><p>Placez-le dans la terre, contre une galerie.</p></section>`
  );
}
const S = (d, f) => `<path d="${d}" fill="${f}"/>`,
  r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`,
  W = "#fff",
  E0 = "#262624",
  DES = {
    gal2: r(4, 20, 66, 22, "#9cc3e6") + S("M30 31l6 6 11-13", "none") + S("M29 30l7 7 12-13-4-3-8 9-4-4z", W),
    gal3: r(4, 20, 66, 22, "#c9a24a") + S("M29 24h16l-2 15H31z", E0) + r(27, 21, 20, 3, E0),
    gal4: r(4, 20, 66, 22, "#c9a24a") + r(28, 8, 18, 42, "#9cc3e6") + r(26, 8, 3, 42, E0) + r(45, 8, 3, 42, E0),
    gal: r(4, 20, 66, 22, "#f6f5f0") + r(4, 22, 66, 3, C.R) + r(4, 27, 66, 3, C.CI) + r(4, 38, 66, 4, "#d2d1cc"),
    quai:
      r(20, 16, 24, 18, W) +
      S("M44 22h9l5 7v5H44z", C.J) +
      `<circle cx="28" cy="36" r="4" fill="${E0}"/><circle cx="50" cy="36" r="4" fill="${E0}"/>`,
    vet: r(24, 8, 26, 32, W) + S("M37 12l9 6-3 5-2-1v12H33V22l-2 1-3-5z", C.V2),
    lin: r(24, 10, 26, 28, W) + `<circle cx="37" cy="26" r="8" fill="${C.CI}"/>`,
    dec: S("M26 16h22l-3 24H29z", W) + r(23, 11, 28, 4, W),
    cui: r(20, 30, 34, 4, W) + S("M22 28a15 14 0 0130 0z", W) + r(35, 9, 4, 5, W),
    mort: S("M37 40V22", W) + S("M36 40h2V24c8 0 10-6 10-12-7 0-10 3-11 8-1-5-4-8-11-8 0 6 2 12 10 12z", W),
    pom: S("M37 8c8 11 10 15 10 19a10 10 0 01-20 0c0-4 2-8 10-19z", W),
    ele: S("M41 6L25 28h10l-3 16 17-23H39z", E0),
    ste: r(22, 18, 30, 18, W) + r(30, 12, 14, 5, W) + S("M36 21h3v4h4v3h-4v4h-3v-4h-4v-3h4z", C.V),
    pne: r(22, 20, 30, 12, W) + r(28, 20, 18, 12, C.J) + r(14, 24, 6, 4, W) + r(54, 24, 6, 4, W),
    rob:
      r(20, 24, 34, 12, W) +
      `<circle cx="29" cy="30" r="3" fill="${E0}"/><circle cx="45" cy="30" r="3" fill="${E0}"/>` +
      r(26, 12, 22, 10, C.CI),
  };
export const icoSS = (k) =>
  `<svg viewBox="0 0 74 58" aria-hidden="true">${R.estGal(k) ? r(4, 8, 66, 42, "#8a6f55") : r(11, 2, 52, 46, R.LOC[k].c)}${DES[k] || ""}</svg>`;
