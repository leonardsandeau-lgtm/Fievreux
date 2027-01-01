/* La fiche d'un quartier, le vôtre ou celui d'un autre, ouverte en cliquant sur la carte. Les règles sont dans quartiers.js. */
import * as RF from "./rapport.js";
import * as VO from "./voies.js";
import {
  QUA,
  lieu,
  ditLieu,
  nivR,
  GRACE,
  TENUE,
  RAID,
  etat,
  raisons,
  pente,
  prixT,
  INF,
  empecheT,
  empecheS,
  PRIXR,
  INFR,
  chezLui,
  empecheR,
} from "./quartiers.js";

const lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));

const D = (E) => E.duo || E.riv;

const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;

/* ---------- la fiche, en cliquant sur la carte */
const jauge = (v, c) => `<i class="jg"><i style="width:${lim(v).toFixed(0)}%;background:${c}"></i></i>`;

const MOTS = ["Solide", "Fragile", "Près de céder", "Sous une autre enseigne"];
const bt = (a, t, prix, x, no) =>
  `<button class="co3" data-du="${a}" ${no ? "disabled" : ""}><strong>${t}</strong><b>${prix}</b><span>${no || x}</span></button>`;
export function fiche(E, p, entete, eur) {
  const v = p.k.slice(2),
    W = QUA[v],
    n = VO.niv(E, v),
    s = etat(p),
    T = entete(W.t, W.c) + RF.image(E, p.k, p);
  if (!p.ok)
    return (
      T +
      `<section><p><b>${p.att ? "À placer sur la carte." : `Ouverture dans ${pl(Math.max(1, Math.ceil(p.f - E.t)), "jour")}.`}</b></p><p>${VO.VOIES[v].x}</p>${p.att ? VO.bloc(E, v, eur) : ""}</section>`
    );
  const R = raisons(E, v),
    q = pente(E, v),
    f = (x) => (x > 0 ? "+" : "−") + Math.abs(x).toLocaleString("fr", { maximumFractionDigits: 1 }),
    L = lieu(E, v, p.x, p.z),
    pts = VO.points(E)[VO.KV.indexOf(v)];
  return (
    T +
    `<section><p><b>${MOTS[s]}. Niveau ${n}, ${pts.toLocaleString("fr", { maximumFractionDigits: 1 })} points par semaine.</b></p>${jauge(p.so, s > 1 ? "#c22d25" : s ? "#d99a1c" : "#197754")}<dl class="cq"><dt>Solidité</dt><dd class="${s > 1 ? "m" : ""}">${Math.round(p.so)} sur 100</dd>${R.map((r) => `<dt>${r[0]}</dt><dd class="${r[1] < 0 ? "m" : ""}">${f(r[1])} par jour</dd>`).join("")}</dl>${p.oc ? `<p>L'enseigne est celle de ${p.ho}. À 50, le quartier redevient le vôtre.</p>` : q < 0 ? (p.rd > E.t && q + 2.2 >= 0 ? `<p>Le recul s'arrête quand la camionnette repart, dans ${pl(Math.ceil(p.rd - E.t), "jour")}.</p>` : `<p>À ce rythme, perdu dans ${pl(Math.max(1, p.al ? Math.ceil(p.al + GRACE - E.t) : GRACE, Math.ceil(p.so / -q)), "jour")}.</p>`) : ""}</section>
 <section>${bt("qtenir:" + v, p.oc ? "Reprendre les équipes" : "Retenir les équipes", eur(prixT(E, v)), `Solidité +1 par jour pendant ${TENUE} jours${p.rd > E.t ? ". La camionnette d'en face repart" : ""}.`, empecheT(E, v))}${D(E) ? bt("qsout:" + v, "Faire venir le maire", `${INF} points d'influence`, "Solidité +15 tout de suite.", empecheS(E, v)) : ""}</section>
 <section><p><b>Emplacement : ${ditLieu(L)}</b></p><p>Un demi-point par semaine pour chaque voisin utile${n > 3 ? "" : ", et un point de plus si le grand bâtiment unique est construit tout contre"}.</p></section>${p.oc ? "" : `<section>${VO.bloc(E, v, eur)}</section>`}`
  );
}
/* un quartier qui n'existe pas encore, depuis la barre de construction */
export function ficheN(E, v, entete, eur) {
  const W = QUA[v],
    V0 = VO.VOIES[v];
  return (
    entete(W.t, W.c) +
    RF.image(E, "q_" + v) +
    `<section><p>${V0.x} ${V0.con}</p><p><b>${VO.total(E)} niveaux sur ${VO.capacite(E)}</b>, toutes voies réunies.</p></section><section>${VO.bloc(E, v, eur)}</section>`
  );
}
/* la même, chez un rival. R : son plan reçu */
export function ficheL(E, p, entete, eur) {
  const v = p.k.slice(2),
    W = QUA[v],
    d = D(E),
    q = chezLui(E, v),
    n = nivR(d, v);
  return (
    entete(`${W.t}, chez ${d.lui}`, W.c) +
    RF.image(E, p.k, p) +
    `<section><p><b>${p.ok ? `${MOTS[etat(p)]}. Niveau ${n || 1}.` : "En travaux."}</b></p>${p.ok ? jauge(q?.so ?? p.so, "#8d8b85") : ""}</section><section>${bt("raid:" + v, "Recruter devant sa porte", `${eur(PRIXR)}, ${INFR} points d'influence`, `Environ ${Math.round(RAID * 1.3)} points de solidité en moins, en ${RAID} jours. ${d.lui} le verra. À zéro, le quartier prend votre enseigne et vous donne la moitié de ses points.`, empecheR(E, v))}</section>`
  );
}
