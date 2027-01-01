/* L'écran des coups et des affaires. Une ligne par coup ; celui que l'on choisit s'ouvre et montre tout avant de lancer : le chemin sur la carte, le prix, les chances, le risque, ce que l'autre verra. Les règles sont dans duo.js et coulisses.js. */
import * as D from "./duo.js";
import * as CO from "./coulisses.js";
import * as RU from "./ruses.js";
import * as TB from "./table.js";
import * as QU from "./quidam.js";
import { SERV } from "./donnees.js";
const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
  min = (t) => t.replace(/^./, (c) => c.toLowerCase()),
  jrs = (n) => {
    const j = Math.max(1, Math.ceil(n));
    return j + (j > 1 ? " jours" : " jour");
  },
  pct = (v) => Math.round(v * 100) + " %";
/* la vue : ce qui est ouvert, propre à l'écran, jamais enregistré */
export const VUE = { aff: 0, sus: "" };
/* les trois chemins, dessinés d'un hôpital à l'autre. Le nom du bâtiment visé est écrit au bout */
const Y = { n: 34, c: 88, s: 142 };
export function plan(rt, geste, o = {}) {
  const A = "#23479a",
    B = "#c22d25",
    tr = (k) => `M96 88 C150 ${Y[k]} 170 ${Y[k]} 230 ${Y[k]} H410 C470 ${Y[k]} 490 88 544 88`,
    L = ["n", "c", "s"];
  return `<div class="chm"><svg viewBox="0 0 640 176" aria-hidden="true"><rect width="640" height="176" fill="#a9c98f"/><path d="M0 0H640V20C480 32 180 10 0 24Z" fill="#8fb9c9"/><path d="M0 176H640V160H0Z" fill="#6d6b66"/>${L.map((k) => `<path d="${tr(k)}" fill="none" stroke="${k == rt ? "#f0b91e" : "#fff"}" stroke-width="${k == rt ? 12 : 5}" ${k == rt ? "" : 'stroke-dasharray="3 11" stroke-linecap="round"'}/>`).join("")}<g fill="${A}"><path d="M18 58h76v60H18z"/></g><g fill="${B}"><path d="M546 58h76v60h-76z"/></g><g fill="#fff"><path d="M50 70h12v12h12v12H62v12H50V94H38V82h12zM578 70h12v12h12v12h-12v12h-12V94h-12V82h12z"/></g>${rt ? `<g transform="translate(${o.x || 300} ${Y[rt] - 4})"><path d="M-11 20L-6-4H6L11 20Z" fill="#4a3560"/><circle cy="-10" r="8" fill="#f0c9a4"/><path d="M-14-13H14L8-16V-26H-8V-16Z" fill="#1e1c1a"/></g>` : ""}</svg><div class="sg">${L.map((k) => `<button data-du="${geste}:${k}" aria-pressed="${k == rt}">${CO.CHEMIN[k].t}<small>${CO.CHEMIN[k].x}</small></button>`).join("")}</div></div>`;
}
const chiffre = (t, v, r) => `<div class="${r || ""}"><b>${v}</b>${t}</div>`;
/* un coup en ligne : le nom, le prix. Ouvert : tout le reste */
function ligne(E, k, C, eur, o) {
  const d = E.duo,
    z = CO.plan(E),
    on = z.k == k,
    no = D.empeche(E, k),
    court = d.enC || d.coT > E.t ? "" : no;
  const tete = `<button class="co3 li" data-du="vise:${k}" aria-pressed="${on}"><strong>${C.t}</strong><b>${eur(D.prix(E, k))}</b>${court && !on ? `<em>${court}</em>` : ""}</button>`;
  if (!on) return tete;
  if (!C.b)
    return (
      tete +
      `<div class="cod"><p>${C.x}</p><p>Il saura que c'est vous.</p>${no ? `<p><b>${no}</b></p>` : ""}<button class="bt en" data-du="lance:${k}" ${no ? "disabled" : ""}>Lancer pour ${eur(D.prix(E, k))}</button></div>`
    );
  const S = CO.pistes(E, k),
    c = CO.prix(E, k),
    jp = Math.max(1, C.j * D.PRUD[d.prud][2]);
  return (
    tete +
    `<div class="cod"><p>${C.x}</p><h3>Le chemin de l'agent</h3>${plan(z.rt, "rt")}<p>${h(d.lui)} peut faire garder un chemin, et interroger les passants.</p>
 <h3>Ce que dira l'agent si on l'interroge</h3><div class="sg"><button data-du="hs:" aria-pressed="${!z.hs}">Il improvise</button>${QU.histoires(
   E,
   o.G,
   k,
 )
   .map((s) => `<button data-du="hs:${s}" aria-pressed="${z.hs == s}">Il va ${SERV[s].de}</button>`)
   .join("")}</div><p>Choisissez un service qui existe chez ${h(d.lui)}. Allez voir sur la carte.</p>
 <h3>La préparation</h3><div class="sg">${D.PRUD.map(([t], i) => `<button data-du="prud:${i}" aria-pressed="${d.prud == i}">${t}</button>`).join("")}</div>
 <h3>Laisser une fausse piste, ${eur(CO.FAUSSE)}</h3><div class="sg"><button data-du="fp:" aria-pressed="${!z.fp}">Aucune</button>${S.map((s) => `<button data-du="fp:${s}" aria-pressed="${z.fp == s}">${CO.cause(E, s).t(E)}</button>`).join("")}</div>
 <div class="fg">${chiffre("de réussite", pct(CO.reussite(E, k)))}${chiffre("de risque d'être pris, plus s'il surveille", pct(CO.risque(E, k)), CO.risque(E, k) > 0.3 ? "r" : "")}${chiffre(`de préparation. L'effet vient 4 à 20 jours après.`, jrs(jp))}</div><p><b>Ce qu'il verra :</b> ${min(CO.verra(k))} Rien ne dit que c'est vous.</p>${no ? `<p><b>${no}</b></p>` : ""}<button class="bt en" data-du="lance:${k}" ${no ? "disabled" : ""}>Lancer pour ${eur(c)}</button></div>`
  );
}
export function coups(E, eur, G) {
  const d = E.duo,
    C = Object.entries(D.COUPS),
    pz = TB.promis(E, "paix"),
    z = CO.plan(E);
  return `${pz ? `<p class="gr"><b>Vous avez promis de ne préparer aucun coup.</b> Encore ${jrs(pz.f - E.t)}.</p>` : ""}${d.enC ? `<p class="gr"><b>En préparation :</b> ${min(D.COUPS[d.enC.c].t)}. Encore ${jrs(d.enC.f - E.t)}.</p>` : d.coT > E.t ? `<p class="gr">Prochain coup dans ${jrs(d.coT - E.t)}.</p>` : ""}<h3>En secret</h3>${C.filter(
    (q) => q[1].b,
  )
    .map(([k, c]) => ligne(E, k, c, eur, { G }))
    .join("")}<h3>À visage découvert</h3>${C.filter((q) => !q[1].b)
    .map(([k, c]) => ligne(E, k, c, eur, { G }))
    .join(
      "",
    )}${RU.ecran(E, eur)}<div class="sg sy"><button data-du="scn" aria-pressed="${!d.sansS}">${d.sansS ? "Montrer les scènes animées" : "Les scènes animées sont montrées"}</button></div>`;
}

