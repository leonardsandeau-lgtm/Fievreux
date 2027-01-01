/* Un cadre par pôle, choisi par son nom. Son caractère change les chiffres des services qu'il suit, et l'écran montre l'écart depuis son arrivée.
   Réalité : les pôles regroupent des services sous l'autorité d'un chef de pôle médecin, assisté notamment d'un cadre (Code de la santé publique, art. L. 6146-1 et R. 6146-8).
   Les personnes sont inventées. Salaires et effets : réglages du jeu. Module de règles : aucun dessin importé. */
import { SERV } from "./donnees.js";
import { personne } from "./cadres.js";
import * as M from "./moteur.js";
import { apprends, conf, de1 } from "./socle.js";

const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const POLES = {
  urg: { t: "Urgences et soins critiques", K: ["urg", "uhcd", "rea"] },
  med: { t: "Médecine et gériatrie", K: ["med", "ger", "smr", "pal", "psy", "dia"] },
  chi: { t: "Chirurgie et ambulatoire", K: ["chir", "bloc", "hdj"] },
  fem: { t: "Femme et enfant", K: ["mat", "ped"] },
  tec: { t: "Imagerie et laboratoire", K: ["ima", "lab"] },
};
const DE = Object.fromEntries(Object.entries(POLES).flatMap(([p, z]) => z.K.map((k) => [k, p])));
export const DEBUT = 180,
  PRIME = 40,
  RODAGE = 56; /* après un remplacement, huit semaines avant le premier effet */
/* f(q) : l'effet selon l'expérience, de 1 à 3 */
export const TYPES = {
  orga: {
    t: "Organise tout",
    f: (q) => ({ los: 1 - 0.02 - 0.015 * q, fat: 1 }),
    e: (q) => [`Séjours −${(2 + 1.5 * q).toLocaleString("fr")} %`, "Fatigue +1"],
    x: ["Connaît l'heure de chaque sortie.", "Ses plannings tiennent sur une page.", "Range même les désaccords."],
  },
  proche: {
    t: "Proche des équipes",
    f: (q) => ({ fat: -2 - 1.5 * q, los: 1.015 }),
    e: (q) => [`Fatigue −${(2 + 1.5 * q).toLocaleString("fr")}`, "Séjours +1,5 %"],
    x: ["Prend une garde quand il manque quelqu'un.", "Connaît les prénoms de la nuit.", "Écoute avant de répondre."],
  },
  rigueur: {
    t: "Ne laisse rien passer",
    f: (q) => ({ ei: 1 - 0.06 - 0.06 * q, fat: 1 }),
    e: (q) => [`Événements indésirables −${6 + 6 * q} %`, "Fatigue +1"],
    x: ["Relit chaque étiquette.", "Déclare aussi ses propres erreurs.", "Vérifie, puis fait vérifier."],
  },
  forme: {
    t: "Forme et fidélise",
    f: (q) => ({ dep: 1 - 0.12 - 0.11 * q, los: 1.02 }),
    e: (q) => [`Départs −${12 + 11 * q} %`, "Séjours +2 %"],
    x: ["Ses élèves reviennent signer.", "Explique deux fois, sans soupirer.", "Propose une formation par personne."],
  },
};
const KT = Object.keys(TYPES);
export const poleDe = (b) => DE[b.k];
export const services = (E, p) => E.bats.filter((b) => b.ok && !b.som && DE[b.k] == p);
export const ouverts = (E) => Object.keys(POLES).filter((p) => services(E, p).length);
export const cadre = (E, p) => E.po?.L[p] || null;
M.lien.pole = (E, b) => {
  const c = E.po && cadre(E, DE[b.k]);
  return c && !(E.t < c.de) ? TYPES[c.tp].f(c.q) : null;
};
export function candidats(E, p) {
  const n = E.po?.n || 0,
    i0 = Math.floor(de1(E, "pt" + p + n) * 4);
  return [0, 1, 2].map((i) => {
    const s = "po" + p + n + i,
      tp = KT[(i0 + i) % 4],
      q = 1 + Math.floor(de1(E, "pq" + s) * 3);
    return { ...personne(E, s), tp, q, sal: 48 + 9 * q, x: TYPES[tp].x[Math.floor(de1(E, "px" + s) * 3)] };
  });
}
/* les chiffres que le cadre peut changer */
export function chiffres(E, p) {
  const S = services(E, p),
    s = (f) => S.reduce((a, b) => a + f(b), 0),
    ag = Math.max(
      1,
      s((b) => b.s),
    );
  return {
    fat: Math.round(s((b) => b.fat * b.s) / ag),
    vac: Math.max(
      0,
      s((b) => M.cible(b, "S") - b.s),
    ),
  };
}
export function prend(E, p, i) {
  const c = candidats(E, p)[i];
  if (!c || cadre(E, p) || E.t < DEBUT || !services(E, p).length) return null;
  const x = (E.po ??= { L: {}, n: 0 });
  x.L[p] = { ...c, j: Math.floor(E.t), av: chiffres(E, p), de: x.q?.[p] ? E.t + RODAGE : 0 };
  x.n++;
  apprends(E, "pole");
  return `${c.n} prend ses fonctions.`;
}
export function quitte(E, p) {
  const c = cadre(E, p);
  if (!c || !M.peutPayer(E, PRIME)) return null;
  M.verse(E, -PRIME, "Départ d'un cadre de pôle");
  conf(E, "soi", -1);
  delete E.po.L[p];
  E.po.n++;
  (E.po.q ??= {})[p] = 1;
  return `${c.n} quitte le pôle. Trois nouvelles candidatures vous attendent.`;
}
export const passe = () => {};
export const modifs = (E) =>
  E.po
    ? Object.entries(E.po.L)
        .filter(([p]) => services(E, p).length)
        .map(([, c]) => ({ cle: "dot", v: -c.sal }))
    : [];

