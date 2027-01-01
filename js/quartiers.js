/* Les quartiers : chaque voie (voies.js) est un morceau d'hôpital posé sur la carte, trois cases sur trois, agrandi à chaque niveau.
   L'emplacement compte. Un quartier est plus ou moins solide, et cela se voit. Mal tenu, ou courtisé par un rival, il finit par passer sous son enseigne, puis peut être repris.
   Jamais de surprise : au moins soixante jours entre le premier signe et la perte. Ce fichier ne dessine rien (faubourgs.js). Seuils et durées : réglages du jeu. */
import { N, pont } from "./donnees.js";
import * as M from "./moteur.js";
import * as RF from "./rapport.js";
import * as TR from "./trio.js";
import * as VO from "./voies.js";
const lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x)),
  D = (E) => E.duo || E.riv,
  jour = (E) => Math.floor(E.t),
  pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  min = (s) => s.replace(/^./, (c) => c.toLowerCase());
let O = null;
export const relie = (o) => (O = o);
/* L : ce que le quartier aime avoir à moins de quatre cases. cf : la confiance qui le soutient */
export const QUA = {
  rech: {
    t: "Le campus de recherche",
    de: "du campus de recherche",
    c: "#6a3f9c",
    cf: ["med", "des médecins"],
    L: ["lab", "ima", "ifsi"],
    g: "Les chercheurs",
  },
  spec: {
    t: "Le pôle de spécialité",
    de: "du pôle de spécialité",
    c: "#c2409a",
    cf: ["med", "des médecins"],
    L: ["bloc", "ima", "chir"],
    g: "Les spécialistes",
  },
  prox: {
    t: "La place des voisins",
    de: "de la place des voisins",
    c: "#197754",
    cf: ["usa", "des habitants"],
    L: ["pont", "ger", "arb"],
    g: "Les infirmières de la place",
  },
  urge: {
    t: "La caserne des secours",
    de: "de la caserne des secours",
    c: "#c22d25",
    cf: ["tut", "de l'ARS"],
    L: ["urg", "pont", "rea"],
    g: "Les équipes de secours",
  },
  parc: {
    t: "Les jardins de soin",
    de: "des jardins de soin",
    c: "#4f9f5c",
    cf: ["usa", "des habitants"],
    L: ["mer", "arb", "med"],
    g: "Les jardiniers",
  },
  eco: {
    t: "L'îlot écologique",
    de: "de l'îlot écologique",
    c: "#7a8b1f",
    cf: ["soi", "des soignants"],
    L: ["mer", "log", "arb"],
    g: "Les écologues",
  },
};
const NOM = {
  lab: "le laboratoire",
  ima: "l'imagerie",
  ifsi: "l'école d'infirmiers",
  bloc: "le bloc",
  chir: "la chirurgie",
  pont: "l'entrée de l'hôpital",
  ger: "la gériatrie",
  arb: "un jardin",
  urg: "les urgences",
  rea: "les soins critiques",
  mer: "la mer",
  med: "la médecine",
  log: "la logistique",
};
/* les dossiers, au format des partenariats : même pose, même dessin, même transmission aux autres joueurs */
export const TRAVAUX = 28;
export const DOS = Object.fromEntries(
  Object.entries(QUA).map(([v, q]) => [
    "q_" + v,
    {
      qa: v,
      uni: 1,
      v,
      t: q.t,
      x: "",
      e: "",
      r: "",
      c: 0,
      an: 0,
      ef: [],
      av: {},
      cp: {},
      cc: ["", 0, {}],
      si: () => false,
      P: [],
      par: { t: "Quartier", L: [], j: TRAVAUX, c: q.c, f: "" },
    },
  ]),
);
export const quartier = (E, v) => RF.listeP(E).find((p) => p.k == "q_" + v) || null;
export const estQ = (p) => p?.k?.startsWith("q_");

