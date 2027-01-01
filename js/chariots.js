/* L'écran de la logistique : la journée des cinq circuits, l'équipe qui les porte, et le détail d'un circuit à la fois. Aucune règle ici : tout vient de logistique.js. */
import * as LO from "./logistique.js";
import * as R from "./reseau.js";

/* les colonnes de la journée, et l'heure réglable qui leur correspond */
const COL = [
  ["5 h", 1],
  ["7 h", 2],
  ["11 h", 0],
  ["14 h", 3],
  ["18 h", 0],
  ["Nuit", 4],
];
let cur = "bra";
export const choisit = (k) => (cur = k);
const pc = (v) => Math.round(v) + " %";
const clair = (k) => (k == "lin" || k == "rep" ? "#262624" : "#fff");

function bande(E, k) {
  const h = LO.heure(E, k),
    C = LO.CIRC[k],
    W = LO.profil(E, k),
    mx = Math.max(...W);
  /* propre et sale au même moment */
  const gene = (i) => k != "bra" && k != "dec" && h && h == i && LO.heure(E, "dec") == h;
  return COL.map(([t, i], n) => {
    const v = C.h && !h ? 0.3 : W[n] / mx,
      st = `style="--v:${v};--c:${C.c}"`;
    return C.h && i
      ? `<button ${st} class="${gene(i) ? "x" : ""}" data-lg="h:${k}:${h == i ? 0 : i}" aria-pressed="${h == i}" aria-label="${C.nom}, ${LO.HEURES[i][0]}"></button>`
      : `<i ${st}></i>`;
  }).join("");
}
/* le travail de chaque créneau, face aux bras présents : la ligne claire est la limite, le rouge la dépasse */
function equipe(E) {
  const C = LO.creneaux(E);
  return `<span class="n eq">Votre équipe</span>${C.map((c) => {
    const v = c.b / Math.max(0.01, c.q);
    return `<i class="cap ${c.manque ? "x" : ""}" style="--v:${Math.min(1, v * 0.72)};--c:#262624">${c.manque ? `<b>−${c.manque}</b>` : ""}</i>`;
  }).join("")}<b class="${C.some((c) => c.manque) ? "m" : ""}">${C.some((c) => c.manque) ? "non" : "oui"}</b>`;
}
function detail(E, D) {
  const k = cur,
    C = LO.CIRC[k],
    o = LO.orga(E, k),
    p = LO.ponctualite(E, k),
    m = Math.round(D[k] * 12),
    L = E.lg;
  const q = {
    bra:
      p < 97
        ? "Une salle prête attend son malade : l'imagerie et le bloc tournent au ralenti, et les séjours s'allongent."
        : "Les malades arrivent à l'heure à l'imagerie et au bloc.",
    rep:
      LO.tiedes(E) > 0.03
        ? `${pc(LO.tiedes(E) * 100)} des plateaux arrivent tièdes.`
        : "Les plateaux arrivent à bonne température.",
    med:
      p < 97
        ? "Des doses manquent ou arrivent tard : plus d'événements indésirables."
        : "Les traitements sont là à l'heure des soins.",
    lin:
      L.r.lin > 0.6
        ? "Le linge sale s'entasse devant les services. Les équipes vont chercher des draps elles-mêmes."
        : "Chaque service a son linge du jour.",
    dec:
      L.r.dec > 0.6
        ? `Les sacs attendent depuis ${Math.round(L.r.dec * 24)} heures. La limite est de 72 heures pour les déchets à risque.`
        : "Rien ne s'accumule.",
  }[k];
  return `<section class="pan"><h2>${C.nom}</h2><dl class="cq gros"><dt>Fait à l'heure</dt><dd class="${p < 93 ? "m" : ""}">${pc(p)}</dd><dt>Trajet moyen sur la carte</dt><dd>${m} m</dd></dl><p>${q}</p><h3>Organisation</h3><div class="lgo">${LO.ORGA[
    k
  ]
    .map(([t, x], i) => `<button data-lg="o:${k}:${i}" aria-pressed="${o == i}"><b>${t}</b><span>${x}</span></button>`)
    .join("")}</div><h3>Quand l'équipe ne suffit pas</h3><div class="sg">${LO.PRIO.map(
    (t, i) => `<button data-lg="d:${k}:${i}" aria-pressed="${(L.d[k] ?? 1) == i}">${t}</button>`,
  ).join("")}</div></section>`;
}
export function ecran(E, { eur, plan, onglets, encombre }) {
  const D = LO.distances(E),
    B = LO.besoins(E),
    n = LO.equipe(E),
    be = LO.CLES.reduce((s, k) => s + B[k], 0),
    x = LO.croisement(E),
    c = LO.couts(E),
    st = R.net(E).st,
    bas = Object.keys(R.sous(E).g).length > 0;
  const jour = `<section class="pan"><h2>La journée des chariots</h2><div class="lgj"><span></span>${COL.map(([t]) => `<em>${t}</em>`).join("")}<em>À l'heure</em>${LO.CLES.map(
    (k) =>
      `<button class="n" data-lgs="${k}" aria-pressed="${cur == k}" style="--c:${LO.CIRC[k].c};--i:${clair(k)}">${LO.CIRC[k].nom}</button>${bande(E, k)}<b class="${LO.ponctualite(E, k) < 94 ? "m" : ""}">${LO.ponctualite(E, k) < 94 ? pc(LO.ponctualite(E, k)) : "oui"}</b>`,
  ).join("")}${equipe(E)}</div><p>${
    x > 0.62
      ? "<b>Le sale croise le linge propre ou les repas.</b> Construisez-leur deux galeries séparées au niveau -1. En attendant, changez leurs heures."
      : x < 0.3
        ? "Le propre et le sale ne se croisent plus. Événements indésirables en baisse."
        : Object.values(E.lg.h).some((h) => h)
          ? ""
          : "Touchez une case « + » pour regrouper un circuit à cette heure."
  }</p></section>`;
  const eq = `<section class="pan"><div class="rg"><span>Agents de transport</span><button data-lg="plus:-1" aria-label="Un agent de moins">−</button><b>${n}</b><button data-lg="plus:1" aria-label="Un agent de plus">+</button></div><div class="lgc" role="img" aria-label="Travail : ${be.toFixed(1)} agents">${LO.CLES.map((k) => `<i style="flex:${B[k].toFixed(2)};background:${LO.CIRC[k].c}"></i>`).join("")}${n > be ? `<i style="flex:${(n - be).toFixed(2)};background:#dcdad3"></i>` : ""}</div><p>${
    n / be < 0.96
      ? `<b>Il faudrait ${Math.ceil(be)} agents pour tout faire à l'heure.</b>`
      : LO.creneaux(E).some((c) => c.manque)
        ? "Assez de bras sur la journée, mais pas aux heures en rouge. Déplacez un circuit, ou recrutez."
        : "L'équipe suffit à toute heure."
  } ${LO.compris(E)} sont compris dans votre budget. Un de plus coûte ${eur(LO.AGENT)} par an.</p><dl class="cq"><dt>Dépense ajoutée par vos choix</dt><dd class="${c > 0 ? "" : "p"}">${eur(Math.round(c))} par an</dd><dt>Chariots sur le chemin des malades</dt><dd class="${st.x > 0.7 ? "m" : ""}">${pc(Math.min(100, st.x * 100))}</dd>${bas ? `<dt>Chariots par le niveau -1</dt><dd>${pc(st.logi.bas * 100)}</dd>` : ""}</dl></section>`;
  const k = cur == "bra" ? "pat" : "logi";
  return `${onglets}<div class="g2 lg"><div>${jour}${detail(E, D)}</div><div>${eq}<section class="pan"><h3>${LO.CIRC[cur].nom} sur la carte</h3><div class="pls">${plan(E, k, 0, cur)}${bas ? plan(E, k, 1, cur) : ""}</div>${bas ? `<p class="leg"><span><i style="background:#b9d4ec"></i>galerie propre</span><span><i style="background:#e3c67c"></i>galerie sale</span><span><i style="background:#d8584f"></i>croisement</span></p>` : ""}<button class="bt" data-fxv="${k}">Voir sur la carte</button></section>${encombre(E)}</div></div>`;
}