/* ---------- l'écran Équipes */
let vu = "";
const et = (n) =>
  `<span class="cdn" role="img" aria-label="Expérience : ${n} sur 3">${[1, 2, 3].map((i) => `<i class="${i <= n ? "o" : ""}"></i>`).join("")}</span>`;
const ecart = (a, b) => (a == b ? `<b>${b}</b>` : `${a} <b class="${b < a ? "p" : "m"}">devenu ${b}</b>`);
export function ecran(E, portrait) {
  if (E.t < DEBUT) return "";
  const P = ouverts(E);
  return `<section class="pan cad"><h2>Vos cadres de pôle</h2><div class="cdg po5">${P.map((p) => {
    const c = cadre(E, p),
      z = chiffres(E, p),
      S = [...new Set(services(E, p).map((b) => SERV[b.k].nom))].join(", ");
    return `<div class="cdc ${c ? "" : "v"}"><h3>${POLES[p].t}</h3>${
      c
        ? `<div class="cdp">${portrait(c.f, "neutre")}<div><b>${h(c.n)}</b><span>${TYPES[c.tp].t}</span>${et(c.q)}</div></div><ul class="eff">${TYPES[
            c.tp
          ]
            .e(c.q)
            .map((t) => `<li>${t}</li>`)
            .join(
              "",
            )}</ul><dl class="cq"><dt>Fatigue</dt><dd>${ecart(c.av.fat, z.fat)}</dd><dt>Postes vides</dt><dd>${ecart(c.av.vac, z.vac)}</dd></dl>${E.t < c.de ? `<p><b>Premiers effets dans ${Math.ceil((c.de - E.t) / 7)} semaines.</b></p>` : ""}<p>${S}. ${c.sal} 000 € par an.</p><button class="bt g" data-pol="non:${p}">Changer de cadre, ${PRIME} 000 €</button>`
        : `<p>${S}</p>${
            vu == p
              ? candidats(E, p)
                  .map(
                    (q, i) =>
                      `<button class="cdb" data-pol="oui:${p}:${i}">${portrait(q.f, "neutre")}<span><b>${h(q.n)}</b>${TYPES[q.tp].t}</span>${et(q.q)}<ul class="eff">${TYPES[
                        q.tp
                      ]
                        .e(q.q)
                        .map((t) => `<li>${t}</li>`)
                        .join("")}</ul><em>Nommer, ${q.sal} 000 € par an</em></button>`,
                  )
                  .join("")
              : `<dl class="cq"><dt>Fatigue</dt><dd>${z.fat}</dd><dt>Postes vides</dt><dd>${z.vac}</dd></dl><button class="bt" data-pol="vois:${p}">Choisir un cadre</button>`
          }`
    }</div>`;
  }).join("")}</div></section>`;
}
/* dans la fiche d'un service : qui le suit, et ce que cela change */
export function fiche(E, b) {
  const c = b.ok && cadre(E, DE[b.k]);
  return c ? `<section><h3>Cadre du pôle : ${h(c.n)}</h3><p>${TYPES[c.tp].e(c.q).join(", ")}.</p></section>` : "";
}
export function geste(E, s) {
  const [a, p, i] = s.split(":");
  if (a == "vois") {
    vu = vu == p ? "" : p;
    return "";
  }
  if (a == "oui") {
    const r = prend(E, p, +i);
    if (r) vu = "";
    return r;
  }
  return quitte(E, p);
}
export const SAVOIR = {
  pole: [
    "Le pôle",
    "Un hôpital public regroupe ses services en pôles. Chacun est dirigé par un praticien chef de pôle, que peuvent assister un cadre, une sage-femme ou un gestionnaire. Les effets chiffrés sont des réglages du jeu.",
    "Code de la santé publique, art. L. 6146-1 et R. 6146-8",
  ],
};