/* ---------- l'emplacement, sur trois */
export function lieu(E, v, x, z) {
  const T = RF.TP,
    R = 4,
    pres = (a, b, t) => Math.max(a - (x + T - 1), x - (a + t - 1), b - (z + T - 1), z - (b + t - 1)) <= R,
    i = E.ile;
  return QUA[v].L.map((k) => ({
    k,
    t: NOM[k],
    ok:
      k == "mer"
        ? x - i.x0 < 2 || i.x1 - (x + T - 1) < 2 || z - i.z0 < 2 || i.z1 - (z + T - 1) < 2
        : k == "pont"
          ? pres(pont(E), i.z1, 1)
          : E.bats.some((b) => b.k == k && b.ok && pres(b.x, b.z, b.t || 1)),
  }));
}
export const note = (E, v) => {
  const p = quartier(E, v);
  return p && p.x != null ? lieu(E, v, p.x, p.z).filter((l) => l.ok).length : 0;
};
export const LIEU = 0.5; /* points par semaine pour chaque voisin utile */
export const ditLieu = (L) => {
  const o = L.filter((l) => l.ok).map((l) => l.t),
    n = L.filter((l) => !l.ok).map((l) => l.t);
  return `${o.length} sur 3.${o.length ? ` Près de ${o.join(", ")}.` : ""}${n.length ? ` Il manque ${n.join(", ")}.` : ""}`
    .replace(/de le /g, "du ")
    .replace(/de les /g, "des ");
};
/* le grand bâtiment unique collé à son quartier */
export const colle = (E, v) => {
  const p = quartier(E, v),
    u = RF.listeP(E).find((u) => u.k == VO.cleU(E, v) && u.ok);
  return !!p && !!u && p.x != null && u.x != null && Math.max(Math.abs(p.x - u.x), Math.abs(p.z - u.z)) <= 4;
};

/* ---------- la solidité */
/* le numéro d'un rival : sa place à trois, 1 sinon. 0 : personne */
const code = (E, d) => (E.tri ? d.k + 1 : 1),
  moi = (E) => (E.tri ? E.tri.moi + 1 : 1);
/* les mêmes couleurs que les clôtures des terrains du milieu */
export const coul = (E, c) => (!E.duo ? "#c2409a" : E.tri && E.tri.L[1].k + 1 == c ? "#6a3f9c" : "#c22d25");
const lien = (E, c) => (E.tri ? E.tri.L.find((d) => d.k + 1 == c) : D(E)),
  nomR = (E, c) => lien(E, c)?.lui || "Un rival",
  hopR = (E, c) => lien(E, c)?.hL || "l'hôpital d'en face";
const nivR = (d, v) => d?.R?.vo?.n?.[v] || 0;
export const GRACE = 60,
  REPOS = 300,
  TENUE = 45,
  RAID = 25;
/* 0 : solide, 1 : des cartons, 2 : lumières éteintes, 3 : sous l'enseigne d'un autre */
export const etat = (p) => (p.oc ? 3 : p.so < 40 ? 2 : p.so < 70 ? 1 : 0);
/* ce qui joue, en clair. Chaque ligne : [texte, par jour] */
export function raisons(E, v) {
  const p = quartier(E, v),
    W = QUA[v],
    L = [],
    ok = VO.tenu(E, v),
    n = VO.niv(E, v),
    c = E.conf[W.cf[0]],
    l = note(E, v);
  if (!p || p.att) return L;
  L.push(ok ? ["Les preuves de cette voie tiennent", 0.5] : ["Les preuves de cette voie ne tiennent plus", -0.9]);
  if (c >= 60) L.push([`Confiance ${W.cf[1]}`, 0.2]);
  else if (c < 42) L.push([`Confiance ${W.cf[1]} trop basse`, -0.35]);
  if (l) L.push([`Bien entouré : ${l} sur 3`, l * 0.1]);
  if (!p.oc) for (const d of TR.liens(E)) if (nivR(d, v) > n) L.push([`${d.lui} fait mieux que vous ici`, -0.3]);
  if (p.rd > E.t) L.push([`${nomR(E, p.rk)} débauche vos équipes`, -2.2]);
  if (p.tn > E.t) L.push(["Vous avez retenu les équipes", 1.1]);
  return L;
}
export const pente = (E, v) => {
  let s = raisons(E, v).reduce((s, r) => s + r[1], 0);
  return s < 0 && O?.derriere?.(E) ? s * 0.6 : s;
};
/* le rival qui a cette voie, et la tient le mieux */
const preneur = (E, v, p) => {
  const L = TR.liens(E).filter((d) => nivR(d, v) > 0 && !d.R?.vo?.q?.[v]?.[1]);
  return L.sort((a, b) => (code(E, b) == p.rk) - (code(E, a) == p.rk) || nivR(b, v) - nivR(a, v))[0];
};
const dit = (E, t) => (D(E) && O ? O.dit(E, t) : E.ev.push(["dit", t])),
  son = (E) => {
    if (E.duo) E.ev.push(["duo", "coup"]);
  };