/* ---------- les affaires : des indices, des suspects, une conclusion */
export function affaire(E, a, eur) {
  const d = E.duo;
  if (a.fin) return `<h3>${a.x}</h3><p>${a.fin}</p>`;
  if (a.pr)
    return `<h3>${a.x}</h3><p><b>Vous avez la preuve : c'est ${h(d.lui)}.</b></p>${Object.entries(D.PEINES)
      .map(([k, p]) => `<button class="bt" data-du="punit:${a.id}:${k}">${p.t}<small>${p.e}</small></button>`)
      .join("")}`;
  const I = Array.isArray(a.ind) ? a.ind : [],
    S = CO.suspects(a, E),
    s = VUE.aff == a.id ? VUE.sus : "",
    ch = CO.cherchable(E, a);
  return `<div class="aff"><h3>${a.x}</h3><ul>${I.map((z) => `<li>${z.x}</li>`).join("")}</ul><p>Un indice sur trois environ désigne la mauvaise personne.</p><div class="sus">${S.map(
    (q) => {
      const n = I.filter((z) => z.s == q).length;
      return `<button data-du="sus:${a.id}:${q}" aria-pressed="${s == q}"><strong>${h(CO.cause(E, q).t(E))}</strong><i aria-label="${n} sur ${I.length}">${"■".repeat(n)}<span>${"■".repeat(Math.max(0, I.length - n))}</span></i></button>`;
    },
  ).join(
    "",
  )}</div>${s ? `<div class="cod">${s == "l" ? `<p><b>Si c'est vrai :</b> vous avez la preuve, et vous choisissez la suite.</p>` : `<p><b>Si c'est vrai :</b> ${min(CO.CAUSE[s].bon)}</p>`}<p><b>Si c'est faux :</b> ${min(CO.CAUSE[s].faux)}</p><button class="bt en" data-du="accuse:${a.id}:${s}">Conclure : ${h(min(CO.CAUSE[s].t(E)))}</button></div>` : ""}${a.q ? `<p><b>Un indice de plus dans ${jrs(a.q - E.t)}.</b></p>` : I.length < CO.MAXI ? `<button class="bt" data-du="enquete:${a.id}" ${ch == "oui" ? "" : "disabled"}>Chercher un autre indice<small>${CO.RECHERCHE} 000 €, une semaine.</small></button>` : ""}<button class="bt" data-du="accuse:${a.id}:rien">Classer sans suite</button></div>`;
}
export function affaires(E, eur) {
  const d = E.duo,
    O = d.af.filter((a) => !a.fin),
    F = d.af.filter((a) => a.fin);
  return `${O.map((a) => affaire(E, a, eur)).join("") || "<h3>Aucune affaire ouverte</h3><p>Rien d'étrange chez vous. Pour l'instant.</p>"}<h3>Votre surveillance</h3><div class="sg">${D.VIG.map(([t, c], i) => `<button data-du="vig:${i}" aria-pressed="${d.vig == i}">${t}${c ? `<br>${eur(c)} par an` : ""}</button>`).join("")}</div>${d.vig ? `<h3>Le chemin gardé</h3>${plan(CO.garde(E), "gar", { x: 470 })}<p>Un agent qui passe par ce chemin a presque deux fois plus de chances d'être pris. ${h(d.lui)} ne sait pas lequel vous gardez.</p>` : "<p>Un gardien peut prendre l'auteur sur le fait, et rend les indices plus sûrs.</p>"}${RU.ecranMenage(E, eur)}${F.length ? `<h3>Affaires closes</h3>${F.map((a) => `<p><b>${a.x}</b> ${a.fin}</p>`).join("")}` : ""}`;
}
/* les réglages qui ne coûtent rien. Rend 1 si le geste est connu */
export function regle(E, a, k, z) {
  const d = E.duo,
    p = CO.plan(E);
  if (a == "vise") p.k = p.k == k ? "" : k;
  else if (a == "rt") p.rt = k;
  else if (a == "fp") p.fp = k || "";
  else if (a == "hs") p.hs = k || "";
  else if (a == "gar") d.gar = k;
  else if (a == "scn") d.sansS = d.sansS ? 0 : 1;
  else if (a == "sus") {
    VUE.sus = VUE.aff == k && VUE.sus == z ? "" : z;
    VUE.aff = k;
  } else return 0;
  return 1;
}