/* ouvrir un quartier : la voie existe, il reste à choisir où. anc : une voie commencée avant les quartiers */
export function ouvre(E, v, anc) {
  const p = RF.obtient(E, "q_" + v);
  Object.assign(p, { n: anc || 1, so: 80 });
  if (anc) p.anc = 1;
  return p;
}
export function retire(E, v) {
  const p = quartier(E, v);
  if (!p) return;
  if (p.x != null)
    for (let j = 0; j < RF.TP; j++)
      for (let i = 0; i < RF.TP; i++) {
        const c = (p.z + j) * N + p.x + i;
        if (E.g[c] === RF.CASE) E.g[c] = 0;
      }
  const L = E.par.L;
  L.splice(L.indexOf(p), 1);
  E.carte = null;
  E.netV = (E.netV || 0) + 1;
}
export function passe(E) {
  const x = VO.vo(E),
    j = jour(E);
  for (const v in QUA) {
    const n = VO.niv(E, v);
    let p = quartier(E, v);
    if (!p) {
      if (!n) continue;
      p = ouvre(E, v, Math.min(3, n));
      if (!x.anc) {
        x.anc = j || 1;
        E.ev.push([
          "dit",
          "Nouveau : vos voies deviennent des quartiers, à placer sur la carte. Leurs points ne changent pas d'ici là.",
        ]);
      }
      continue;
    }
    p.n = Math.max(1, Math.min(3, n));
    p.sp = v == "spec" ? x.sp || "cancer" : 0;
    p.tr = x.ch?.v == v && n ? 1 : 0;
    if (!p.ok || !n) continue;
    const s0 = etat(p);
    p.so = lim((p.so ?? 80) + pente(E, v));
    if (!p.ld || j > p.ld + REPOS);
    else if (!p.oc) p.so = Math.max(p.so, 12); /* une perte récente protège */
    if (p.rd && p.rd <= E.t) p.rd = 0;
    if (p.oc) {
      if (p.so >= 50) {
        const k = p.oc;
        rend(E, v, p);
        dit(E, `${QUA[v].t} : repris à ${nomR(E, k)}. Vos couleurs sont de retour sur la façade.`);
        O?.tous && E.duo && O.tous(E, { k: "qrend", v, r: k });
        son(E);
      } else if (j >= p.ocT + 180 && n < 4) {
        x.n[v] = Math.max(1, n - 1);
        rend(E, v, p);
        p.so = 55;
        dit(E, `${QUA[v].t} vous revient, avec un niveau de moins. ${QUA[v].g} ont gardé les badges d'en face.`);
      }
      continue;
    }
    const s = etat(p);
    if (s && !p.al) p.al = j;
    if (!s) p.al = 0;
    if (s > s0)
      dit(
        E,
        s == 1
          ? `${QUA[v].t} : des cartons apparaissent à l'entrée. ${QUA[v].g} regardent ailleurs. Cliquez sur le quartier pour les retenir.`
          : `${QUA[v].t} s'éteint, et moitié moins de points. Encore ${pl(Math.max(7, p.al + GRACE - j, Math.ceil(p.so / Math.max(0.3, -pente(E, v)))), "jour")} environ avant de le perdre.`,
      );
    if (s > s0 && s == 2) son(E);
    if (p.so <= 0) {
      if (j < p.al + GRACE) {
        p.so = 1;
        continue;
      }
      const d = preneur(E, v, p);
      p.ld = j;
      p.al = 0;
      p.rd = 0;
      if (d) {
        p.oc = code(E, d);
        p.rc = coul(E, p.oc);
        p.ocT = j;
        p.so = 0;
        p.ho = hopR(E, p.oc);
        dit(
          E,
          `${QUA[v].t} passe sous l'enseigne de ${p.ho}. ${d.lui} touche la moitié de ses points. Vous pouvez le reprendre : remontez sa solidité à 50.`,
        );
        if (E.duo) O.tous(E, { k: "qpris", v, r: p.oc });
        else d.qaP = { ...d.qaP, [v]: 1 };
      } else {
        p.so = 50;
        if (n < 4 && n > 1) x.n[v] = n - 1;
        dit(
          E,
          `${QUA[v].t} perd ${n > 1 && n < 4 ? "un niveau" : "ses équipes, puis en recrute d'autres"}. Personne d'autre n'en voulait, c'est une consolation.`,
        );
      }
      son(E);
    }
  }
}
const rend = (E, v, p) => {
  p.oc = 0;
  p.ocT = 0;
  p.so = Math.max(50, p.so);
  p.ld = jour(E);
  if (!E.duo && E.riv?.qaP) delete E.riv.qaP[v];
};

/* ---------- agir chez soi */
export const prixT = (E, v) => 40 + 30 * VO.niv(E, v),
  INF = 2;
export function empecheT(E, v) {
  const p = quartier(E, v);
  return !p?.ok
    ? "Le quartier n'est pas encore ouvert."
    : p.tn > E.t
      ? `Déjà fait. Encore ${pl(Math.ceil(p.tn - E.t), "jour")} d'effet.`
      : !M.peutPayer(E, prixT(E, v))
        ? "La caisse ne le permet pas."
        : "";
}
export function tenir(E, v) {
  if (empecheT(E, v)) return null;
  const p = quartier(E, v),
    c = prixT(E, v);
  M.verse(E, -c, `Retenir les équipes ${QUA[v].de}`);
  p.tn = E.t + TENUE;
  p.rd = 0;
  return p.oc
    ? "La moitié des équipes a déjà décroché l'autre enseigne, pour voir."
    : `${QUA[v].g} restent. L'un d'eux a demandé une machine à café, et il l'a eue.`;
}
export function empecheS(E, v) {
  const p = quartier(E, v),
    d = D(E);
  return !p?.ok
    ? "Le quartier n'est pas encore ouvert."
    : p.sT > E.t
      ? `Encore ${pl(Math.ceil(p.sT - E.t), "jour")} avant de redemander.`
      : !((d?.bo || 0) >= INF)
        ? `Il faut ${INF} points d'influence.`
        : "";
}
export function soutien(E, v) {
  if (empecheS(E, v)) return null;
  const p = quartier(E, v);
  D(E).bo -= INF;
  p.sT = E.t + 75;
  p.so = lim(p.so + 15);
  return "Le maire est venu, a serré des mains, et s'est perdu dans le couloir. L'effet est excellent.";
}

/* ---------- agir chez un rival, celui que l'on regarde */
export const PRIXR = 90,
  INFR = 2;
export const chezLui = (E, v) => {
  const q = D(E)?.R?.vo?.q?.[v];
  return q ? { so: q[0], oc: q[1] } : null;
};
export function empecheR(E, v) {
  const d = D(E),
    q = chezLui(E, v);
  if (!d?.R) return "Attendez ses nouvelles.";
  if (!nivR(d, v) || !q) return `${d.lui} n'a pas ce quartier.`;
  if (q.oc) return "Ce quartier a déjà changé d'enseigne.";
  if (!VO.niv(E, v)) return "Il faut suivre la même voie pour savoir qui recruter.";
  const t = d.rdT?.[v] || 0;
  if (t > E.t) return `Encore ${pl(Math.ceil(t - E.t), "jour")} avant de revenir.`;
  if (!((d.bo || 0) >= INFR)) return `Il faut ${INFR} points d'influence.`;
  return M.peutPayer(E, PRIXR) ? "" : "La caisse ne le permet pas.";
}
export function raid(E, v) {
  if (empecheR(E, v)) return null;
  const d = D(E);
  M.verse(E, -PRIXR, "Recrutement chez un rival");
  d.bo -= INFR;
  (d.rdT ??= {})[v] = E.t + 90;
  O.envoi(E, { k: "raid", v });
  return `Votre camionnette de recrutement se gare devant ${min(QUA[v].t)} de ${d.lui}, pour ${RAID} jours. Tout le monde la voit.`;
}
export const RECU = {
  raid(E, m) {
    const p = quartier(E, m.v);
    if (!p?.ok || p.oc) return;
    p.rk = code(E, D(E));
    p.rc = coul(E, p.rk);
    p.rd = E.t + RAID;
    dit(
      E,
      `${D(E).lui} recrute devant ${min(QUA[m.v].t)}. Sa camionnette reste ${RAID} jours. Cliquez sur le quartier pour retenir vos équipes.`,
    );
    son(E);
  },
  qpris(E, m) {
    if (!QUA[m.v] || (m.r != moi(E) && E.tri)) return;
    dit(
      E,
      `${QUA[m.v].t} de ${D(E).lui} prend votre enseigne. La moitié de ses points est pour vous, tant que ${D(E).lui} ne le reprend pas.`,
    );
    son(E);
  },
  qrend(E, m) {
    if (!QUA[m.v] || (m.r != moi(E) && E.tri)) return;
    dit(E, `${D(E).lui} a repris ${min(QUA[m.v].t)}. Votre enseigne vous a été rendue, pliée.`);
    son(E);
  },
};

/* ---------- les points. f : la part des points que la voie garde ; b : le bonus du lieu et du grand bâtiment voisin */
export function part(E, v) {
  const p = quartier(E, v);
  if (!p) return { f: 1, b: 0 };
  if (p.att || !p.ok) return { f: p.anc ? (p.att && VO.vo(E).anc + 180 < E.t ? 0.5 : 1) : 0, b: 0 };
  return p.oc
    ? { f: 0, b: 0 }
    : { f: p.so < 40 ? 0.5 : 1, b: (note(E, v) * LIEU + (colle(E, v) ? 1 : 0)) * (p.so < 40 ? 0.5 : 1) };
}
/* ce que rapportent les quartiers pris aux autres */
export const prises = (E) => {
  const L = [];
  for (const d of TR.liens(E)) {
    const q = d.R?.vo?.q;
    if (q) for (const v in q) if (q[v][1] == moi(E) && QUA[v]) L.push({ v, n: Math.min(3, nivR(d, v) || 1), d });
  }
  return L;
};
export const resume = (E) => {
  const o = {};
  for (const v in QUA) {
    const p = quartier(E, v);
    if (p?.ok) o[v] = [Math.round(p.so), p.oc || 0];
  }
  return o;
};

/* ---------- la fiche, en cliquant sur la carte */
const jauge = (v, c) => `<i class="jg"><i style="width:${lim(v).toFixed(0)}%;background:${c}"></i></i>`,
  MOTS = ["Solide", "Fragile", "Près de céder", "Sous une autre enseigne"];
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
